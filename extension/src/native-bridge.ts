import type {
  AudioRecognitionClip,
  NativeDiagnostic,
  NativeStatus,
  PresenceCommand,
  RecognitionResponse,
} from '@music-portraits/contracts';
import { RecognitionResponseSchema } from '@music-portraits/contracts';

const HOST_NAME = 'com.leon.youtube_music_portraits';

export class NativePresenceBridge {
  #port?: chrome.runtime.Port;
  #reconnectTimer?: ReturnType<typeof setTimeout>;
  #diagnostic: NativeDiagnostic = { status: 'disconnected' };
  #pendingRecognition = new Map<string, {
    resolve: (response: RecognitionResponse) => void;
    timeout: ReturnType<typeof setTimeout>;
  }>();

  get status(): NativeStatus {
    return this.#diagnostic.status;
  }

  get diagnostic(): NativeDiagnostic {
    return this.#diagnostic;
  }

  publish(command: PresenceCommand): NativeStatus {
    const port = this.#connect();
    if (!port) return this.status;

    try {
      port.postMessage(command);
    } catch (error) {
      this.#fail(error);
    }

    return this.status;
  }

  recognize(
    clip: AudioRecognitionClip,
    options: { requestId?: string; timeoutMs?: number } = {},
  ): Promise<RecognitionResponse> {
    const requestId = options.requestId ?? crypto.randomUUID();
    const port = this.#connect();
    if (!port) {
      return Promise.resolve({
        type: 'recognition.response',
        requestId,
        status: 'error',
        code: 'companion_unavailable',
        message: 'El companion nativo no esta disponible. Instalalo o revisa su registro.',
      });
    }

    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        this.#pendingRecognition.delete(requestId);
        resolve({
          type: 'recognition.response',
          requestId,
          status: 'error',
          code: 'timeout',
          message: 'El companion no respondio al reconocimiento dentro del tiempo esperado.',
        });
      }, options.timeoutMs ?? 30_000);
      this.#pendingRecognition.set(requestId, { resolve, timeout });
      try {
        port.postMessage({ type: 'recognition.request', requestId, payload: clip });
      } catch (error) {
        clearTimeout(timeout);
        this.#pendingRecognition.delete(requestId);
        resolve({
          type: 'recognition.response',
          requestId,
          status: 'error',
          code: 'companion_unavailable',
          message: error instanceof Error ? error.message : 'No se pudo contactar al companion nativo.',
        });
      }
    });
  }

  async runDiagnostic(): Promise<NativeDiagnostic> {
    const port = this.#connect();
    if (!port) return this.#diagnostic;

    this.#diagnostic = { status: 'connecting', checkedAt: new Date().toISOString() };

    return new Promise((resolve) => {
      let settled = false;
      const finish = (diagnostic: NativeDiagnostic): void => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        port.onMessage.removeListener(onMessage);
        port.onDisconnect.removeListener(onDisconnect);
        this.#diagnostic = diagnostic;
        resolve(diagnostic);
      };

      const onDisconnect = (): void => {
        const error = chrome.runtime.lastError?.message;
        finish(error
          ? { status: 'error', error, checkedAt: new Date().toISOString() }
          : { status: 'disconnected', checkedAt: new Date().toISOString() });
      };

      const timeout = setTimeout(() => {
        finish({
          status: 'error',
          error: 'El companion no respondió dentro de 8 segundos.',
          checkedAt: new Date().toISOString(),
        });
      }, 8_000);

      const onMessage = (message: unknown): void => {
        if (!message || typeof message !== 'object' || !('type' in message)) return;
        if ((message as { type?: string }).type !== 'system.pong') return;

        const publisherMode = (message as { publisherMode?: 'discord' | 'preview' }).publisherMode;
        const discordReady = (message as { discordReady?: boolean }).discordReady;
        const error = (message as { error?: string }).error;
        finish({
          status: discordReady === false ? 'error' : 'connected',
          publisherMode,
          discordReady,
          error,
          checkedAt: new Date().toISOString(),
        });
      };

      port.onMessage.addListener(onMessage);
      port.onDisconnect.addListener(onDisconnect);
      port.postMessage({ type: 'system.ping' });
    });
  }

  #connect(): chrome.runtime.Port | undefined {
    if (this.#port) return this.#port;

    try {
      this.#diagnostic = { status: 'connecting' };
      const port = chrome.runtime.connectNative(HOST_NAME);
      port.onMessage.addListener((message: unknown) => {
        const recognition = RecognitionResponseSchema.safeParse(message);
        if (recognition.success) {
          const pending = this.#pendingRecognition.get(recognition.data.requestId);
          if (!pending) return;
          clearTimeout(pending.timeout);
          this.#pendingRecognition.delete(recognition.data.requestId);
          this.#diagnostic = { ...this.#diagnostic, status: 'connected' };
          pending.resolve(recognition.data);
          return;
        }
        if (message && typeof message === 'object' && 'ok' in message
          && (message as { ok?: boolean }).ok === false) {
          const error = 'error' in message
            ? String((message as { error?: unknown }).error)
            : 'El companion rechazó la actualización de Discord.';
          this.#diagnostic = { status: 'error', error, checkedAt: new Date().toISOString() };
          return;
        }
        this.#diagnostic = { ...this.#diagnostic, status: 'connected' };
      });
      port.onDisconnect.addListener(() => {
        const error = chrome.runtime.lastError?.message;
        for (const [requestId, pending] of this.#pendingRecognition) {
          clearTimeout(pending.timeout);
          pending.resolve({
            type: 'recognition.response',
            requestId,
            status: 'error',
            code: 'companion_unavailable',
            message: error
              ? `El companion se desconecto: ${error}`
              : 'El companion se desconecto durante el reconocimiento.',
          });
        }
        this.#pendingRecognition.clear();
        this.#port = undefined;
        this.#diagnostic = error
          ? { status: 'error', error, checkedAt: new Date().toISOString() }
          : { status: 'disconnected', checkedAt: new Date().toISOString() };
        if (this.#reconnectTimer) clearTimeout(this.#reconnectTimer);
        this.#reconnectTimer = setTimeout(() => {
          this.#reconnectTimer = undefined;
          this.#connect();
        }, 750);
      });
      this.#port = port;
      return port;
    } catch (error) {
      this.#fail(error);
      return undefined;
    }
  }

  #fail(error: unknown): void {
    this.#port = undefined;
    this.#diagnostic = {
      status: 'error',
      error: error instanceof Error ? error.message : String(error),
      checkedAt: new Date().toISOString(),
    };
  }
}
