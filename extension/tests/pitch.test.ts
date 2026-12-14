import { describe, expect, it } from 'vitest';
import {
  clampPitchPercent,
  createVinylPitchSetting,
  pitchPercentToPlaybackRate,
} from '../src/youtube-music/pitch.js';

describe('vinyl pitch', () => {
  it('clamps pitch to the DJ-style range', () => {
    expect(clampPitchPercent(-120)).toBe(-95);
    expect(clampPitchPercent(7.5)).toBe(7.5);
    expect(clampPitchPercent(120)).toBe(100);
  });

  it('maps pitch percent to playback rate so tone and speed move together', () => {
    expect(pitchPercentToPlaybackRate(-95)).toBe(0.05);
    expect(pitchPercentToPlaybackRate(0)).toBe(1);
    expect(pitchPercentToPlaybackRate(10)).toBe(1.1);
    expect(pitchPercentToPlaybackRate(100)).toBe(2);
  });

  it('creates persisted pitch settings', () => {
    expect(createVinylPitchSetting(3, '2026-07-02T10:00:00.000Z')).toEqual({
      percent: 3,
      playbackRate: 1.03,
      updatedAt: '2026-07-02T10:00:00.000Z',
    });
  });
});
