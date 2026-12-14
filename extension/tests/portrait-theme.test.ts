import { describe, expect, it } from 'vitest';
import { resolvePortraitThemeColor } from '../src/theme/portrait-theme.js';

const track = {
  id: 'abc123',
  title: 'Midnight City',
  artist: 'M83',
  album: 'Hurry Up, We’re Dreaming',
  artworkUrl: 'https://lh3.googleusercontent.com/original-cover=w544-h544',
  genres: [],
  sourceUrl: 'https://music.youtube.com/watch?v=abc123',
};

describe('resolvePortraitThemeColor', () => {
  it('uses a manual portrait color when selected', () => {
    expect(resolvePortraitThemeColor(track, {
      scope: 'track',
      key: 'abc123',
      imageUrl: 'https://images.example/custom.png',
      theme: { mode: 'manual', color: '#ff4f8b' },
    })).toBe('#ff4f8b');
  });

  it('derives a stable auto color from the selected portrait image first', () => {
    const first = resolvePortraitThemeColor(track, {
      scope: 'track',
      key: 'abc123',
      imageUrl: 'https://images.example/portrait-a.png',
      theme: { mode: 'auto' },
    });
    const second = resolvePortraitThemeColor(track, {
      scope: 'track',
      key: 'abc123',
      imageUrl: 'https://images.example/portrait-a.png',
      theme: { mode: 'auto' },
    });
    const differentPortrait = resolvePortraitThemeColor(track, {
      scope: 'track',
      key: 'abc123',
      imageUrl: 'https://images.example/portrait-b.png',
      theme: { mode: 'auto' },
    });

    expect(first).toMatch(/^#[0-9a-f]{6}$/);
    expect(first).toBe(second);
    expect(first).not.toBe(differentPortrait);
  });
});
