import { describe, expect, it } from 'vitest';
import {
  assetCandidateToDiscordAsset,
  discordApplicationAssetIdsFromPreviewUrl,
  discordApplicationAssetPreviewUrl,
  mergeDiscordAssets,
  readDiscordAssetsFromApi,
  readDiscordAssetsFromText,
} from '../src/discord-portal/assets.js';

describe('Discord portal asset sync', () => {
  it('normalizes visible portal rows into reusable Discord assets', () => {
    expect(assetCandidateToDiscordAsset({
      label: '  Cute Portrait.png  ',
      imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/cute.png',
      applicationId: '1519072515031437462',
      syncedAt: '2026-06-24T20:00:00.000Z',
    })).toEqual({
      key: 'cute_portrait',
      name: 'Cute Portrait.png',
      imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/cute.png',
      applicationId: '1519072515031437462',
      syncedAt: '2026-06-24T20:00:00.000Z',
    });
  });

  it('extracts application and asset ids from Discord CDN preview URLs', () => {
    expect(discordApplicationAssetIdsFromPreviewUrl(
      'https://cdn.discordapp.com/app-assets/1519072515031437462/1519509774922940568.png',
    )).toEqual({
      applicationId: '1519072515031437462',
      assetId: '1519509774922940568',
    });
  });

  it('keeps visible CDN background assets even when Discord portal has no nearby label', () => {
    expect(assetCandidateToDiscordAsset({
      label: '',
      imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/1519509774922940568.png',
      syncedAt: '2026-07-01T20:00:00.000Z',
    })).toEqual({
      key: 'asset_1519509774922940568',
      name: 'asset_1519509774922940568',
      imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/1519509774922940568.png',
      assetId: '1519509774922940568',
      applicationId: '1519072515031437462',
      syncedAt: '2026-07-01T20:00:00.000Z',
    });
  });

  it('keeps Discord asset keys exact enough for Rich Presence references', () => {
    expect(assetCandidateToDiscordAsset({
      label: '125850220_p0-cropped',
      syncedAt: '2026-06-24T20:00:00.000Z',
    })?.key).toBe('125850220_p0-cropped');

    expect(assetCandidateToDiscordAsset({
      label: 'image_2_',
      syncedAt: '2026-06-24T20:00:00.000Z',
    })?.key).toBe('image_2_');
  });

  it('keeps the newest version when the same asset appears twice', () => {
    expect(mergeDiscordAssets([
      { key: 'cute_portrait', syncedAt: '2026-06-24T19:00:00.000Z' },
    ], [
      {
        key: 'cute_portrait',
        name: 'Cute Portrait',
        imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/cute.png',
        syncedAt: '2026-06-24T20:00:00.000Z',
      },
    ])).toEqual([{
      key: 'cute_portrait',
      name: 'Cute Portrait',
      imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/cute.png',
      syncedAt: '2026-06-24T20:00:00.000Z',
    }]);
  });

  it('does not erase an existing preview when a later sync only has text rows', () => {
    expect(mergeDiscordAssets([
      {
        key: 'cute_portrait',
        name: 'Cute Portrait',
        imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/cute.png',
        syncedAt: '2026-06-24T20:00:00.000Z',
      },
    ], [
      {
        key: 'cute_portrait',
        name: 'Cute Portrait',
        syncedAt: '2026-06-24T20:01:00.000Z',
      },
    ])).toEqual([{
      key: 'cute_portrait',
      name: 'Cute Portrait',
      imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/cute.png',
      syncedAt: '2026-06-24T20:01:00.000Z',
    }]);
  });

  it('extracts asset keys from Discord portal text rows when thumbnails are not img tags', () => {
    expect(readDiscordAssetsFromText(`
      Recursos (48 de 300)
      125850220_p0-cropped
      Quitar
      135356094a_p0-cropped
      Quitar
      image_2_
      Quitar
    `, {
      applicationId: '1519072515031437462',
      syncedAt: '2026-06-24T20:00:00.000Z',
    }).map((asset) => asset.key)).toEqual([
      '125850220_p0-cropped',
      '135356094a_p0-cropped',
      'image_2_',
    ]);
  });

  it('hydrates assets from Discord public application asset metadata', () => {
    expect(readDiscordAssetsFromApi([{
      id: '1519479974413860905',
      type: 1,
      name: '125850220_p0-cropped',
    }], {
      applicationId: '1519072515031437462',
      syncedAt: '2026-06-24T20:00:00.000Z',
    })).toEqual([{
      key: '125850220_p0-cropped',
      name: '125850220_p0-cropped',
      assetId: '1519479974413860905',
      imageUrl: 'https://cdn.discordapp.com/app-assets/1519072515031437462/1519479974413860905.png',
      applicationId: '1519072515031437462',
      syncedAt: '2026-06-24T20:00:00.000Z',
    }]);
  });

  it('builds a Discord CDN preview URL from app and asset ids', () => {
    expect(discordApplicationAssetPreviewUrl(
      '1519072515031437462',
      '1519479974413860905',
    )).toBe('https://cdn.discordapp.com/app-assets/1519072515031437462/1519479974413860905.png');
  });
});
