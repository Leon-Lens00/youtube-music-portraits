import { describe, expect, it } from 'vitest';
import { seekRatioFromPointer, shouldPublishTrack, stableScrollTop } from '../src/youtube-music/playback-refresh.js';

describe('shouldPublishTrack', () => {
  it('deduplicates mutation updates for the same track', () => {
    expect(shouldPublishTrack('abc123', 'abc123')).toBe(false);
  });

  it('forces an update after play or seek so timestamps are recalculated', () => {
    expect(shouldPublishTrack('abc123', 'abc123', true)).toBe(true);
  });

  it('publishes a newly detected track', () => {
    expect(shouldPublishTrack('abc123', 'xyz789')).toBe(true);
  });

  it('clamps timeline dragging to the seekable range', () => {
    expect(seekRatioFromPointer(150, 100, 200)).toBe(0.25);
    expect(seekRatioFromPointer(20, 100, 200)).toBe(0);
    expect(seekRatioFromPointer(400, 100, 200)).toBe(1);
  });

  it('preserves queue scroll without exceeding the refreshed content', () => {
    expect(stableScrollTop(420, 1_000, 300)).toBe(420);
    expect(stableScrollTop(900, 1_000, 300)).toBe(700);
  });
});
