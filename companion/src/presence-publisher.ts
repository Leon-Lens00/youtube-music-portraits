import type { PresenceCommand } from '@music-portraits/contracts';
import {
  toDiscordActivity,
  toDiscordActivityPayload,
} from './discord-activity.js';
import { DiscordIpcClient } from './discord-ipc-client.js';

export interface DiscordRpcClient {
  user?: unknown;
  login(): Promise<unknown>;
  request(command: string, args?: unknown, event?: string): Promise<unknown>;
  destroy?(): Promise<unknown>;
}

export interface PresencePublisher {
  readonly mode: 'discord' | 'preview';
  publish(command: PresenceCommand): Promise<void>;
  diagnose(): Promise<{ ready: boolean; error?: string }>;
  destroy(): Promise<void>;
}

export class DiscordPresencePublisher implements PresencePublisher {
  readonly mode = 'discord' as const;
  readonly #client: DiscordRpcClient;
  readonly #requestTimeoutMs: number;
  #ready?: Promise<void>;

  constructor(
    clientId: string,
    client: DiscordRpcClient = new DiscordIpcClient(clientId),
    requestTimeoutMs = 1_500,
  ) {
    this.#client = client;
    this.#requestTimeoutMs = requestTimeoutMs;
  }

  async publish(command: PresenceCommand): Promise<void> {
    await this.#publishWithRecovery(command, true);
  }

  async #publishWithRecovery(command: PresenceCommand, retry: boolean): Promise<void> {
    await this.#ensureReady();
    if (!this.#client.user) throw new Error('Discord RPC connected without a user');

    try {
      if (command.type === 'presence.clear') {
        await this.#request('SET_ACTIVITY', { pid: process.pid });
        return;
      }

      const now = new Date();
      const activity = toDiscordActivity(command, now);
      await this.#request('SET_ACTIVITY', {
        pid: process.pid,
        activity: toDiscordActivityPayload(activity, now),
      });
    } catch (error) {
      this.#ready = undefined;
      if (!retry) throw error;
      await this.#client.destroy?.().catch(() => undefined);
      await this.#publishWithRecovery(command, false);
    }
  }

  async #request(command: string, args: unknown): Promise<unknown> {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        this.#client.request(command, args),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => {
            reject(new Error(`Discord RPC no respondió en ${this.#requestTimeoutMs}ms`));
          }, this.#requestTimeoutMs);
        }),
      ]);
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  }

  async diagnose(): Promise<{ ready: boolean; error?: string }> {
    try {
      await this.#ensureReady();
      return { ready: Boolean(this.#client.user) };
    } catch (error) {
      return {
        ready: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  async destroy(): Promise<void> {
    this.#ready = undefined;
    await this.#client.destroy?.();
  }

  #ensureReady(): Promise<void> {
    this.#ready ??= this.#client
      .login()
      .then(() => undefined)
      .catch((error: unknown) => {
        this.#ready = undefined;
        throw error;
      });
    return this.#ready;
  }
}

export class DevelopmentPresencePublisher implements PresencePublisher {
  readonly mode = 'preview' as const;
  async publish(command: PresenceCommand): Promise<void> {
    process.stderr.write(`[presence-preview] ${JSON.stringify(command)}\n`);
  }

  async diagnose(): Promise<{ ready: boolean }> {
    return { ready: true };
  }

  async destroy(): Promise<void> {}
}

