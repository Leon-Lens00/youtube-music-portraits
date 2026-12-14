import { describe, expect, it } from 'vitest';
import { hydrateDiscordAssetsFromApi } from '../src/discord-portal/asset-api.js';

describe('Discord asset API hydration', () => {
  it('hydrates stored text-only assets with public Discord metadata and CDN previews', async () => {
    const hydrated = await hydrateDiscordAssetsFromApi([{
      key: '2062006562722664504_8_cropped',
      name: '2062006562722664504_8_cropped',
      applicationId: '1519072515031437462',
      syncedAt: '2026-06-25T05:00:00.000Z',
    }], async () => new Response(JSON.stringify([{
      id: '1519511959773384895',
      type: 1,
      name: '2062006562722664504-8-cropped',
    }]), { status: 200 }));

    expect(hydrated).toContainEqual({
      key: '2062006562722664504-8-cropped',
      name: '2062006562722664504-8-cropped',
      assetId: '1519511959773384895',
      imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/1519511959773384895.png',
      applicationId: '1519072515031437462',
      syncedAt: expect.any(String),
    });
  });
});
