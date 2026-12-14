import { describe, expect, it } from 'vitest';
import {
  repairPortraitAssignment,
  repairPortraitAssignments,
  repairPortraitRules,
  pruneUnusableDiscordAssets,
  resolveDiscordAssetReference,
} from '../src/discord-portal/asset-repair.js';

const assets = [{
  key: '2062006562722664504-8-cropped',
  name: '2062006562722664504-8-cropped',
  assetId: '1519511959773384895',
  applicationId: '1519072515031437462',
  imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/1519511959773384895.png',
  syncedAt: '2026-06-25T05:00:00.000Z',
}];

describe('Discord asset repair', () => {
  it('resolves legacy underscore keys to the real Discord asset key', () => {
    expect(resolveDiscordAssetReference(
      '2062006562722664504_8_cropped',
      assets,
    )?.key).toBe('2062006562722664504-8-cropped');
  });

  it('repairs portraits that stored an asset key in imageUrl', () => {
    expect(repairPortraitAssignment({
      scope: 'track',
      key: 'track-1',
      imageUrl: '2062006562722664504_8_cropped',
      discordImage: {
        kind: 'asset',
        value: '2062006562722664504_8_cropped',
      },
    }, assets)).toEqual({
      scope: 'track',
      key: 'track-1',
      imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/1519511959773384895.png',
      discordImage: {
        kind: 'asset',
        value: '2062006562722664504-8-cropped',
      },
    });
  });

  it('repairs assignment lists and rule portraits consistently', () => {
    expect(repairPortraitAssignments([{
      scope: 'fallback',
      key: 'default',
      imageUrl: '2062006562722664504_8_cropped',
      discordImage: { kind: 'asset', value: '2062006562722664504_8_cropped' },
    }], assets)[0]?.imageUrl).toBe(
      'https://cdn.discordapp.com/app-assets/1519072515031437462/1519511959773384895.png',
    );

    expect(repairPortraitRules([{
      id: 'rule-1',
      name: 'Rule',
      field: 'any',
      operator: 'contains',
      value: 'x',
      enabled: true,
      portrait: {
        scope: 'track',
        key: 'track-1',
        imageUrl: '2062006562722664504_8_cropped',
        discordImage: { kind: 'asset', value: '2062006562722664504_8_cropped' },
      },
    }], assets)[0]?.portrait.discordImage).toEqual({
      kind: 'asset',
      value: '2062006562722664504-8-cropped',
    });
  });

  it('prunes unusable unreferenced assets but keeps referenced legacy assets', () => {
    expect(pruneUnusableDiscordAssets([
      assets[0]!,
      {
        key: 'old_without_preview',
        name: 'old_without_preview',
        applicationId: '1519072515031437462',
        syncedAt: '2026-06-25T05:00:00.000Z',
      },
      {
        key: 'referenced_without_preview',
        name: 'referenced_without_preview',
        applicationId: '1519072515031437462',
        syncedAt: '2026-06-25T05:00:00.000Z',
      },
    ], [{
      scope: 'track',
      key: 'track-1',
      imageUrl: 'referenced_without_preview',
      discordImage: { kind: 'asset', value: 'referenced_without_preview' },
    }], [])).toEqual([
      assets[0],
      {
        key: 'referenced_without_preview',
        name: 'referenced_without_preview',
        applicationId: '1519072515031437462',
        syncedAt: '2026-06-25T05:00:00.000Z',
      },
    ]);
  });
});
