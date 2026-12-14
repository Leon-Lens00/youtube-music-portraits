import type {
  DiscordAsset,
  PortraitAssignment,
  PortraitRule,
} from '@music-portraits/contracts';
import { discordApplicationAssetPreviewUrl } from './assets.js';

const isHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

const assetFingerprint = (value: string | undefined): string =>
  (value ?? '').toLocaleLowerCase().replace(/[^a-z0-9]/g, '');

export const resolveDiscordAssetReference = (
  value: string | undefined,
  assets: DiscordAsset[],
): DiscordAsset | undefined => {
  const direct = assets.find((asset) => asset.key === value || asset.name === value);
  if (direct) return direct;

  const fingerprint = assetFingerprint(value);
  if (!fingerprint) return undefined;
  return assets.find((asset) =>
    assetFingerprint(asset.key) === fingerprint
    || assetFingerprint(asset.name) === fingerprint,
  );
};

export const previewUrlForDiscordAsset = (asset: DiscordAsset): string =>
  asset.imageUrl
  ?? discordApplicationAssetPreviewUrl(asset.applicationId, asset.assetId)
  ?? '';

export const repairPortraitAssignment = (
  assignment: PortraitAssignment,
  assets: DiscordAsset[],
): PortraitAssignment => {
  if (assignment.discordImage?.kind !== 'asset') return assignment;

  const asset = resolveDiscordAssetReference(assignment.discordImage.value, assets)
    ?? resolveDiscordAssetReference(assignment.imageUrl, assets);
  if (!asset) return assignment;

  const previewUrl = previewUrlForDiscordAsset(asset);
  if (!previewUrl) return assignment;

  const shouldRepairImageUrl = !isHttpUrl(assignment.imageUrl)
    || assignment.imageUrl === assignment.discordImage.value;

  return {
    ...assignment,
    imageUrl: shouldRepairImageUrl ? previewUrl : assignment.imageUrl,
    discordImage: {
      kind: 'asset',
      value: asset.key,
    },
  };
};

export const repairPortraitAssignments = (
  assignments: PortraitAssignment[],
  assets: DiscordAsset[],
): PortraitAssignment[] =>
  assignments.map((assignment) => repairPortraitAssignment(assignment, assets));

export const repairPortraitRules = (
  rules: PortraitRule[],
  assets: DiscordAsset[],
): PortraitRule[] =>
  rules.map((rule) => ({
    ...rule,
    portrait: repairPortraitAssignment(rule.portrait, assets),
  }));

export const collectReferencedDiscordAssetValues = (
  assignments: PortraitAssignment[],
  rules: PortraitRule[],
): Set<string> => {
  const references = new Set<string>();
  const add = (assignment: PortraitAssignment): void => {
    if (assignment.discordImage?.kind === 'asset') {
      references.add(assetFingerprint(assignment.discordImage.value));
    }
    references.add(assetFingerprint(assignment.imageUrl));
  };

  assignments.forEach(add);
  rules.forEach((rule) => add(rule.portrait));
  references.delete('');
  return references;
};

export const pruneUnusableDiscordAssets = (
  assets: DiscordAsset[],
  assignments: PortraitAssignment[],
  rules: PortraitRule[],
): DiscordAsset[] => {
  const references = collectReferencedDiscordAssetValues(assignments, rules);
  return assets.filter((asset) =>
    Boolean(previewUrlForDiscordAsset(asset))
    || references.has(assetFingerprint(asset.key))
    || references.has(assetFingerprint(asset.name))
  );
};
