import { describe, expect, it } from 'vitest';
import { DiscordAssetSchema, ExtensionRequestSchema } from '../src/schemas.js';

describe('DiscordAssetSchema', () => {
  it('accepts a synced Rich Presence asset', () => {
    expect(DiscordAssetSchema.parse({
      key: 'cute_portrait',
      name: 'Cute Portrait',
      imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/cute.png',
      applicationId: '1519072515031437462',
      syncedAt: '2026-06-24T20:00:00.000Z',
    })).toMatchObject({ key: 'cute_portrait' });
  });

  it('supports syncing assets from the extension bridge', () => {
    expect(ExtensionRequestSchema.parse({
      type: 'discordAssets.sync',
      payload: [{
        key: 'default_cover',
        syncedAt: '2026-06-24T20:00:00.000Z',
      }],
    })).toMatchObject({ type: 'discordAssets.sync' });
  });
});
