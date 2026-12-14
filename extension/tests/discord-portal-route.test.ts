import { describe, expect, it } from 'vitest';
import { shouldEnableDiscordPortalCropper } from '../src/discord-portal/route.js';

describe('shouldEnableDiscordPortalCropper', () => {
  it('enables the cropper on Rich Presence pages', () => {
    expect(shouldEnableDiscordPortalCropper(
      'https://discord.com/developers/applications/1519072515031437462/rich-presence/assets',
    )).toBe(true);
  });

  it('stays inactive elsewhere in the developer portal', () => {
    expect(shouldEnableDiscordPortalCropper(
      'https://discord.com/developers/applications/1519072515031437462/information',
    )).toBe(false);
  });

  it('rejects non-Discord origins', () => {
    expect(shouldEnableDiscordPortalCropper(
      'https://example.com/developers/applications/1/rich-presence/assets',
    )).toBe(false);
  });
});
