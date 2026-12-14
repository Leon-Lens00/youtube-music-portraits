import { describe, expect, it } from 'vitest';
import { choosePlaybackMedia } from '../src/youtube-music/playback-media.js';

const media = (overrides: Partial<HTMLVideoElement> = {}) => ({
  paused: true,
  ended: false,
  duration: 240,
  currentTime: 0,
  readyState: 4,
  ...overrides,
}) as HTMLVideoElement;

describe('choosePlaybackMedia', () => {
  it('prefers the video that is currently playing over a stale paused video', () => {
    const stale = media({ paused: true, currentTime: 120 });
    const active = media({ paused: false, currentTime: 5 });

    expect(choosePlaybackMedia([stale, active])).toBe(active);
  });

  it('falls back to the most usable loaded video when none is playing', () => {
    const empty = media({ duration: Number.NaN, readyState: 0 });
    const loaded = media({ duration: 180, currentTime: 30, readyState: 4 });

    expect(choosePlaybackMedia([empty, loaded])).toBe(loaded);
  });
});
