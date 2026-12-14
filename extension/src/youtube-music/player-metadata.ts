import type { TrackSnapshot } from '@music-portraits/contracts';
import { createTrackSnapshot } from './create-track-snapshot.js';

interface PlayerMetadataCandidates {
  videoIds: string[];
  titles: string[];
  bylines: string[];
  artworkUrls?: string[];
  mediaSession?: {
    title?: string;
    artist?: string;
    album?: string;
    artworkUrl?: string;
  };
  sourceUrl: string;
  durationMs?: number;
  positionMs?: number;
}

const firstValue = (values: string[]): string =>
  values.find((value) => value.trim().length > 0)?.trim() ?? '';

export const resolvePlayerMetadata = (
  candidates: PlayerMetadataCandidates,
): TrackSnapshot | undefined => {
  const title = candidates.mediaSession?.title || firstValue(candidates.titles) || '';
  const domByline = firstValue(candidates.bylines);
  const mediaByline = candidates.mediaSession?.artist
    ? [candidates.mediaSession.artist, candidates.mediaSession.album]
      .filter(Boolean)
      .join(' • ')
    : '';

  return createTrackSnapshot({
    videoId: firstValue(candidates.videoIds),
    title,
    byline: mediaByline || domByline,
    artworkUrl: candidates.mediaSession?.artworkUrl
      || firstValue(candidates.artworkUrls ?? []),
    sourceUrl: candidates.sourceUrl,
    durationMs: candidates.durationMs,
    positionMs: candidates.positionMs,
  });
};
