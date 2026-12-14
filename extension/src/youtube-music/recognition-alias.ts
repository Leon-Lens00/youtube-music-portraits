import {
  RecognitionMatchSchema,
  type RecognitionMatch,
  type TrackSnapshot,
} from '@music-portraits/contracts';

export interface RecognitionAlias extends RecognitionMatch {
  confirmedAt: string;
}

export const recognitionAliasCacheKey = (
  videoId: string,
  chapterStartMs?: number,
): string => Number.isFinite(chapterStartMs)
  ? `${videoId}:chapter:${Math.max(0, Math.round(chapterStartMs ?? 0))}`
  : videoId;

export const storeRecognitionDecision = (
  aliases: Record<string, RecognitionAlias>,
  key: string,
  match: RecognitionMatch,
  confirmed: boolean,
): Record<string, RecognitionAlias> => {
  if (!confirmed) return aliases;
  return {
    ...aliases,
    [key]: {
      ...RecognitionMatchSchema.parse(match),
      confirmedAt: new Date().toISOString(),
    },
  };
};

export const sanitizeRecognitionAliases = (
  value: unknown,
): Record<string, RecognitionAlias> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const entries: Array<[string, RecognitionAlias]> = [];
  for (const [key, alias] of Object.entries(value)) {
    if (!key || !alias || typeof alias !== 'object') continue;
    const confirmedAt = (alias as { confirmedAt?: unknown }).confirmedAt;
    const parsed = RecognitionMatchSchema.safeParse(alias);
    if (!parsed.success || typeof confirmedAt !== 'string' || !Number.isFinite(Date.parse(confirmedAt))) {
      continue;
    }
    entries.push([key, { ...parsed.data, confirmedAt }]);
  }
  return Object.fromEntries(entries);
};

export const recognitionLookupTrack = (
  track: TrackSnapshot,
  alias?: RecognitionAlias,
): TrackSnapshot => alias ? {
  ...track,
  title: alias.title,
  artist: alias.artist,
  album: alias.album,
} : track;
