import { describe, expect, it } from 'vitest';
import {
  createChapterLoopRange,
  findActiveChapterIndex,
  formatChapterTimestamp,
  parseChapterTimestamp,
  parseDescriptionChapters,
  parseYouTubeWatchChapters,
} from '../src/youtube-music/chapters.js';

describe('YouTube chapters', () => {
  it('parses and formats timestamps', () => {
    expect(parseChapterTimestamp('1:23')).toBe(83_000);
    expect(parseChapterTimestamp('1:02:03')).toBe(3_723_000);
    expect(formatChapterTimestamp(83_000)).toBe('1:23');
    expect(formatChapterTimestamp(3_723_000)).toBe('1:02:03');
  });

  it('parses valid description timestamp chapters', () => {
    expect(parseDescriptionChapters(`
      0:00 Intro
      0:42 Drop
      1:30 Outro
    `, 120_000)).toEqual([
      expect.objectContaining({ title: 'Intro', startMs: 0, endMs: 42_000, source: 'description' }),
      expect.objectContaining({ title: 'Drop', startMs: 42_000, endMs: 90_000, source: 'description' }),
      expect.objectContaining({ title: 'Outro', startMs: 90_000, endMs: 120_000, source: 'description' }),
    ]);
  });

  it('does not invent automatic chapters when timestamps are missing', () => {
    expect(parseDescriptionChapters('No timestamps here', 120_000)).toEqual([]);
  });

  it('finds the active chapter by playback position', () => {
    const chapters = parseDescriptionChapters(`
      0:00 Intro
      0:42 Drop
      1:30 Outro
    `, 120_000);

    expect(findActiveChapterIndex(chapters, 41_999)).toBe(0);
    expect(findActiveChapterIndex(chapters, 42_000)).toBe(1);
    expect(findActiveChapterIndex(chapters, 90_000)).toBe(2);
    expect(findActiveChapterIndex(chapters, 121_000)).toBe(-1);
  });

  it('creates loop ranges from chapter indexes', () => {
    const chapters = parseDescriptionChapters(`
      0:00 Intro
      0:42 Drop
      1:30 Outro
    `, 120_000);

    expect(createChapterLoopRange(chapters, 1, 2, 120_000)).toEqual({
      startMs: 42_000,
      endMs: 120_000,
      label: 'Drop → Outro',
    });
    expect(createChapterLoopRange(chapters, 1, 1, 120_000)).toEqual({
      startMs: 42_000,
      endMs: 90_000,
      label: 'Drop',
    });
  });

  it('extracts renderer chapters from YouTube watch HTML', () => {
    const html = `var ytInitialData = {"markersMap":[{"value":{"chapters":[
      {"chapterRenderer":{"title":{"simpleText":"Intro"},"timeRangeStartMillis":0}},
      {"chapterRenderer":{"title":{"simpleText":"Main"},"timeRangeStartMillis":64000}}
    ]}}]};`;

    expect(parseYouTubeWatchChapters(html, 180_000)).toEqual([
      expect.objectContaining({ title: 'Intro', startMs: 0, endMs: 64_000, source: 'youtube' }),
      expect.objectContaining({ title: 'Main', startMs: 64_000, endMs: 180_000, source: 'youtube' }),
    ]);
  });
});
