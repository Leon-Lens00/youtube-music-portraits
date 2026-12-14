import { describe, expect, it } from 'vitest';
import { appendHistoryEntry } from '../src/history.js';

const track = {
  id: 'video-1',
  title: 'Midnight City',
  artist: 'M83',
  genres: [],
  sourceUrl: 'https://music.youtube.com/watch?v=video-1',
};

describe('appendHistoryEntry', () => {
  it('adds the newest play first and keeps a bounded history', () => {
    const oldEntries = Array.from({ length: 200 }, (_, index) => ({
      id: `old-${index}`,
      playedAt: new Date(2026, 0, 1, 0, index).toISOString(),
      track: { ...track, id: `old-${index}` },
    }));

    const result = appendHistoryEntry(oldEntries, {
      id: 'new',
      playedAt: '2026-06-14T20:00:00.000Z',
      track,
    });

    expect(result).toHaveLength(200);
    expect(result[0]?.id).toBe('new');
    expect(result.at(-1)?.id).toBe('old-198');
  });

  it('does not duplicate the same playback event', () => {
    const entry = { id: 'same', playedAt: '2026-06-14T20:00:00.000Z', track };
    expect(appendHistoryEntry([entry], entry)).toEqual([entry]);
  });
});
