import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  RECOGNITION_CAPTURE_DURATION_MS,
  recordDryAudioClip,
  selectRecorderMimeType,
} from '../src/youtube-music/audio-recorder.js';

class FakeRecorder {
  state: RecordingState = 'inactive';
  mimeType = 'audio/webm';
  ondataavailable: ((event: BlobEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onstop: (() => void) | null = null;

  start(): void {
    this.state = 'recording';
  }

  stop(): void {
    this.state = 'inactive';
    this.ondataavailable?.({ data: new Blob(['abc'], { type: this.mimeType }) } as BlobEvent);
    this.onstop?.();
  }
}

describe('dry audio recorder', () => {
  beforeEach(() => vi.useFakeTimers());

  it('uses a 30-second explicit capture suitable for Chromaprint', () => {
    expect(RECOGNITION_CAPTURE_DURATION_MS).toBe(30_000);
  });

  it('falls back through supported Opus MIME types', () => {
    expect(selectRecorderMimeType((mime) => mime === 'audio/webm')).toBe('audio/webm');
    expect(selectRecorderMimeType(() => false)).toBeUndefined();
  });

  it('disconnects the temporary dry-source branch after a successful capture', async () => {
    const disconnect = vi.fn();
    const recorder = new FakeRecorder();
    const promise = recordDryAudioClip({
      video: {} as HTMLVideoElement,
      durationMs: 10_000,
      connect: vi.fn().mockResolvedValue({ stream: {} as MediaStream, disconnect }),
      createRecorder: vi.fn(() => recorder as unknown as MediaRecorder),
    });

    await vi.advanceTimersByTimeAsync(10_000);
    await expect(promise).resolves.toMatchObject({
      mimeType: 'audio/webm',
      durationMs: 10_000,
      byteLength: 3,
      dataBase64: 'YWJj',
    });
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('stops and disconnects on cancellation', async () => {
    const disconnect = vi.fn();
    const recorder = new FakeRecorder();
    const controller = new AbortController();
    const promise = recordDryAudioClip({
      video: {} as HTMLVideoElement,
      signal: controller.signal,
      connect: vi.fn().mockResolvedValue({ stream: {} as MediaStream, disconnect }),
      createRecorder: vi.fn(() => recorder as unknown as MediaRecorder),
    });

    controller.abort();
    await expect(promise).rejects.toThrow('cancelada');
    expect(recorder.state).toBe('inactive');
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
