import { describe, expect, it } from 'vitest';
import { mergePublishedPortrait } from '../src/presence/published-portrait.js';

const portrait = {
  scope: 'track' as const,
  key: 'track-1',
  imageUrl: 'https://cdn.example/random.png',
  discordImage: { kind: 'asset' as const, value: 'random-cover' },
};

describe('published portrait state', () => {
  it('does not convert a transient runtime portrait into a manual assignment', () => {
    const assignments: typeof portrait[] = [];
    const result = mergePublishedPortrait(assignments, {
      id: 'track-1',
      title: 'Song',
      artist: 'Artist',
      sourceUrl: 'https://music.youtube.com/watch?v=track-1',
      genres: [],
      runtime: {
        portrait: {
          imageUrl: portrait.imageUrl,
          assetKey: 'random-cover',
        },
      },
    }, portrait);

    expect(result).toBe(assignments);
    expect(result).toEqual([]);
  });

  it('still adopts a normal resolved portrait for the local preview', () => {
    const result = mergePublishedPortrait([], {
      id: 'track-1',
      title: 'Song',
      artist: 'Artist',
      sourceUrl: 'https://music.youtube.com/watch?v=track-1',
      genres: [],
    }, portrait);

    expect(result).toEqual([portrait]);
  });
});
