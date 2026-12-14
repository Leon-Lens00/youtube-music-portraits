import { describe, expect, it, vi } from 'vitest';
import {
  searchLyricsOvh,
  searchLyricsProviders,
  type LyricsSearchProvider,
} from '../src/youtube-music/lyrics-lookup.js';
import type { LyricsResult } from '../src/youtube-music/lyrics.js';

const track = {
  title: 'A/B Song',
  artist: 'Artist & Friend',
  album: 'Album',
  durationMs: 180_000,
};

const result = (
  provider: LyricsResult['provider'],
  score: number,
  plainLyrics = `${provider} first line\n${provider} second line`,
): LyricsResult => ({
  id: `${provider}:${score}`,
  provider,
  providerName: provider,
  title: track.title,
  artist: track.artist,
  kind: 'plain',
  score,
  preview: plainLyrics.replace(/\n/g, ' / '),
  plainLyrics,
});

describe('lyrics.ovh provider', () => {
  it('returns a scored plain-lyrics result and safely encodes the path', async () => {
    const fetcher = vi.fn(async () => new Response(
      JSON.stringify({ lyrics: 'First line\nSecond line' }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    ));

    const results = await searchLyricsOvh(track, fetcher);

    expect(fetcher).toHaveBeenCalledWith(
      'https://api.lyrics.ovh/v1/Artist%20%26%20Friend/A%2FB%20Song',
      expect.objectContaining({ credentials: 'omit' }),
    );
    expect(results).toEqual([
      expect.objectContaining({
        provider: 'lyrics-ovh',
        providerName: 'lyrics.ovh',
        kind: 'plain',
        plainLyrics: 'First line\nSecond line',
      }),
    ]);
    expect(results[0]!.score).toBeGreaterThan(0.8);
  });

  it.each([
    ['404 response', new Response('', { status: 404 })],
    ['empty 200 response', new Response(JSON.stringify({ lyrics: '  \n ' }), { status: 200 })],
  ])('treats %s as no match', async (_label, response) => {
    const results = await searchLyricsOvh(track, async () => response);

    expect(results).toEqual([]);
  });

  it('reports a provider failure for a 5xx response', async () => {
    await expect(searchLyricsOvh(
      track,
      async () => new Response('unavailable', { status: 503 }),
    )).rejects.toThrow('lyrics.ovh responded 503');
  });
});

describe('lyrics provider orchestration', () => {
  it('queries free providers in order, globally ranks results, and skips Genius', async () => {
    const calls: string[] = [];
    const lrclib: LyricsSearchProvider = async () => {
      calls.push('lrclib');
      return [result('lrclib', 0.7)];
    };
    const lyricsOvh: LyricsSearchProvider = async () => {
      calls.push('lyrics-ovh');
      return [result('lyrics-ovh', 0.9)];
    };
    const genius: LyricsSearchProvider = async () => {
      calls.push('genius');
      return [result('genius', 1)];
    };

    const response = await searchLyricsProviders(track, { lrclib, lyricsOvh, genius });

    expect(calls).toEqual(['lrclib', 'lyrics-ovh']);
    expect(response.results.map((item) => item.provider)).toEqual(['lyrics-ovh', 'lrclib']);
    expect(response.diagnostics).toEqual([
      expect.objectContaining({ provider: 'lrclib', status: 'ok', resultCount: 1 }),
      expect.objectContaining({ provider: 'lyrics-ovh', status: 'ok', resultCount: 1 }),
      expect.objectContaining({ provider: 'genius', status: 'skipped' }),
    ]);
  });

  it('falls back to Genius only when both free providers have no usable lyrics', async () => {
    const calls: string[] = [];
    const emptyProvider = (name: string): LyricsSearchProvider => async () => {
      calls.push(name);
      return [];
    };
    const genius: LyricsSearchProvider = async () => {
      calls.push('genius');
      return [result('genius', 0.75, '')];
    };

    const response = await searchLyricsProviders(track, {
      lrclib: emptyProvider('lrclib'),
      lyricsOvh: emptyProvider('lyrics-ovh'),
      genius,
    });

    expect(calls).toEqual(['lrclib', 'lyrics-ovh', 'genius']);
    expect(response.results.map((item) => item.provider)).toEqual(['genius']);
    expect(response.diagnostics.map(({ provider, status }) => [provider, status])).toEqual([
      ['lrclib', 'no-match'],
      ['lyrics-ovh', 'no-match'],
      ['genius', 'ok'],
    ]);
  });

  it('keeps provider errors distinct from valid no-match outcomes', async () => {
    const response = await searchLyricsProviders(track, {
      lrclib: async () => { throw new Error('LRCLIB timed out'); },
      lyricsOvh: async () => [],
      genius: async () => [],
    });

    expect(response.results).toEqual([]);
    expect(response.diagnostics).toEqual([
      expect.objectContaining({ provider: 'lrclib', status: 'error', message: 'LRCLIB timed out' }),
      expect.objectContaining({ provider: 'lyrics-ovh', status: 'no-match' }),
      expect.objectContaining({ provider: 'genius', status: 'no-match' }),
    ]);
  });
});
