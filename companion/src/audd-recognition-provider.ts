import {
  AudioRecognitionClipSchema,
  RecognitionMatchSchema,
  type AudioRecognitionClip,
} from '@music-portraits/contracts';
import type { RecognitionProvider, RecognitionProviderResult } from './recognition-provider.js';

const AUDD_ENDPOINT = 'https://api.audd.io/';

interface AuddPayload {
  status?: string;
  result?: null | {
    artist?: unknown;
    title?: unknown;
    album?: unknown;
    timecode?: unknown;
    apple_music?: unknown;
    spotify?: unknown;
    musicbrainz?: unknown;
  };
  error?: { error_message?: unknown };
}

const optionalMetadata = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;

const extensionForMime = (mimeType: AudioRecognitionClip['mimeType']): string =>
  mimeType.startsWith('audio/ogg') ? 'ogg' : 'webm';

export class AuddRecognitionProvider implements RecognitionProvider {
  constructor(
    private readonly apiToken: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async recognize(input: AudioRecognitionClip): Promise<RecognitionProviderResult> {
    const parsed = AudioRecognitionClipSchema.safeParse(input);
    if (!parsed.success) {
      return { status: 'error', code: 'invalid_request', message: 'El clip de audio no es valido.' };
    }

    try {
      const bytes = Buffer.from(parsed.data.dataBase64, 'base64');
      const form = new FormData();
      form.set('api_token', this.apiToken);
      form.set('return', 'apple_music,spotify,musicbrainz');
      form.set('file', new Blob([bytes], { type: parsed.data.mimeType }), `capture.${extensionForMime(parsed.data.mimeType)}`);
      const response = await this.fetchImpl(AUDD_ENDPOINT, { method: 'POST', body: form });
      if (!response.ok) {
        return { status: 'error', code: 'provider_error', message: `AudD respondio HTTP ${response.status}.` };
      }
      const payload = await response.json() as AuddPayload;
      if (payload.status !== 'success') {
        const detail = typeof payload.error?.error_message === 'string'
          ? payload.error.error_message.trim()
          : 'respuesta de proveedor invalida';
        return { status: 'error', code: 'provider_error', message: `AudD: ${detail}` };
      }
      if (payload.result === null) return { status: 'no_match' };
      const result = payload.result;
      const match = RecognitionMatchSchema.safeParse({
        provider: 'audd',
        artist: result?.artist,
        title: result?.title,
        album: typeof result?.album === 'string' && result.album.trim() ? result.album : undefined,
        timecode: typeof result?.timecode === 'string' && result.timecode.trim() ? result.timecode : undefined,
        appleMusic: optionalMetadata(result?.apple_music),
        spotify: optionalMetadata(result?.spotify),
        musicbrainz: optionalMetadata(result?.musicbrainz),
      });
      if (!match.success) {
        return { status: 'error', code: 'provider_error', message: 'AudD devolvio metadata incompleta.' };
      }
      return { status: 'match', match: match.data };
    } catch {
      return {
        status: 'error',
        code: 'provider_unavailable',
        message: 'No se pudo conectar con AudD. Revisa la red y la configuracion del companion.',
      };
    }
  }
}
