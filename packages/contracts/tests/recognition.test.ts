import { describe, expect, it } from 'vitest';
import {
  AudioRecognitionClipSchema,
  NativeCommandSchema,
  RECOGNITION_CLIP_MAX_BYTES,
  RECOGNITION_CLIP_MAX_DURATION_MS,
  RecognitionResponseSchema,
} from '../src/index.js';

const clip = {
  mimeType: 'audio/webm;codecs=opus',
  durationMs: 30_000,
  byteLength: 3,
  dataBase64: 'YWJj',
};

describe('audio recognition contracts', () => {
  it('accepts a bounded WebM/Opus clip and rejects inconsistent or oversized payloads', () => {
    expect(RECOGNITION_CLIP_MAX_DURATION_MS).toBe(35_000);
    expect(RECOGNITION_CLIP_MAX_BYTES).toBe(640 * 1024);
    expect(AudioRecognitionClipSchema.parse(clip)).toEqual(clip);
    expect(AudioRecognitionClipSchema.safeParse({ ...clip, byteLength: 4 }).success).toBe(false);
    expect(AudioRecognitionClipSchema.safeParse({
      ...clip,
      byteLength: RECOGNITION_CLIP_MAX_BYTES + 1,
      dataBase64: 'YQ==',
    }).success).toBe(false);
  });

  it('validates correlated recognition requests and deterministic responses', () => {
    expect(NativeCommandSchema.parse({
      type: 'recognition.request',
      requestId: 'request-1',
      payload: clip,
    })).toMatchObject({ type: 'recognition.request', requestId: 'request-1' });

    expect(RecognitionResponseSchema.parse({
      type: 'recognition.response',
      requestId: 'request-1',
      status: 'match',
      match: {
        provider: 'acoustid',
        artist: 'Massive Attack',
        title: 'Teardrop',
        album: 'Mezzanine',
        timecode: '00:17',
      },
    }).status).toBe('match');
  });
});
