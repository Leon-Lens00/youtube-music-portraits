import {
  upsertPortrait,
  type PortraitAssignment,
  type TrackSnapshot,
} from '@music-portraits/contracts';

export const mergePublishedPortrait = (
  assignments: PortraitAssignment[],
  track: TrackSnapshot,
  portrait?: PortraitAssignment,
): PortraitAssignment[] => {
  if (!portrait || track.runtime?.portrait) return assignments;
  return upsertPortrait(assignments, portrait);
};
