import type { DiscordAsset } from '@music-portraits/contracts';
import {
  mergeDiscordAssets,
  readDiscordAssetsFromApi,
  type DiscordApplicationAssetApiItem,
} from './assets.js';

export const applicationIdsFromAssets = (assets: DiscordAsset[]): string[] =>
  [...new Set(assets
    .map((asset) => asset.applicationId)
    .filter((value): value is string => Boolean(value)))];

export const hydrateDiscordAssetsFromApi = async (
  assets: DiscordAsset[],
  fetcher: typeof fetch = fetch,
): Promise<DiscordAsset[]> => {
  let hydrated = assets;
  const syncedAt = new Date().toISOString();

  for (const applicationId of applicationIdsFromAssets(assets)) {
    try {
      const response = await fetcher(
        `https://discord.com/api/v10/oauth2/applications/${applicationId}/assets`,
      );
      if (!response.ok) continue;
      const payload = await response.json() as DiscordApplicationAssetApiItem[];
      hydrated = mergeDiscordAssets(
        hydrated,
        readDiscordAssetsFromApi(payload, { applicationId, syncedAt }),
      );
    } catch {
      // Keep locally synced assets when Discord metadata is temporarily unavailable.
    }
  }

  return hydrated;
};
