export const shouldPublishTrack = (
  currentTrackId: string,
  nextTrackId: string,
  force = false,
): boolean => force || currentTrackId !== nextTrackId;

export const seekRatioFromPointer = (
  clientX: number,
  left: number,
  width: number,
): number => Math.max(0, Math.min(1, (clientX - left) / Math.max(1, width)));

export const stableScrollTop = (
  previous: number,
  scrollHeight: number,
  clientHeight: number,
): number => Math.max(0, Math.min(previous, Math.max(0, scrollHeight - clientHeight)));
