import { defaultReverbSetting, type ReverbSetting } from './youtube-music/reverb.js';

export type ThemePresetId =
  | 'azure'
  | 'azure-deep'
  | 'azure-ice'
  | 'azure-neon'
  | 'violet'
  | 'rose'
  | 'lime'
  | 'amber';

export type BackgroundMode = 'orbs' | 'aurora' | 'waves' | 'particles' | 'minimal';

export interface ThemePreset {
  id: ThemePresetId;
  label: string;
  color: string;
  secondary: string;
  family: 'azure' | 'other';
}

export interface ExperienceSettings {
  themePreset: ThemePresetId;
  backgroundMode: BackgroundMode;
  randomPortrait: {
    enabled: boolean;
    overrideAssigned: boolean;
  };
  presence: {
    linkEnabled: boolean;
    randomTitleEnabled: boolean;
    names: string[];
  };
  fixedAudio: {
    pitchEnabled: boolean;
    pitchPercent: number;
    reverbEnabled: boolean;
    reverb: ReverbSetting;
  };
  volumeUi: number;
}

export const themePresets: ThemePreset[] = [
  { id: 'azure', label: 'Azure', color: '#38bdf8', secondary: '#22d3ee', family: 'azure' },
  { id: 'azure-deep', label: 'Azure profundo', color: '#2563eb', secondary: '#06b6d4', family: 'azure' },
  { id: 'azure-ice', label: 'Azure hielo', color: '#7dd3fc', secondary: '#a5f3fc', family: 'azure' },
  { id: 'azure-neon', label: 'Azure neón', color: '#00a8ff', secondary: '#2dd4bf', family: 'azure' },
  { id: 'violet', label: 'Violeta', color: '#8b5cf6', secondary: '#d946ef', family: 'other' },
  { id: 'rose', label: 'Rosa nocturno', color: '#f43f5e', secondary: '#ec4899', family: 'other' },
  { id: 'lime', label: 'Lima', color: '#84cc16', secondary: '#22c55e', family: 'other' },
  { id: 'amber', label: 'Ámbar', color: '#f59e0b', secondary: '#fb7185', family: 'other' },
];

export const defaultPresenceNames = [
  '5AM',
  'tired of everything',
  'losing control',
  'late night',
  'lost inside my mind',
  'life on repeat',
  'until tomorrow',
  'broken soul',
  'nothing feels the same',
  'still awake',
  'empty streets',
  'no one is listening',
  'another sleepless night',
  'somewhere far away',
  'don’t wake me up',
  'fading slowly',
  'the silence is loud',
  'offline heart',
  'never said goodbye',
  'cold memories',
  'alone again',
  'too late to stay',
  'waiting for the dawn',
  'I forgot how to feel',
  'when the city sleeps',
];

export const defaultExperienceSettings = (): ExperienceSettings => ({
  themePreset: 'azure',
  backgroundMode: 'orbs',
  randomPortrait: { enabled: false, overrideAssigned: false },
  presence: {
    linkEnabled: true,
    randomTitleEnabled: false,
    names: [...defaultPresenceNames],
  },
  fixedAudio: {
    pitchEnabled: false,
    pitchPercent: 0,
    reverbEnabled: false,
    reverb: defaultReverbSetting(),
  },
  volumeUi: 100,
});

const finite = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const cleanNames = (value: unknown, fallback: string[]): string[] => {
  if (!Array.isArray(value)) return fallback;
  return [...new Set(value
    .filter((entry): entry is string => typeof entry === 'string')
    .map((entry) => entry.trim())
    .filter(Boolean))]
    .slice(0, 100);
};

export const sanitizeExperienceSettings = (value: unknown): ExperienceSettings => {
  const fallback = defaultExperienceSettings();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fallback;
  const candidate = value as Partial<ExperienceSettings>;
  const randomPortrait = candidate.randomPortrait as Partial<ExperienceSettings['randomPortrait']> | undefined;
  const presence = candidate.presence as Partial<ExperienceSettings['presence']> | undefined;
  const fixedAudio = candidate.fixedAudio as Partial<ExperienceSettings['fixedAudio']> | undefined;
  const reverb = fixedAudio?.reverb as Partial<ReverbSetting> | undefined;
  const themePreset = themePresets.some((preset) => preset.id === candidate.themePreset)
    ? candidate.themePreset as ThemePresetId
    : fallback.themePreset;
  const backgrounds: BackgroundMode[] = ['orbs', 'aurora', 'waves', 'particles', 'minimal'];

  return {
    themePreset,
    backgroundMode: backgrounds.includes(candidate.backgroundMode as BackgroundMode)
      ? candidate.backgroundMode as BackgroundMode
      : fallback.backgroundMode,
    randomPortrait: {
      enabled: randomPortrait?.enabled === true,
      overrideAssigned: randomPortrait?.overrideAssigned === true,
    },
    presence: {
      linkEnabled: presence?.linkEnabled !== false,
      randomTitleEnabled: presence?.randomTitleEnabled === true,
      names: cleanNames(presence?.names, fallback.presence.names),
    },
    fixedAudio: {
      pitchEnabled: fixedAudio?.pitchEnabled === true,
      pitchPercent: Math.max(-95, Math.min(100, finite(fixedAudio?.pitchPercent, 0))),
      reverbEnabled: fixedAudio?.reverbEnabled === true,
      reverb: {
        enabled: fixedAudio?.reverbEnabled === true,
        mix: Math.max(0, Math.min(1, finite(reverb?.mix, fallback.fixedAudio.reverb.mix))),
        decay: Math.max(0.2, Math.min(8, finite(reverb?.decay, fallback.fixedAudio.reverb.decay))),
        roomSize: Math.max(0.1, Math.min(1, finite(reverb?.roomSize, fallback.fixedAudio.reverb.roomSize))),
        lowCutHz: Math.max(20, Math.min(2_000, finite(reverb?.lowCutHz, fallback.fixedAudio.reverb.lowCutHz))),
        highCutHz: Math.max(1_000, Math.min(18_000, finite(reverb?.highCutHz, fallback.fixedAudio.reverb.highCutHz))),
        preset: reverb?.preset,
        updatedAt: typeof reverb?.updatedAt === 'string' ? reverb.updatedAt : fallback.fixedAudio.reverb.updatedAt,
      },
    },
    volumeUi: Math.max(0, Math.min(100, finite(candidate.volumeUi, fallback.volumeUi))),
  };
};

export const themePresetById = (id: ThemePresetId): ThemePreset =>
  themePresets.find((preset) => preset.id === id) ?? themePresets[0]!;

export const uiVolumeToMediaVolume = (uiValue: number): number => {
  const normalized = Math.max(0, Math.min(100, uiValue)) / 100;
  return Number((normalized * normalized).toFixed(4));
};

export const rangeProgressPercent = (value: number): string =>
  `${Math.round(Math.max(0, Math.min(100, value)))}%`;

export const audioStatusLabel = (pitchPercent: number, reverbEnabled: boolean): string => {
  const pitch = pitchPercent > 0.01 ? 'Nightcore' : pitchPercent < -0.01 ? 'Slowed' : 'ア';
  return reverbEnabled ? `${pitch} / Reverb` : pitch;
};

export const pickRandomItem = <T>(items: readonly T[], random = Math.random): T | undefined =>
  items.length > 0 ? items[Math.min(items.length - 1, Math.floor(Math.max(0, random()) * items.length))] : undefined;

export const shouldResetRandomPortrait = (
  previous: ExperienceSettings,
  next: ExperienceSettings,
): boolean => previous.randomPortrait.enabled !== next.randomPortrait.enabled
  || previous.randomPortrait.overrideAssigned !== next.randomPortrait.overrideAssigned;
