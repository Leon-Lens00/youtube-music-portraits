import type { DiscordAsset } from '@music-portraits/contracts';

export interface DiscordAssetCandidate {
  label: string;
  imageUrl?: string;
  assetId?: string;
  applicationId?: string;
  syncedAt?: string;
}

export interface DiscordApplicationAssetApiItem {
  id?: string;
  name?: string;
  type?: number;
}

const clean = (value: string): string => value.trim().replace(/\s+/g, ' ');

export const discordApplicationAssetPreviewUrl = (
  applicationId: string | undefined,
  assetId: string | undefined,
): string | undefined =>
  applicationId && assetId
    ? `https://cdn.discordapp.com/app-assets/${applicationId}/${assetId}.png`
    : undefined;

export const discordApplicationAssetIdsFromPreviewUrl = (
  imageUrl: string | undefined,
): { applicationId: string; assetId: string } | undefined => {
  if (!imageUrl) return undefined;
  try {
    const url = new URL(imageUrl);
    const match = /^\/app-assets\/(?<applicationId>\d+)\/(?<assetId>\d+)(?:\.[a-z0-9]+)?$/i
      .exec(url.pathname);
    if (!match?.groups) return undefined;
    const { applicationId, assetId } = match.groups;
    if (!applicationId || !assetId) return undefined;
    return {
      applicationId,
      assetId,
    };
  } catch {
    return undefined;
  }
};

export const normalizeDiscordAssetKey = (value: string): string =>
  clean(value)
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_');

export const assetCandidateToDiscordAsset = (
  candidate: DiscordAssetCandidate,
): DiscordAsset | undefined => {
  const idsFromUrl = discordApplicationAssetIdsFromPreviewUrl(candidate.imageUrl);
  const name = clean(candidate.label) || (idsFromUrl ? `asset_${idsFromUrl.assetId}` : '');
  const key = normalizeDiscordAssetKey(name);
  if (!key) return undefined;

  return {
    key,
    name,
    imageUrl: candidate.imageUrl,
    assetId: candidate.assetId ?? idsFromUrl?.assetId,
    applicationId: candidate.applicationId ?? idsFromUrl?.applicationId,
    syncedAt: candidate.syncedAt ?? new Date().toISOString(),
  };
};

export const mergeDiscordAssets = (
  previous: DiscordAsset[],
  incoming: DiscordAsset[],
): DiscordAsset[] => {
  const byKey = new Map<string, DiscordAsset>();
  for (const asset of previous) byKey.set(asset.key, asset);
  for (const asset of incoming) {
    const existing = byKey.get(asset.key);
    byKey.set(asset.key, {
      ...existing,
      ...asset,
      name: asset.name ?? existing?.name,
      imageUrl: asset.imageUrl ?? existing?.imageUrl,
      assetId: asset.assetId ?? existing?.assetId,
      applicationId: asset.applicationId ?? existing?.applicationId,
    });
  }

  return [...byKey.values()].sort((left, right) =>
    left.key.localeCompare(right.key),
  );
};

export const readDiscordAssetsFromApi = (
  items: DiscordApplicationAssetApiItem[],
  options: { applicationId?: string; syncedAt?: string } = {},
): DiscordAsset[] =>
  mergeDiscordAssets([], items
    .filter((item) => item.id && item.name)
    .map((item) => assetCandidateToDiscordAsset({
      label: item.name!,
    assetId: item.id,
      imageUrl: discordApplicationAssetPreviewUrl(options.applicationId, item.id),
      applicationId: options.applicationId,
      syncedAt: options.syncedAt,
    }))
    .filter((asset): asset is DiscordAsset => Boolean(asset)));

const likelyAssetImage = (url: string): boolean =>
  /(?:discord|discordapp|discordapp\.com|cdn\.discordapp\.com|media\.discordapp\.net|app-assets|blob:|data:image)/i.test(url);

const cssUrlPattern = /url\((["']?)(?<url>.+?)\1\)/i;

const imageUrlFromBackground = (element: HTMLElement): string => {
  const inline = element.style.backgroundImage || '';
  const computed = globalThis.getComputedStyle?.(element).backgroundImage || '';
  const match = cssUrlPattern.exec(inline) ?? cssUrlPattern.exec(computed);
  return match?.groups?.url ?? '';
};

const cleanLines = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map(clean)
    .filter(Boolean);

const isLikelyAssetKeyLine = (line: string): boolean =>
  /^[\p{Letter}\p{Number}_-]{3,80}$/u.test(line)
  && !/^(quitar|remove|delete|editar|edit|recursos|resources|png|jpg|jpeg|webp)$/i.test(line);

export const readDiscordAssetsFromText = (
  text: string,
  options: { applicationId?: string; syncedAt?: string } = {},
): DiscordAsset[] => {
  const lines = cleanLines(text);
  const resourcesIndex = lines.findIndex((line) =>
    /^Recursos\s*\(\d+\s+de\s+\d+\)$/i.test(line)
    || /^Resources\s*\(\d+\s+of\s+\d+\)$/i.test(line),
  );
  if (resourcesIndex < 0) return [];

  return mergeDiscordAssets([], lines
    .slice(resourcesIndex + 1)
    .filter(isLikelyAssetKeyLine)
    .map((label) => assetCandidateToDiscordAsset({
      label,
      applicationId: options.applicationId,
      syncedAt: options.syncedAt,
    }))
    .filter((asset): asset is DiscordAsset => Boolean(asset)));
};

const nearbyLabel = (element: HTMLElement): string => {
  const direct = element instanceof HTMLImageElement
    ? element.alt || element.title || element.getAttribute('aria-label') || ''
    : element.title || element.getAttribute('aria-label') || '';
  if (clean(direct)) return direct;

  let node: HTMLElement | null = element;
  for (let depth = 0; depth < 4 && node; depth += 1) {
    const text = clean(node.innerText ?? '');
    const line = text
      .split('\n')
      .map(clean)
      .find((value) =>
        value.length > 0
        && value.length <= 80
        && !/^(add|delete|remove|edit|copy|image|asset|añadir|eliminar|editar)$/i.test(value)
      );
    if (line) return line;
    node = node.parentElement;
  }

  return '';
};

export const readVisibleDiscordAssets = (
  root: ParentNode,
  options: { applicationId?: string; syncedAt?: string } = {},
): DiscordAsset[] => {
  const assets: DiscordAsset[] = [];
  const images = root.querySelectorAll<HTMLImageElement>('img');
  for (const image of images) {
    const imageUrl = image.currentSrc || image.src;
    if (!imageUrl || !likelyAssetImage(imageUrl)) continue;
    const asset = assetCandidateToDiscordAsset({
      label: nearbyLabel(image),
      imageUrl,
      applicationId: options.applicationId,
      syncedAt: options.syncedAt,
    });
    if (asset) assets.push(asset);
  }

  const backgroundElements = root.querySelectorAll<HTMLElement>('[style*="background"]');
  for (const element of backgroundElements) {
    const imageUrl = imageUrlFromBackground(element);
    if (!imageUrl || !likelyAssetImage(imageUrl)) continue;
    const asset = assetCandidateToDiscordAsset({
      label: nearbyLabel(element),
      imageUrl,
      applicationId: options.applicationId,
      syncedAt: options.syncedAt,
    });
    if (asset) assets.push(asset);
  }

  const textRoot = root instanceof Document
    ? root.body
    : root instanceof HTMLElement
      ? root
      : undefined;
  const textAssets = textRoot?.innerText
    ? readDiscordAssetsFromText(textRoot.innerText, options)
    : [];

  return mergeDiscordAssets(textAssets, assets);
};
