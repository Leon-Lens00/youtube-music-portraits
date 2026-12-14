import type { TrackSnapshot } from '@music-portraits/contracts';

export type LyricsKind = 'synced' | 'plain';
export type LyricsProviderId = 'lrclib' | 'lyrics-ovh' | 'manual' | 'genius';

export const lyricsProviderLabels: Record<LyricsProviderId, string> = {
  lrclib: 'LRCLIB',
  'lyrics-ovh': 'lyrics.ovh',
  manual: 'Manual',
  genius: 'Genius',
};

export interface LyricsLine {
  startMs: number;
  text: string;
}

export interface LyricsResult {
  id: string;
  provider: LyricsProviderId;
  providerName: string;
  title: string;
  artist: string;
  album?: string;
  sourceUrl?: string;
  kind: LyricsKind;
  score: number;
  preview: string;
  plainLyrics?: string;
  syncedLyrics?: string;
}

export interface SavedLyrics {
  trackId: string;
  provider: LyricsProviderId;
  providerName: string;
  title: string;
  artist: string;
  kind: LyricsKind;
  plainLyrics: string;
  syncedLyrics?: string;
  offsetMs: number;
  savedAt: string;
}

const normalize = (value: string): string =>
  value.toLocaleLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
    .trim();

const similarity = (left: string, right: string): number => {
  const leftTokens = new Set(normalize(left).split(/\s+/).filter(Boolean));
  const rightTokens = new Set(normalize(right).split(/\s+/).filter(Boolean));
  if (leftTokens.size === 0 || rightTokens.size === 0) return 0;
  let matches = 0;
  leftTokens.forEach((token) => {
    if (rightTokens.has(token)) matches += 1;
  });
  return matches / Math.max(leftTokens.size, rightTokens.size);
};

export const scoreLyricsResult = (
  track: Pick<TrackSnapshot, 'title' | 'artist' | 'album' | 'durationMs'>,
  result: Pick<LyricsResult, 'title' | 'artist' | 'album' | 'kind'> & { durationMs?: number },
): number => {
  const titleScore = similarity(track.title, result.title);
  const artistScore = similarity(track.artist, result.artist);
  const albumScore = track.album && result.album ? similarity(track.album, result.album) : 0.4;
  const durationScore = track.durationMs && result.durationMs
    ? Math.max(0, 1 - Math.abs(track.durationMs - result.durationMs) / 15_000)
    : 0.45;
  const syncedBonus = result.kind === 'synced' ? 0.08 : 0;
  return Math.min(1, titleScore * 0.46 + artistScore * 0.3 + albumScore * 0.1 + durationScore * 0.14 + syncedBonus);
};

export const parseLrc = (value: string): LyricsLine[] =>
  value
    .split(/\r?\n/)
    .flatMap((line) => {
      const matches = [...line.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
      const text = line.replace(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g, '').trim();
      if (!text || matches.length === 0) return [];
      return matches.map((match) => {
        const minutes = Number(match[1] ?? 0);
        const seconds = Number(match[2] ?? 0);
        const fraction = match[3] ?? '0';
        const fractionMs = Number(fraction.padEnd(3, '0').slice(0, 3));
        return {
          startMs: minutes * 60_000 + seconds * 1000 + fractionMs,
          text,
        };
      });
    })
    .sort((left, right) => left.startMs - right.startMs);

export const lyricsPreview = (plainLyrics = '', syncedLyrics = ''): string => {
  const source = plainLyrics || syncedLyrics.replace(/\[[^\]]+\]/g, '');
  return source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3)
    .join(' / ')
    .slice(0, 180);
};

export const normalizedLyricsBody = (result: Pick<LyricsResult, 'kind' | 'plainLyrics' | 'syncedLyrics'>): string => {
  const source = result.kind === 'synced'
    ? result.syncedLyrics ?? result.plainLyrics ?? ''
    : result.plainLyrics ?? result.syncedLyrics ?? '';
  return source
    .replace(/\[[^\]]+\]/g, ' ')
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
};

export const mergeLyricsResults = (groups: LyricsResult[][]): LyricsResult[] => {
  const ranked = groups
    .flatMap((results) => results)
    .map((result, order) => ({ result, order }))
    .sort((left, right) => right.result.score - left.result.score || left.order - right.order);
  const seenBodies = new Set<string>();
  const merged: LyricsResult[] = [];

  for (const { result } of ranked) {
    const body = normalizedLyricsBody(result);
    if (body) {
      const key = `${result.kind}:${body}`;
      if (seenBodies.has(key)) continue;
      seenBodies.add(key);
    }
    merged.push(result);
  }

  return merged;
};

export const savedLyricsCacheKey = (videoId: string, chapterStartMs?: number): string =>
  typeof chapterStartMs === 'number' && Number.isFinite(chapterStartMs) && chapterStartMs >= 0
    ? `${videoId}:chapter:${Math.round(chapterStartMs)}`
    : videoId;

export const savedLyricsFromResult = (
  trackId: string,
  result: LyricsResult,
  offsetMs = 0,
): SavedLyrics => ({
  trackId,
  provider: result.provider,
  providerName: result.providerName,
  title: result.title,
  artist: result.artist,
  kind: result.kind,
  plainLyrics: result.plainLyrics ?? '',
  syncedLyrics: result.syncedLyrics,
  offsetMs,
  savedAt: new Date().toISOString(),
});

export const activeLyricsLineIndex = (
  lines: LyricsLine[],
  positionMs: number,
  offsetMs = 0,
): number => {
  const target = positionMs + offsetMs;
  let active = -1;
  for (let index = 0; index < lines.length; index += 1) {
    if (lines[index]!.startMs <= target) active = index;
    else break;
  }
  return active;
};
