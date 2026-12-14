export interface VinylPitchSetting {
  percent: number;
  playbackRate: number;
  updatedAt: string;
}

export const MIN_PITCH_PERCENT = -95;
export const MAX_PITCH_PERCENT = 100;

export const clampPitchPercent = (value: number): number =>
  Math.min(MAX_PITCH_PERCENT, Math.max(MIN_PITCH_PERCENT, value));

export const pitchPercentToPlaybackRate = (percent: number): number =>
  Number((1 + clampPitchPercent(percent) / 100).toFixed(4));

export const createVinylPitchSetting = (
  percent: number,
  updatedAt = new Date().toISOString(),
): VinylPitchSetting => ({
  percent: clampPitchPercent(percent),
  playbackRate: pitchPercentToPlaybackRate(percent),
  updatedAt,
});

export const applyVinylPitchToVideo = (
  video: HTMLVideoElement,
  percent: number,
): VinylPitchSetting => {
  const setting = createVinylPitchSetting(percent);
  video.playbackRate = setting.playbackRate;
  video.preservesPitch = false;
  const vendorVideo = video as HTMLVideoElement & {
    mozPreservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
  };
  vendorVideo.mozPreservesPitch = false;
  vendorVideo.webkitPreservesPitch = false;
  return setting;
};
