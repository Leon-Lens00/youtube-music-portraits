import { describe, expect, it } from 'vitest';
import { createTrackSnapshot } from '../src/youtube-music/create-track-snapshot.js';

describe('createTrackSnapshot', () => {
  it('creates a normalized snapshot from YouTube Music metadata', () => {
    expect(
      createTrackSnapshot({
        videoId: 'abc123',
        title: '  Midnight City ',
        byline: ' M83 • Hurry Up, We’re Dreaming ',
        artworkUrl: 'https://lh3.googleusercontent.com/cover=w544-h544',
        sourceUrl: 'https://music.youtube.com/watch?v=abc123',
      }),
    ).toEqual({
      id: 'abc123',
      title: 'Midnight City',
      artist: 'M83',
      album: 'Hurry Up, We’re Dreaming',
      artworkUrl: 'https://lh3.googleusercontent.com/cover=w544-h544',
      genres: [],
      sourceUrl: 'https://music.youtube.com/watch?v=abc123',
    });
  });

  it('returns undefined when title or artist is missing', () => {
    expect(
      createTrackSnapshot({
        videoId: 'abc123',
        title: '',
        byline: 'M83',
        sourceUrl: 'https://music.youtube.com/watch?v=abc123',
      }),
    ).toBeUndefined();
  });
});
