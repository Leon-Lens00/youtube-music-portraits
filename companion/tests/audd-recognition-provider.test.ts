import { describe, expect, it, vi } from 'vitest';
import { AuddRecognitionProvider } from '../src/audd-recognition-provider.js';

const clip = {
  mimeType: 'audio/webm;codecs=opus' as const,
  durationMs: 12_000,
  byteLength: 3,
  dataBase64: 'YWJj',
};

describe('AudD recognition provider', () => {
  it('posts multipart audio and maps canonical metadata without exposing the token', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: 'success',
      result: {
        artist: 'Massive Attack', title: 'Teardrop', album: 'Mezzanine', timecode: '00:17',
        spotify: { id: 'spotify-id' },
      },
    }), { status: 200, headers: { 'content-type': 'application/json' } }));
    const provider = new AuddRecognitionProvider('secret-token', fetchImpl);

    await expect(provider.recognize(clip)).resolves.toMatchObject({
      status: 'match',
      match: { provider: 'audd', artist: 'Massive Attack', title: 'Teardrop', album: 'Mezzanine' },
    });
    const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(init.body).toBeInstanceOf(FormData);
    expect(JSON.stringify(await provider.recognize(clip))).not.toContain('secret-token');
  });

  it('maps null matches and provider failures deterministically', async () => {
    const noMatch = new AuddRecognitionProvider('token', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'success', result: null }), { status: 200 }),
    ));
    await expect(noMatch.recognize(clip)).resolves.toEqual({ status: 'no_match' });

    const failed = new AuddRecognitionProvider('token', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'error', error: { error_message: 'quota exceeded' } }), { status: 200 }),
    ));
    await expect(failed.recognize(clip)).resolves.toEqual({
      status: 'error', code: 'provider_error', message: 'AudD: quota exceeded',
    });
  });
});
