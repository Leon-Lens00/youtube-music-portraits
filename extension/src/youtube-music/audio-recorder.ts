import {
  AudioRecognitionClipSchema,
  RECOGNITION_CLIP_MAX_BYTES,
  RECOGNITION_MIME_TYPES,
  type AudioRecognitionClip,
} from '@music-portraits/contracts';
import { connectDryAudioCapture, type DryAudioCaptureConnection } from './reverb.js';

export const RECOGNITION_CAPTURE_DURATION_MS = 30_000;

export const selectRecorderMimeType = (
  isSupported: (mimeType: string) => boolean,
): AudioRecognitionClip['mimeType'] | undefined =>
  RECOGNITION_MIME_TYPES.find(isSupported);

const blobToBase64 = async (blob: Blob): Promise<string> => {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 32_768) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 32_768));
  }
  return btoa(binary);
};

interface RecorderOptions {
  video: HTMLVideoElement;
  durationMs?: number;
  signal?: AbortSignal;
  onProgress?: (elapsedMs: number, durationMs: number) => void;
  connect?: (video: HTMLVideoElement) => Promise<DryAudioCaptureConnection>;
  createRecorder?: (stream: MediaStream, options: MediaRecorderOptions) => MediaRecorder;
  isTypeSupported?: (mimeType: string) => boolean;
}

export const recordDryAudioClip = async ({
  video,
  durationMs = RECOGNITION_CAPTURE_DURATION_MS,
  signal,
  onProgress,
  connect = connectDryAudioCapture,
  createRecorder = (stream, options) => new MediaRecorder(stream, options),
  isTypeSupported = (mimeType) => (
    typeof MediaRecorder === 'undefined'
      ? mimeType === 'audio/webm'
      : MediaRecorder.isTypeSupported(mimeType)
  ),
}: RecorderOptions): Promise<AudioRecognitionClip> => {
  const mimeType = selectRecorderMimeType(isTypeSupported);
  if (!mimeType) throw new Error('El navegador no soporta grabacion WebM/Opus para reconocimiento.');

  const connection = await connect(video);
  if (signal?.aborted) {
    connection.disconnect();
    throw new Error('Captura de audio cancelada.');
  }

  return new Promise<AudioRecognitionClip>((resolve, reject) => {
    let recorder: MediaRecorder;
    let settled = false;
    let cancelled = false;
    const chunks: Blob[] = [];
    const startedAt = Date.now();
    let stopTimer: ReturnType<typeof setTimeout> | undefined;
    let watchdogTimer: ReturnType<typeof setTimeout> | undefined;
    let progressTimer: ReturnType<typeof setInterval> | undefined;

    const cleanup = (): void => {
      if (stopTimer) clearTimeout(stopTimer);
      if (watchdogTimer) clearTimeout(watchdogTimer);
      if (progressTimer) clearInterval(progressTimer);
      signal?.removeEventListener('abort', onAbort);
      connection.disconnect();
    };

    const finishError = (error: unknown): void => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(error instanceof Error ? error : new Error(String(error)));
    };

    const stopRecorder = (): void => {
      if (recorder.state !== 'inactive') recorder.stop();
    };

    const onAbort = (): void => {
      cancelled = true;
      try {
        stopRecorder();
      } catch (error) {
        finishError(error);
      }
    };

    try {
      recorder = createRecorder(connection.stream, { mimeType, audioBitsPerSecond: 128_000 });
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onerror = () => finishError(new Error('MediaRecorder fallo durante la captura.'));
      recorder.onstop = () => {
        if (cancelled) {
          finishError(new Error('Captura de audio cancelada.'));
          return;
        }
        void (async () => {
          try {
            const recordedMimeType = (recorder.mimeType || mimeType) as AudioRecognitionClip['mimeType'];
            const blob = new Blob(chunks, { type: recordedMimeType });
            if (blob.size > RECOGNITION_CLIP_MAX_BYTES) {
              throw new Error('La captura supera el limite seguro de 8 MB.');
            }
            const clip = AudioRecognitionClipSchema.parse({
              mimeType: recordedMimeType,
              durationMs,
              byteLength: blob.size,
              dataBase64: await blobToBase64(blob),
            });
            if (settled) return;
            settled = true;
            cleanup();
            resolve(clip);
          } catch (error) {
            finishError(error);
          }
        })();
      };
      recorder.start(1_000);
      onProgress?.(0, durationMs);
      progressTimer = setInterval(() => {
        onProgress?.(Math.min(Date.now() - startedAt, durationMs), durationMs);
      }, 250);
      stopTimer = setTimeout(stopRecorder, durationMs);
      watchdogTimer = setTimeout(() => {
        finishError(new Error('La captura no finalizo dentro del tiempo esperado.'));
      }, durationMs + 2_000);
      signal?.addEventListener('abort', onAbort, { once: true });
    } catch (error) {
      finishError(error);
    }
  });
};
