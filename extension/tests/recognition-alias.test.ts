import { describe, expect, it } from 'vitest';
import {
  recognitionAliasCacheKey,
  recognitionLookupTrack,
  sanitizeRecognitionAliases,
  storeRecognitionDecision,
} from '../src/youtube-music/recognition-alias.js';

const match = {
  provider: 'audd' as const,
  artist: 'Massive Attack',
  title: 'Teardrop',
  album: 'Mezzanine',
};

describe('confirmed recognition aliases', () => {
  it('keeps standalone keys stable and scopes mixes by chapter start', () => {
    expect(recognitionAliasCacheKey('video')).toBe('video');
    expect(recognitionAliasCacheKey('video', 42_000)).toBe('video:chapter:42000');
  });

  it('persists only explicit confirmation and uses the alias only for lyrics lookup', () => {
    expect(storeRecognitionDecision({}, 'video', match, false)).toEqual({});
    const aliases = storeRecognitionDecision({}, 'video', match, true);
    const playingTrack = {
      id: 'video', title: 'Unknown mix', artist: 'Uploader', sourceUrl: 'https://music.youtube.com/watch?v=video',
      genres: [],
    };
    expect(recognitionLookupTrack(playingTrack, aliases.video)).toMatchObject({
      id: 'video', title: 'Teardrop', artist: 'Massive Attack', album: 'Mezzanine',
    });
    expect(playingTrack.title).toBe('Unknown mix');
  });

  it('drops malformed cache entries on load', () => {
    expect(sanitizeRecognitionAliases({
      good: { ...match, confirmedAt: '2026-07-13T00:00:00.000Z' },
      bad: { provider: 'audd', artist: '', title: 42 },
    })).toEqual({
      good: { ...match, confirmedAt: '2026-07-13T00:00:00.000Z' },
    });
  });
});
