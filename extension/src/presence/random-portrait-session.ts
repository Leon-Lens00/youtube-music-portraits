import type { PortraitAssignment } from '@music-portraits/contracts';

export interface RandomPortraitCandidate {
  imageUrl: string;
  assetKey: string;
}

export interface RandomPortraitSession {
  trackId: string;
  portrait?: PortraitAssignment;
}

interface ResolveRandomPortraitOptions {
  trackId: string;
  enabled: boolean;
  overrideAssigned: boolean;
  assignedPortrait?: PortraitAssignment;
  candidates: readonly RandomPortraitCandidate[];
  previous: RandomPortraitSession;
  random?: () => number;
}

export const emptyRandomPortraitSession = (): RandomPortraitSession => ({
  trackId: '',
});

export const resolveRandomPortraitSession = ({
  trackId,
  enabled,
  overrideAssigned,
  assignedPortrait,
  candidates,
  previous,
  random = Math.random,
}: ResolveRandomPortraitOptions): RandomPortraitSession => {
  if (!enabled || (assignedPortrait && !overrideAssigned)) {
    return { trackId };
  }

  if (previous.trackId === trackId && previous.portrait) {
    return previous;
  }

  if (candidates.length === 0) {
    return { trackId };
  }

  const randomIndex = Math.min(
    candidates.length - 1,
    Math.floor(Math.max(0, random()) * candidates.length),
  );
  const candidate = candidates[randomIndex]!;

  return {
    trackId,
    portrait: {
      scope: 'track',
      key: trackId,
      imageUrl: candidate.imageUrl,
      discordImage: { kind: 'asset', value: candidate.assetKey },
    },
  };
};
