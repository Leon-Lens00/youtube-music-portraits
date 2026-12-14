export interface QueueItemSnapshot {
  title: string;
  artist?: string;
  duration?: string;
  artworkUrl?: string;
  sourceIndex?: number;
}

export interface PlaylistSnapshot {
  title: string;
  subtitle?: string;
  artworkUrl?: string;
}

const textOf = (node: Element | null | undefined): string =>
  (node as HTMLElement | null | undefined)?.innerText?.replace(/\s+/g, ' ').trim() ?? '';

const imageOf = (node: Element): string | undefined =>
  node.querySelector<HTMLImageElement>('img')?.src || undefined;

const uniqueByTitle = <T extends { title: string }>(items: T[]): T[] => {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.title.toLocaleLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const QUEUE_SELECTORS = [
  'ytmusic-player-queue-item',
  'ytmusic-queue-panel-renderer ytmusic-responsive-list-item-renderer',
  '#contents.ytmusic-player-queue ytmusic-responsive-list-item-renderer',
];

const PLAYLIST_SELECTORS = [
  'ytmusic-guide-entry-renderer',
  'ytmusic-playlist-shelf-renderer ytmusic-two-row-item-renderer',
  'ytmusic-library-shelf-renderer ytmusic-responsive-list-item-renderer',
];

const queueNodes = (): Element[] =>
  QUEUE_SELECTORS.flatMap((selector) => Array.from(document.querySelectorAll(selector)));

const playlistNodes = (): Element[] =>
  Array.from(document.querySelectorAll(PLAYLIST_SELECTORS.join(',')));

const clickBestTarget = (node: Element): boolean => {
  const target = node.querySelector<HTMLElement>([
    'ytmusic-play-button-renderer',
    '#play-button',
    '.play-button',
    'tp-yt-paper-icon-button',
    'yt-button-shape button',
    'a',
    'button',
    '[role="button"]',
  ].join(','))
    ?? node.querySelector<HTMLElement>('[tabindex]')
    ?? (node as HTMLElement);
  if (typeof MouseEvent !== 'undefined') {
    target.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, composed: true }));
    target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, composed: true }));
  }
  target.click();
  if (typeof MouseEvent !== 'undefined') {
    target.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, composed: true }));
    target.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, composed: true }));
  }
  return true;
};

export const readYouTubeMusicQueue = (): QueueItemSnapshot[] => {
  const items = queueNodes().map((node, sourceIndex) => {
    const title = textOf(
      node.querySelector('.song-title')
        ?? node.querySelector('.title')
        ?? node.querySelector('yt-formatted-string.title')
        ?? node.querySelector('[class*="title"]'),
    );
    const artist = textOf(
      node.querySelector('.byline')
        ?? node.querySelector('.subtitle')
        ?? node.querySelector('[class*="subtitle"]'),
    );
    const duration = textOf(node.querySelector('.duration') ?? node.querySelector('[class*="duration"]'));

    return {
      title,
      artist: artist || undefined,
      duration: duration || undefined,
      artworkUrl: imageOf(node),
      sourceIndex,
    };
  }).filter((item) => item.title);

  return uniqueByTitle(items).slice(0, 60);
};

export const readYouTubeMusicPlaylists = (): PlaylistSnapshot[] => {
  const items = playlistNodes().map((node) => {
    const title = textOf(
      node.querySelector('#title')
        ?? node.querySelector('.title')
        ?? node.querySelector('[class*="title"]')
        ?? node,
    );
    const subtitle = textOf(node.querySelector('.subtitle') ?? node.querySelector('[class*="subtitle"]'));
    return { title, subtitle: subtitle || undefined, artworkUrl: imageOf(node) };
  }).filter((item) => item.title && !['Principal', 'Explorar', 'Biblioteca', 'Actualizar'].includes(item.title));

  return uniqueByTitle(items).slice(0, 24);
};

export const playYouTubeMusicQueueItem = (sourceIndex: number): boolean => {
  const node = queueNodes()[sourceIndex];
  return node ? clickBestTarget(node) : false;
};

export const openYouTubeMusicPlaylist = (title: string): boolean => {
  const normalizedTitle = title.trim().toLocaleLowerCase();
  if (!normalizedTitle || normalizedTitle === 'tu fila') return false;

  const node = playlistNodes().find((candidate) => {
    const candidateTitle = textOf(
      candidate.querySelector('#title')
        ?? candidate.querySelector('.title')
        ?? candidate.querySelector('[class*="title"]')
        ?? candidate,
    ).toLocaleLowerCase();
    return candidateTitle === normalizedTitle;
  });

  return node ? clickBestTarget(node) : false;
};
