import { describe, expect, it } from 'vitest';
import { spotifyTitleToSearchQuery } from '../src/spotify/spotify-query.js';

describe('spotifyTitleToSearchQuery', () => {
  it('removes Spotify branding while preserving track and artist', () => {
    expect(
      spotifyTitleToSearchQuery('Midnight City - song and lyrics by M83 | Spotify'),
    ).toBe('Midnight City M83');
  });

  it('keeps unknown titles usable', () => {
    expect(spotifyTitleToSearchQuery('Random Access Memories')).toBe('Random Access Memories');
  });
});
