import type { PortraitAssignment, TrackSnapshot } from '@music-portraits/contracts';

const FALLBACK_COLOR = '#ff335f';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const hashString = (value: string): number => {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const hslToHex = (hue: number, saturation: number, lightness: number): string => {
  const chroma = (1 - Math.abs((2 * lightness) - 1)) * saturation;
  const segment = hue / 60;
  const second = chroma * (1 - Math.abs((segment % 2) - 1));
  const match = lightness - (chroma / 2);

  const [r, g, b] = segment < 1
    ? [chroma, second, 0]
    : segment < 2
      ? [second, chroma, 0]
      : segment < 3
        ? [0, chroma, second]
        : segment < 4
          ? [0, second, chroma]
          : segment < 5
            ? [second, 0, chroma]
            : [chroma, 0, second];

  return `#${[r, g, b].map((channel) => {
    const value = Math.round((channel + match) * 255);
    return clamp(value, 0, 255).toString(16).padStart(2, '0');
  }).join('')}`;
};

export const colorFromSeed = (seed: string | undefined): string => {
  if (!seed) return FALLBACK_COLOR;
  const hash = hashString(seed);
  const hue = hash % 360;
  const saturation = 0.72 + (((hash >>> 8) % 16) / 100);
  const lightness = 0.48 + (((hash >>> 16) % 10) / 100);
  return hslToHex(hue, saturation, lightness);
};

export const resolvePortraitThemeColor = (
  track: TrackSnapshot | undefined,
  portrait?: PortraitAssignment,
): string => {
  if (portrait?.theme?.mode === 'manual' && portrait.theme.color) {
    return portrait.theme.color.toLocaleLowerCase();
  }

  return colorFromSeed(
    portrait?.imageUrl
      ?? track?.artworkUrl
      ?? [track?.title, track?.artist, track?.album].filter(Boolean).join('|'),
  );
};
