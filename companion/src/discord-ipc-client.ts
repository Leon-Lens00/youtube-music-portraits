import { randomUUID } from 'node:crypto';
import { createConnection, type Socket } from 'node:net';

interface DiscordIpcFrame {
  opcode: number;
  payload: Record<string, unknown>;
}

interface PendingRequest {
  resolve(value: unknown): void;
  reject(error: Error): void;
}

export const encodeDiscordIpcFrame = (
  opcode: number,
  payload: Record<string, unknown>,
): Buffer => {
  const body = Buffer.from(JSON.stringify(payload), 'utf8');
  const header = Buffer.allocUnsafe(8);
  header.writeUInt32LE(opcode, 0);
  header.writeUInt32LE(body.length, 4);
  return Buffer.concat([header, body]);
};

export const decodeDiscordIpcFrames = (
  input: Buffer,
): { frames: DiscordIpcFrame[]; remainder: Buffer } => {
  const frames: DiscordIpcFrame[] = [];
  let offset = 0;

  while (input.length - offset >= 8) {
    const opcode = input.readUInt32LE(offset);
    const length = input.readUInt32LE(offset + 4);
    const frameEnd = offset + 8 + length;
    if (frameEnd > input.length) break;
    const payload = JSON.parse(input.subarray(offset + 8, frameEnd).toString('utf8')) as Record<string, unknown>;
    frames.push({ opcode, payload });
    offset = frameEnd;
  }

  return { frames, remainder: input.subarray(offset) };
};

const connectionError = (message: string): Error => new Error(`Discord IPC: ${message}`);

export class DiscordIpcClient {
  user?: unknown;

  readonly #clientId: string;
  #socket?: Socket;
  #buffer: Buffer<ArrayBufferLike> = Buffer.alloc(0);
  #ready?: Promise<void>;
  #resolveReady?: () => void;
  #rejectReady?: (error: Error) => void;
  readonly #pending = new Map<string, PendingRequest>();

  constructor(clientId: string) {
    this.#clientId = clientId;
  }

  async login(): Promise<void> {
    if (this.#socket && this.user) return;
    if (this.#ready) return this.#ready;

    this.#ready = this.#connectAndHandshake().finally(() => {
      this.#ready = undefined;
    });
    return this.#ready;
  }

  async request(command: string, args?: unknown, event?: string): Promise<unknown> {
    if (!this.#socket || !this.user) throw connectionError('not connected');
    const nonce = randomUUID();
    const response = new Promise<unknown>((resolve, reject) => {
      this.#pending.set(nonce, { resolve, reject });
    });
    this.#write(1, {
      cmd: command,
      args: args ?? {},
      nonce,
      ...(event ? { evt: event } : {}),
    });
    return response;
  }

  async destroy(): Promise<void> {
    const socket = this.#socket;
    this.#socket = undefined;
    this.user = undefined;
    this.#buffer = Buffer.alloc(0);
    this.#rejectAll(connectionError('connection closed'));
    if (!socket || socket.destroyed) return;
    await new Promise<void>((resolve) => {
      let settled = false;
      const finish = (): void => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        resolve();
      };
      const timeout = setTimeout(() => {
        socket.destroy();
        finish();
      }, 500);
      socket.once('close', finish);
      socket.end();
    });
  }

  async #connectAndHandshake(): Promise<void> {
    let lastError: unknown;
    for (let pipeId = 0; pipeId < 10; pipeId += 1) {
      try {
        const socket = await this.#openPipe(`\\\\?\\pipe\\discord-ipc-${pipeId}`);
        this.#adoptSocket(socket);
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => reject(connectionError('READY timeout')), 5_000);
          this.#resolveReady = () => {
            clearTimeout(timeout);
            resolve();
          };
          this.#rejectReady = (error) => {
            clearTimeout(timeout);
            reject(error);
          };
          this.#write(0, { v: 1, client_id: this.#clientId });
        });
        return;
      } catch (error) {
        lastError = error;
        await this.destroy();
      }
    }
    throw connectionError(lastError instanceof Error ? lastError.message : 'Discord desktop client not found');
  }

  #openPipe(path: string): Promise<Socket> {
    return new Promise((resolve, reject) => {
      const socket = createConnection(path);
      const timeout = setTimeout(() => {
        socket.destroy();
        reject(connectionError(`pipe timeout: ${path}`));
      }, 500);
      socket.once('connect', () => {
        clearTimeout(timeout);
        socket.removeAllListeners('error');
        resolve(socket);
      });
      socket.once('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });
    });
  }

  #adoptSocket(socket: Socket): void {
    this.#socket = socket;
    socket.on('data', (chunk) => this.#onData(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    socket.on('error', (error) => this.#onClosed(error));
    socket.on('close', () => this.#onClosed(connectionError('pipe closed')));
  }

  #onData(chunk: Buffer): void {
    this.#buffer = Buffer.concat([this.#buffer, chunk]);
    const decoded = decodeDiscordIpcFrames(this.#buffer);
    this.#buffer = decoded.remainder;
    for (const frame of decoded.frames) this.#onFrame(frame);
  }

  #onFrame(frame: DiscordIpcFrame): void {
    if (frame.opcode === 3) {
      this.#write(4, frame.payload);
      return;
    }
    if (frame.opcode === 2) {
      this.#onClosed(connectionError(String(frame.payload.message ?? 'Discord closed the connection')));
      return;
    }
    if (frame.opcode !== 1) return;

    if (frame.payload.evt === 'READY') {
      const data = frame.payload.data as { user?: unknown } | undefined;
      this.user = data?.user;
      this.#resolveReady?.();
      this.#resolveReady = undefined;
      this.#rejectReady = undefined;
      return;
    }

    const nonce = typeof frame.payload.nonce === 'string' ? frame.payload.nonce : undefined;
    if (!nonce) return;
    const pending = this.#pending.get(nonce);
    if (!pending) return;
    this.#pending.delete(nonce);
    if (frame.payload.evt === 'ERROR') {
      const data = frame.payload.data as { message?: string; code?: number } | undefined;
      pending.reject(connectionError(data?.message ?? `RPC error ${data?.code ?? 'unknown'}`));
    } else {
      pending.resolve(frame.payload.data);
    }
  }

  #onClosed(error: Error): void {
    if (!this.#socket && !this.#rejectReady) return;
    this.#socket = undefined;
    this.user = undefined;
    this.#rejectReady?.(error);
    this.#resolveReady = undefined;
    this.#rejectReady = undefined;
    this.#rejectAll(error);
  }

  #rejectAll(error: Error): void {
    for (const pending of this.#pending.values()) pending.reject(error);
    this.#pending.clear();
  }

  #write(opcode: number, payload: Record<string, unknown>): void {
    if (!this.#socket) throw connectionError('socket unavailable');
    this.#socket.write(encodeDiscordIpcFrame(opcode, payload));
  }
}
