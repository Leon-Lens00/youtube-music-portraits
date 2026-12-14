import { describe, expect, it } from 'vitest';
import { resolvePortrait } from '../src/portrait-resolver.js';

describe('resolvePortrait', () => {
  const track = {
    id: 'video-1',
    title: 'Midnight City',
    artist: 'M83',
    album: 'Hurry Up, We’re Dreaming',
    genres: ['synthpop', 'electronic'],
    sourceUrl: 'https://music.youtube.com/watch?v=video-1',
  };

  it('prefers a track portrait over broader assignments', () => {
    const result = resolvePortrait(track, [
      { scope: 'genre', key: 'synthpop', imageUrl: 'genre.png' },
      { scope: 'artist', key: 'M83', imageUrl: 'artist.png' },
      { scope: 'track', key: 'video-1', imageUrl: 'track.png' },
    ]);

    expect(result?.imageUrl).toBe('track.png');
  });

  it('matches normalized artist names', () => {
    const result = resolvePortrait(track, [
      { scope: 'artist', key: '  m83 ', imageUrl: 'artist.png' },
    ]);

    expect(result?.imageUrl).toBe('artist.png');
  });

  it('uses a fallback when no specific assignment matches', () => {
    const result = resolvePortrait(track, [
      { scope: 'fallback', key: 'default', imageUrl: 'fallback.png' },
    ]);

    expect(result?.imageUrl).toBe('fallback.png');
  });

  it('treats scope and key as a unique assignment identity', async () => {
    const { upsertPortrait } = await import('../src/portrait-resolver.js');
    const assignments = [
      { scope: 'artist' as const, key: 'M83', imageUrl: 'old.png' },
    ];

    expect(
      upsertPortrait(assignments, {
        scope: 'artist',
        key: ' m83 ',
        imageUrl: 'new.png',
      }),
    ).toEqual([{ scope: 'artist', key: 'm83', imageUrl: 'new.png' }]);
  });
});
