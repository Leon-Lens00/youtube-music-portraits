export type ChapterSource = 'youtube' | 'description' | 'custom';

export interface ChapterSegment {
  id: string;
  title: string;
  startMs: number;
  endMs?: number;
  source: ChapterSource;
}

export interface ChapterLoopRange {
  startMs: number;
  endMs: number;
  label: string;
}

const textFrom = (node: unknown): string => {
  if (!node || typeof node !== 'object') return '';
  const value = node as {
    simpleText?: string;
    text?: string;
    runs?: Array<{ text?: string }>;
  };
  return value.simpleText ?? value.text ?? value.runs?.map((run) => run.text ?? '').join('') ?? '';
};

export const parseChapterTimestamp = (value: string): number | undefined => {
  const parts = value.trim().split(':').map((part) => Number(part));
  if (parts.length < 2 || parts.length > 3 || parts.some((part) => !Number.isFinite(part))) return undefined;
  const hours = parts.length === 3 ? parts[0] : 0;
  const minutes = parts.length === 3 ? parts[1] : parts[0];
  const seconds = parts.length === 3 ? parts[2] : parts[1];
  if (hours === undefined || minutes === undefined || seconds === undefined) return undefined;
  if (minutes < 0 || minutes > 59 || seconds < 0 || seconds > 59) return undefined;
  return Math.round(((hours * 3600) + (minutes * 60) + seconds) * 1000);
};

export const formatChapterTimestamp = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${minutes}:${String(seconds).padStart(2, '0')}`;
};

export const findActiveChapterIndex = (
  chapters: readonly ChapterSegment[],
  positionMs: number,
): number =>
  chapters.findIndex((chapter) =>
    positionMs >= chapter.startMs && (chapter.endMs === undefined || positionMs < chapter.endMs));

export const createChapterLoopRange = (
  chapters: readonly ChapterSegment[],
  startIndex: number,
  endIndex: number,
  durationMs?: number,
): ChapterLoopRange | undefined => {
  if (startIndex < 0 || endIndex < 0 || chapters.length === 0) return undefined;
  const orderedStart = Math.min(startIndex, endIndex);
  const orderedEnd = Math.max(startIndex, endIndex);
  const startChapter = chapters[orderedStart];
  const endChapter = chapters[orderedEnd];
  if (!startChapter || !endChapter) return undefined;
  const startMs = startChapter.startMs;
  const endMs = endChapter.endMs ?? durationMs;
  if (endMs === undefined || endMs <= startMs) return undefined;
  return {
    startMs,
    endMs,
    label: orderedStart === orderedEnd
      ? startChapter.title
      : `${startChapter.title} → ${endChapter.title}`,
  };
};

export const resolveChapterEndTimes = (chapters: ChapterSegment[], durationMs?: number): ChapterSegment[] =>
  chapters
    .sort((left, right) => left.startMs - right.startMs)
    .filter((chapter, index, sorted) => chapter.title && chapter.startMs >= 0 && (
      index === 0 || chapter.startMs > sorted[index - 1]!.startMs
    ))
    .map((chapter, index, sorted) => ({
      ...chapter,
      endMs: sorted[index + 1]?.startMs ?? durationMs,
    }));

const stableChapterId = (source: ChapterSource, startMs: number, title: string): string =>
  `${source}:${startMs}:${title.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`;

export const parseDescriptionChapters = (
  description: string,
  durationMs?: number,
): ChapterSegment[] => {
  const chapters: ChapterSegment[] = [];
  const pattern = /(?:^|\n)\s*(?<time>(?:\d{1,2}:)?\d{1,2}:\d{2})\s+(?<title>[^\n]+)/g;
  for (const match of description.matchAll(pattern)) {
    const startMs = parseChapterTimestamp(match.groups?.time ?? '');
    const title = (match.groups?.title ?? '').trim();
    if (startMs === undefined || !title) continue;
    chapters.push({
      id: stableChapterId('description', startMs, title),
      title,
      startMs,
      source: 'description',
    });
  }

  const normalized = resolveChapterEndTimes(chapters, durationMs);
  return normalized.length >= 2 && normalized[0]?.startMs === 0 ? normalized : [];
};

const parseRendererChapter = (renderer: Record<string, unknown>): ChapterSegment | undefined => {
  const startMsValue = renderer.timeRangeStartMillis;
  const startMs = typeof startMsValue === 'number'
    ? startMsValue
    : typeof startMsValue === 'string'
      ? Number(startMsValue)
      : undefined;
  const timestampMs = startMs ?? parseChapterTimestamp(textFrom(renderer.timeDescription));
  const title = textFrom(renderer.title).trim();
  if (timestampMs === undefined || !title) return undefined;
  return {
    id: stableChapterId('youtube', timestampMs, title),
    title,
    startMs: timestampMs,
    source: 'youtube',
  };
};

const collectYouTubeChapters = (node: unknown, output: ChapterSegment[] = []): ChapterSegment[] => {
  if (!node || typeof node !== 'object') return output;
  if (Array.isArray(node)) {
    for (const item of node) collectYouTubeChapters(item, output);
    return output;
  }

  const record = node as Record<string, unknown>;
  for (const key of ['chapterRenderer', 'macroMarkersListItemRenderer']) {
    const renderer = record[key];
    if (renderer && typeof renderer === 'object') {
      const chapter = parseRendererChapter(renderer as Record<string, unknown>);
      if (chapter) output.push(chapter);
    }
  }

  for (const value of Object.values(record)) collectYouTubeChapters(value, output);
  return output;
};

const extractJsonVariable = (html: string, name: string): unknown | undefined => {
  const start = html.indexOf(name);
  if (start < 0) return undefined;
  const equals = html.indexOf('=', start);
  const open = html.indexOf('{', equals);
  if (equals < 0 || open < 0) return undefined;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = open; index < html.length; index += 1) {
    const character = html[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') inString = true;
    else if (character === '{') depth += 1;
    else if (character === '}') {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(open, index + 1));
        } catch {
          return undefined;
        }
      }
    }
  }
  return undefined;
};

const findShortDescription = (node: unknown): string => {
  if (!node || typeof node !== 'object') return '';
  const record = node as Record<string, unknown>;
  if (typeof record.shortDescription === 'string') return record.shortDescription;
  for (const value of Object.values(record)) {
    const found = findShortDescription(value);
    if (found) return found;
  }
  return '';
};

export const parseYouTubeWatchChapters = (
  html: string,
  durationMs?: number,
): ChapterSegment[] => {
  const parsedRoots = [
    extractJsonVariable(html, 'ytInitialData'),
    extractJsonVariable(html, 'ytInitialPlayerResponse'),
  ].filter(Boolean);

  const rendered = resolveChapterEndTimes(
    parsedRoots.flatMap((root) => collectYouTubeChapters(root)),
    durationMs,
  );
  if (rendered.length > 0) return rendered;

  const description = parsedRoots.map(findShortDescription).find(Boolean) ?? '';
  return parseDescriptionChapters(description, durationMs);
};
