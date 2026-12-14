import type { TrackSnapshot } from '@music-portraits/contracts';
import { resolvePlayerMetadata } from './player-metadata.js';
import { findActivePlaybackVideo } from './playback-media.js';

const TITLE_SELECTORS = [
  '.title.ytmusic-player-bar',
  'ytmusic-player-bar .title',
  '#song-title.ytmusic-player-bar',
];

const BYLINE_SELECTORS = [
  '.byline.ytmusic-player-bar',
  'ytmusic-player-bar .byline',
  '.subtitle.ytmusic-player-bar',
];

const ARTWORK_SELECTORS = [
  '#song-image img',
  'ytmusic-player-bar img#img',
  '.thumbnail-image-wrapper img',
];

const texts = (selectors: string[]): string[] =>
  selectors.map((selector) =>
    document.querySelector<HTMLElement>(selector)?.innerText ?? '',
  );

const imageSources = (selectors: string[]): string[] =>
  selectors.map((selector) =>
    document.querySelector<HTMLImageElement>(selector)?.src ?? '',
  );

export const readYouTubeMusicPlayer = (): TrackSnapshot | undefined => {
  const sourceUrl = location.href;
  const canonicalUrl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
  const media = findActivePlaybackVideo();
  const metadata = navigator.mediaSession?.metadata;
  const durationMs = media && Number.isFinite(media.duration)
    ? Math.round(media.duration * 1000)
    : undefined;
  const positionMs = media && Number.isFinite(media.currentTime)
    ? Math.round(media.currentTime * 1000)
    : undefined;

  return resolvePlayerMetadata({
    videoIds: [
      new URL(sourceUrl).searchParams.get('v') ?? '',
      canonicalUrl ? new URL(canonicalUrl).searchParams.get('v') ?? '' : '',
      document.querySelector<HTMLElement>('[data-video-id]')?.dataset.videoId ?? '',
    ],
    titles: texts(TITLE_SELECTORS),
    bylines: texts(BYLINE_SELECTORS),
    artworkUrls: imageSources(ARTWORK_SELECTORS),
    mediaSession: metadata
      ? {
          title: metadata.title,
          artist: metadata.artist,
          album: metadata.album,
          artworkUrl: metadata.artwork.at(-1)?.src,
        }
      : undefined,
    sourceUrl,
    durationMs,
    positionMs,
  });
};
