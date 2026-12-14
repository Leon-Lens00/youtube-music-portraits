import type { PortraitAssignment, TrackSnapshot } from './schemas.js';

export const normalizePortraitKey = (value: string): string =>
  value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase();

const matches = (
  track: TrackSnapshot,
  assignment: PortraitAssignment,
): boolean => {
  const key = normalizePortraitKey(assignment.key);

  switch (assignment.scope) {
    case 'track':
      return normalizePortraitKey(track.id) === key;
    case 'album':
      return track.album ? normalizePortraitKey(track.album) === key : false;
    case 'artist':
      return normalizePortraitKey(track.artist) === key;
    case 'genre':
      return track.genres.some((genre) => normalizePortraitKey(genre) === key);
    case 'fallback':
      return true;
  }
};

const priority: PortraitAssignment['scope'][] = [
  'track',
  'album',
  'artist',
  'genre',
  'fallback',
];

export const resolvePortrait = (
  track: TrackSnapshot,
  assignments: PortraitAssignment[],
): PortraitAssignment | undefined => {
  for (const scope of priority) {
    const match = assignments.find(
      (assignment) => assignment.scope === scope && matches(track, assignment),
    );

    if (match) return match;
  }

  return undefined;
};

export const upsertPortrait = (
  assignments: PortraitAssignment[],
  assignment: PortraitAssignment,
): PortraitAssignment[] => {
  const normalized = {
    ...assignment,
    key: normalizePortraitKey(assignment.key),
  };
  const identity = `${normalized.scope}:${normalized.key}`;

  return [
    ...assignments.filter(
      (candidate) =>
        `${candidate.scope}:${normalizePortraitKey(candidate.key)}` !== identity,
    ),
    normalized,
  ];
};

export const removePortrait = (
  assignments: PortraitAssignment[],
  scope: PortraitAssignment['scope'],
  key: string,
): PortraitAssignment[] => {
  const identity = `${scope}:${normalizePortraitKey(key)}`;
  return assignments.filter(
    (candidate) =>
      `${candidate.scope}:${normalizePortraitKey(candidate.key)}` !== identity,
  );
};
