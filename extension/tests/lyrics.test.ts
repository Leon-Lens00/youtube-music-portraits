import { describe, expect, it } from 'vitest';
import {
  lyricsProviderLabels,
  mergeLyricsResults,
  parseLrc,
  savedLyricsCacheKey,
  scoreLyricsResult,
  type LyricsResult,
} from '../src/youtube-music/lyrics.js';

const makeResult = (overrides: Partial<LyricsResult>): LyricsResult => ({
  id: 'result',
  provider: 'lrclib',
  providerName: 'LRCLIB',
  title: 'Song',
  artist: 'Artist',
  kind: 'plain',
  score: 0.8,
  preview: 'First line / Second line',
  plainLyrics: 'First line\nSecond line',
  ...overrides,
});

describe('lyrics domain helpers', () => {
  it('parses repeated LRC timestamps and millisecond fractions in chronological order', () => {
    expect(parseLrc('[00:02.5][00:01.050] Echo\n[01:00] Last')).toEqual([
      { startMs: 1_050, text: 'Echo' },
      { startMs: 2_500, text: 'Echo' },
      { startMs: 60_000, text: 'Last' },
    ]);
  });

  it('scores strong metadata above a mismatched result and rewards synced lyrics', () => {
    const track = { title: 'Song Name', artist: 'The Artist' };
    const matchingPlain = scoreLyricsResult(track, {
      title: 'Song Name', artist: 'The Artist', kind: 'plain',
    });
    const matchingSynced = scoreLyricsResult(track, {
      title: 'Song Name', artist: 'The Artist', kind: 'synced',
    });
    const mismatch = scoreLyricsResult(track, {
      title: 'Different', artist: 'Someone Else', kind: 'plain',
    });

    expect(matchingPlain).toBeGreaterThan(mismatch);
    expect(matchingSynced).toBeGreaterThan(matchingPlain);
  });

  it('globally ranks and dedupes normalized bodies while preserving synced/plain alternatives', () => {
    const lowerRankDuplicate = makeResult({ id: 'lower', score: 0.7 });
    const higherRankDuplicate = makeResult({
      id: 'higher',
      provider: 'lyrics-ovh',
      providerName: 'lyrics.ovh',
      score: 0.9,
      plainLyrics: ' first LINE \r\n second line ',
    });
    const syncedAlternative = makeResult({
      id: 'synced',
      kind: 'synced',
      score: 0.85,
      plainLyrics: 'First line\nSecond line',
      syncedLyrics: '[00:01.00]First line\n[00:02.00]Second line',
    });
    const stableTie = makeResult({ id: 'tie', score: 0.85, plainLyrics: 'Different body' });

    const merged = mergeLyricsResults([
      [lowerRankDuplicate, syncedAlternative],
      [stableTie, higherRankDuplicate],
    ]);

    expect(merged.map((item) => item.id)).toEqual(['higher', 'synced', 'tie']);
  });

  it('keeps standalone cache keys unchanged and scopes chapter mixes by stable start', () => {
    expect(savedLyricsCacheKey('video-id')).toBe('video-id');
    expect(savedLyricsCacheKey('video-id', 42_000)).toBe('video-id:chapter:42000');
    expect(savedLyricsCacheKey('video-id', Number.NaN)).toBe('video-id');
  });

  it('publishes the lyrics.ovh provider label', () => {
    expect(lyricsProviderLabels['lyrics-ovh']).toBe('lyrics.ovh');
  });
});
