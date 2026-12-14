const mediaScore = (media: HTMLVideoElement): number => {
  if (media.ended) return -1_000;
  let score = media.paused ? 0 : 10_000;
  if (media.readyState >= 2) score += 100;
  if (Number.isFinite(media.duration) && media.duration > 0) score += 20;
  if (Number.isFinite(media.currentTime) && media.currentTime > 0) score += 10;
  return score;
};

export const choosePlaybackMedia = (
  candidates: readonly HTMLVideoElement[],
): HTMLVideoElement | undefined => candidates
  .filter((candidate) => candidate.isConnected !== false)
  .reduce<HTMLVideoElement | undefined>((best, candidate) => (
    !best || mediaScore(candidate) > mediaScore(best) ? candidate : best
  ), undefined);

export const findActivePlaybackVideo = (
  root: ParentNode = document,
): HTMLVideoElement | null => choosePlaybackMedia([
  ...root.querySelectorAll<HTMLVideoElement>('video'),
]) ?? null;

export const isPlaybackVideoEvent = (event: Event): event is Event & { target: HTMLVideoElement } =>
  event.target instanceof HTMLVideoElement;
