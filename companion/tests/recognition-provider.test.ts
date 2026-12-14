import { describe, expect, it, vi } from 'vitest';
import { FallbackRecognitionProvider } from '../src/recognition-provider.js';

const clip = {
  mimeType: 'audio/webm' as const,
  durationMs: 30_000,
  byteLength: 3,
  dataBase64: 'YWJj',
};

describe('explicit recognition fallback', () => {
  it('uses the fallback only after a non-matching primary result', async () => {
    const primary = { recognize: vi.fn().mockResolvedValue({ status: 'no_match' }) };
    const paid = { recognize: vi.fn().mockResolvedValue({
      status: 'match', match: { provider: 'audd', artist: 'Artist', title: 'Title' },
    }) };
    const provider = new FallbackRecognitionProvider(primary, paid);

    await expect(provider.recognize(clip)).resolves.toMatchObject({
      status: 'match', match: { provider: 'audd' },
    });
    expect(paid.recognize).toHaveBeenCalledOnce();
  });

  it('does not fall back for invalid input or after a primary match', async () => {
    const paid = { recognize: vi.fn() };
    const invalid = new FallbackRecognitionProvider({
      recognize: vi.fn().mockResolvedValue({ status: 'error', code: 'invalid_request', message: 'bad' }),
    }, paid);
    await expect(invalid.recognize(clip)).resolves.toMatchObject({ code: 'invalid_request' });

    const matched = new FallbackRecognitionProvider({
      recognize: vi.fn().mockResolvedValue({
        status: 'match', match: { provider: 'acoustid', artist: 'Artist', title: 'Title' },
      }),
    }, paid);
    await expect(matched.recognize(clip)).resolves.toMatchObject({ match: { provider: 'acoustid' } });
    expect(paid.recognize).not.toHaveBeenCalled();
  });
});
