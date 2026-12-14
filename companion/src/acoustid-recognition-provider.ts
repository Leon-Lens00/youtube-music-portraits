import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  AudioRecognitionClipSchema,
  RecognitionMatchSchema,
  type AudioRecognitionClip,
  type RecognitionMatch,
} from '@music-portraits/contracts';
import type { RecognitionProvider, RecognitionProviderResult } from './recognition-provider.js';

const ACOUSTID_ENDPOINT = 'https://api.acoustid.org/v2/lookup';
const ACOUSTID_META = 'recordings recordingids releasegroups releasegroupids';
const MIN_TRUSTWORTHY_SCORE = 0.8;
const DEFAULT_FPCALC_TIMEOUT_MS = 15_000;
const DEFAULT_LOOKUP_TIMEOUT_MS = 10_000;

export interface FingerprintResult {
  duration: number;
  fingerprint: string;
}

export interface AudioFingerprinter {
  fingerprint(filePath: string): Promise<FingerprintResult>;
}

interface FpcalcRunOptions {
  encoding: 'utf8';
  timeout: number;
  windowsHide: true;
  maxBuffer: number;
}

export type FpcalcRunner = (
  executable: string,
  args: string[],
  options: FpcalcRunOptions,
) => Promise<{ stdout: string; stderr: string }>;

type FpcalcErrorCode = 'failed' | 'timeout' | 'malformed_output' | 'unavailable';

export class FpcalcError extends Error {
  readonly name = 'FpcalcError';

  constructor(readonly code: FpcalcErrorCode, message: string) {
    super(message);
  }
}

const defaultFpcalcRunner: FpcalcRunner = (executable, args, options) =>
  new Promise((resolve, reject) => {
    execFile(executable, args, options, (error, stdout, stderr) => {
      if (error) {
        reject(Object.assign(error, { stderr: String(stderr) }));
        return;
      }
      resolve({ stdout: String(stdout), stderr: String(stderr) });
    });
  });

const errorText = (error: unknown): string => {
  if (!error || typeof error !== 'object') return String(error);
  const stderr = 'stderr' in error && typeof error.stderr === 'string' ? error.stderr.trim() : '';
  if (stderr) return stderr.slice(0, 300);
  return error instanceof Error ? error.message : String(error);
};

const fpcalcTimedOut = (error: unknown): boolean => Boolean(
  error
  && typeof error === 'object'
  && (('killed' in error && error.killed === true) || ('code' in error && error.code === 'ETIMEDOUT')),
);

export class FpcalcFingerprinter implements AudioFingerprinter {
  constructor(
    private readonly fpcalcPath: string,
    private readonly runner: FpcalcRunner = defaultFpcalcRunner,
    private readonly timeoutMs = DEFAULT_FPCALC_TIMEOUT_MS,
  ) {}

  async fingerprint(filePath: string): Promise<FingerprintResult> {
    let output: { stdout: string; stderr: string };
    try {
      output = await this.runner(this.fpcalcPath, ['-json', filePath], {
        encoding: 'utf8',
        timeout: this.timeoutMs,
        windowsHide: true,
        maxBuffer: 1024 * 1024,
      });
    } catch (error) {
      if (fpcalcTimedOut(error)) {
        throw new FpcalcError('timeout', `fpcalc excedio ${this.timeoutMs} ms.`);
      }
      if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
        throw new FpcalcError('unavailable', 'No se encontro fpcalc en la ruta configurada.');
      }
      throw new FpcalcError('failed', `fpcalc fallo: ${errorText(error)}`);
    }

    try {
      const parsed = JSON.parse(output.stdout) as { duration?: unknown; fingerprint?: unknown };
      if (
        typeof parsed.duration !== 'number'
        || !Number.isFinite(parsed.duration)
        || parsed.duration <= 0
        || typeof parsed.fingerprint !== 'string'
        || !parsed.fingerprint.trim()
      ) {
        throw new Error('missing duration or fingerprint');
      }
      return { duration: parsed.duration, fingerprint: parsed.fingerprint.trim() };
    } catch {
      throw new FpcalcError('malformed_output', 'fpcalc devolvio JSON sin duration/fingerprint validos.');
    }
  }
}

interface AcoustIdProviderOptions {
  fetchImpl?: typeof fetch;
  fingerprinter?: AudioFingerprinter;
  tempRoot?: string;
  lookupTimeoutMs?: number;
}

interface AcoustIdResult {
  id?: unknown;
  score?: unknown;
  recordings?: unknown;
}

const nonEmptyString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined;

const objectValue = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;

const objectArray = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value)
    ? value.map(objectValue).filter((item): item is Record<string, unknown> => Boolean(item))
    : [];

const mapTrustworthyMatch = (payload: unknown): RecognitionMatch | undefined => {
  const root = objectValue(payload);
  if (!root || root.status !== 'ok' || !Array.isArray(root.results)) return undefined;

  const ranked = root.results
    .map(objectValue)
    .filter((result): result is Record<string, unknown> => Boolean(result))
    .sort((left, right) => Number(right.score ?? 0) - Number(left.score ?? 0));

  for (const result of ranked) {
    const score = result.score;
    const acoustId = nonEmptyString(result.id);
    if (typeof score !== 'number' || !Number.isFinite(score) || score < MIN_TRUSTWORTHY_SCORE || !acoustId) continue;

    for (const recording of objectArray(result.recordings)) {
      const title = nonEmptyString(recording.title);
      const artists = objectArray(recording.artists);
      const artistNames = artists.map((artist) => nonEmptyString(artist.name)).filter(Boolean) as string[];
      if (!title || artistNames.length === 0) continue;

      const releaseGroup = objectArray(recording.releasegroups)[0];
      const recordingId = nonEmptyString(recording.id);
      const artistIds = artists.map((artist) => nonEmptyString(artist.id)).filter(Boolean) as string[];
      const releaseGroupId = nonEmptyString(releaseGroup?.id);
      const musicbrainz = {
        ...(recordingId ? { recordingId } : {}),
        ...(artistIds.length ? { artistIds } : {}),
        ...(releaseGroupId ? { releaseGroupId } : {}),
      };
      const match = RecognitionMatchSchema.safeParse({
        provider: 'acoustid',
        artist: artistNames.join(', '),
        title,
        album: nonEmptyString(releaseGroup?.title),
        acoustid: { id: acoustId, score },
        ...(Object.keys(musicbrainz).length ? { musicbrainz } : {}),
      });
      if (match.success) return match.data;
    }
  }
  return undefined;
};

const extensionForMime = (mimeType: AudioRecognitionClip['mimeType']): string =>
  mimeType.startsWith('audio/ogg') ? 'ogg' : 'webm';

export class AcoustIdRecognitionProvider implements RecognitionProvider {
  private readonly fetchImpl: typeof fetch;
  private readonly fingerprinter: AudioFingerprinter;
  private readonly tempRoot: string;
  private readonly lookupTimeoutMs: number;

  constructor(
    private readonly clientKey: string,
    fpcalcPath: string,
    options: AcoustIdProviderOptions = {},
  ) {
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.fingerprinter = options.fingerprinter ?? new FpcalcFingerprinter(fpcalcPath);
    this.tempRoot = options.tempRoot ?? tmpdir();
    this.lookupTimeoutMs = options.lookupTimeoutMs ?? DEFAULT_LOOKUP_TIMEOUT_MS;
  }

  async recognize(input: AudioRecognitionClip): Promise<RecognitionProviderResult> {
    const parsed = AudioRecognitionClipSchema.safeParse(input);
    if (!parsed.success) {
      return { status: 'error', code: 'invalid_request', message: 'El clip de audio no es valido.' };
    }

    let temporaryDirectory: string | undefined;
    try {
      temporaryDirectory = await mkdtemp(join(this.tempRoot, 'youtube-music-portraits-'));
      const audioPath = join(temporaryDirectory, `capture.${extensionForMime(parsed.data.mimeType)}`);
      await writeFile(audioPath, Buffer.from(parsed.data.dataBase64, 'base64'));

      let fingerprint: FingerprintResult;
      try {
        fingerprint = await this.fingerprinter.fingerprint(audioPath);
      } catch (error) {
        if (error instanceof FpcalcError) {
          return {
            status: 'error',
            code: error.code === 'timeout'
              ? 'timeout'
              : error.code === 'unavailable'
                ? 'provider_unavailable'
                : 'provider_error',
            message: error.message,
          };
        }
        return { status: 'error', code: 'provider_error', message: `fpcalc fallo: ${errorText(error)}` };
      }

      const body = new URLSearchParams({
        client: this.clientKey,
        duration: String(Math.max(1, Math.round(fingerprint.duration))),
        fingerprint: fingerprint.fingerprint,
        meta: ACOUSTID_META,
        format: 'json',
      });
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.lookupTimeoutMs);
      let response: Response;
      try {
        response = await this.fetchImpl(ACOUSTID_ENDPOINT, {
          method: 'POST',
          headers: { 'content-type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body,
          signal: controller.signal,
        });
      } catch {
        if (controller.signal.aborted) {
          return { status: 'error', code: 'timeout', message: 'AcoustID excedio el tiempo de espera.' };
        }
        return {
          status: 'error',
          code: 'provider_unavailable',
          message: 'No se pudo conectar con AcoustID. Revisa la red del companion.',
        };
      } finally {
        clearTimeout(timeout);
      }

      if (!response.ok) {
        return { status: 'error', code: 'provider_error', message: `AcoustID respondio HTTP ${response.status}.` };
      }

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        return { status: 'error', code: 'provider_error', message: 'AcoustID devolvio JSON invalido.' };
      }
      const root = objectValue(payload);
      if (!root || root.status !== 'ok') {
        const detail = nonEmptyString(objectValue(root?.error)?.message) ?? 'respuesta de proveedor invalida';
        return { status: 'error', code: 'provider_error', message: `AcoustID: ${detail}` };
      }

      const match = mapTrustworthyMatch(payload);
      return match ? { status: 'match', match } : { status: 'no_match' };
    } catch {
      return {
        status: 'error',
        code: 'provider_unavailable',
        message: 'No se pudo preparar el audio temporal para fpcalc.',
      };
    } finally {
      if (temporaryDirectory) {
        await rm(temporaryDirectory, { recursive: true, force: true }).catch(() => undefined);
      }
    }
  }
}
