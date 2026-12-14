import type { TrackSnapshot } from '@music-portraits/contracts';

export interface RawYouTubeMusicMetadata {
  videoId: string;
  title: string;
  byline: string;
  artworkUrl?: string;
  sourceUrl: string;
  durationMs?: number;
  positionMs?: number;
}

const clean = (value: string): string => value.trim().replace(/\s+/g, ' ');

export const createTrackSnapshot = (
  raw: RawYouTubeMusicMetadata,
): TrackSnapshot | undefined => {
  const title = clean(raw.title);
  const [artistPart = '', albumPart] = raw.byline.split(/\s*[•·]\s*/);
  const artist = clean(artistPart);

  if (!title || !artist || !clean(raw.videoId)) return undefined;

  const snapshot: TrackSnapshot = {
    id: clean(raw.videoId),
    title,
    artist,
    album: albumPart ? clean(albumPart) : undefined,
    artworkUrl: raw.artworkUrl,
    genres: [],
    sourceUrl: raw.sourceUrl,
  };

  if (raw.durationMs !== undefined) snapshot.durationMs = raw.durationMs;
  if (raw.positionMs !== undefined) snapshot.positionMs = raw.positionMs;
  return snapshot;
};
