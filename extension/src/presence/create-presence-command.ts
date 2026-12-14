import {
  resolvePortraitWithRules,
  type PortraitAssignment,
  type PortraitRule,
  type PresenceCommand,
  type TrackSnapshot,
} from '@music-portraits/contracts';

export const createPresenceCommand = (
  track: TrackSnapshot,
  assignments: PortraitAssignment[],
  rules: PortraitRule[] = [],
): Extract<PresenceCommand, { type: 'presence.update' }> => {
  const runtimePortrait = track.runtime?.portrait;
  return {
    type: 'presence.update',
    payload: {
      track,
      portrait: runtimePortrait
        ? {
          scope: 'track',
          key: track.id,
          imageUrl: runtimePortrait.imageUrl,
          discordImage: runtimePortrait.assetKey
            ? { kind: 'asset', value: runtimePortrait.assetKey }
            : { kind: 'url', value: runtimePortrait.imageUrl },
        }
        : resolvePortraitWithRules(track, assignments, rules)?.portrait,
    },
  };
};
