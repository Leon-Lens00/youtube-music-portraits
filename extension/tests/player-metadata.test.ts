import { describe, expect, it } from 'vitest';
import { resolvePlayerMetadata } from '../src/youtube-music/player-metadata.js';

describe('resolvePlayerMetadata', () => {
  it('uses the first complete DOM candidate', () => {
    expect(resolvePlayerMetadata({
      videoIds: ['', 'abc123'],
      titles: ['', 'Midnight City'],
      bylines: ['', 'M83 • Hurry Up, We’re Dreaming'],
      sourceUrl: 'https://music.youtube.com/watch?v=abc123',
    })).toMatchObject({ id: 'abc123', title: 'Midnight City', artist: 'M83' });
  });

  it('falls back to Media Session metadata', () => {
    expect(resolvePlayerMetadata({
      videoIds: ['abc123'],
      titles: [],
      bylines: [],
      mediaSession: {
        title: 'Midnight City',
        artist: 'M83',
        album: 'Hurry Up',
        artworkUrl: 'https://lh3.googleusercontent.com/cover=w544-h544',
      },
      sourceUrl: 'https://music.youtube.com/watch?v=abc123',
    })).toMatchObject({
      title: 'Midnight City',
      artist: 'M83',
      album: 'Hurry Up',
      artworkUrl: 'https://lh3.googleusercontent.com/cover=w544-h544',
    });
  });

  it('prefers Media Session metadata over stale DOM values', () => {
    expect(resolvePlayerMetadata({
      videoIds: ['abc123'],
      titles: ['Old DOM Title'],
      bylines: ['Old Artist'],
      artworkUrls: ['https://lh3.googleusercontent.com/old=w544-h544'],
      mediaSession: {
        title: 'Fresh Media Title',
        artist: 'Fresh Artist',
        album: 'Fresh Album',
        artworkUrl: 'https://lh3.googleusercontent.com/fresh=w544-h544',
      },
      sourceUrl: 'https://music.youtube.com/watch?v=abc123',
    })).toMatchObject({
      title: 'Fresh Media Title',
      artist: 'Fresh Artist',
      album: 'Fresh Album',
      artworkUrl: 'https://lh3.googleusercontent.com/fresh=w544-h544',
    });
  });
});
