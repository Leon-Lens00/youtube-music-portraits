import {
  HistoryEntrySchema,
  type AppBackup,
  DiscordAssetSchema,
  PortraitAssignmentSchema,
  PortraitRuleSchema,
  TrackSnapshotSchema,
  type DiscordAsset,
  type HistoryEntry,
  type PortraitAssignment,
  type PortraitRule,
  type TrackSnapshot,
} from '@music-portraits/contracts';

const ASSIGNMENTS_KEY = 'portraitAssignments';
const CURRENT_TRACK_KEY = 'currentTrack';
const RULES_KEY = 'portraitRules';
const HISTORY_KEY = 'playHistory';
const DISCORD_ASSETS_KEY = 'discordAssets';

export const loadState = async (): Promise<{
  assignments: PortraitAssignment[];
  rules: PortraitRule[];
  history: HistoryEntry[];
  discordAssets: DiscordAsset[];
  currentTrack?: TrackSnapshot;
}> => {
  const stored = await chrome.storage.local.get([
    ASSIGNMENTS_KEY,
    CURRENT_TRACK_KEY,
    RULES_KEY,
    HISTORY_KEY,
    DISCORD_ASSETS_KEY,
  ]);
  const assignments = PortraitAssignmentSchema.array().safeParse(stored[ASSIGNMENTS_KEY]);
  const rules = PortraitRuleSchema.array().safeParse(stored[RULES_KEY]);
  const history = HistoryEntrySchema.array().safeParse(stored[HISTORY_KEY]);
  const discordAssets = DiscordAssetSchema.array().safeParse(stored[DISCORD_ASSETS_KEY]);
  const currentTrack = TrackSnapshotSchema.safeParse(stored[CURRENT_TRACK_KEY]);

  return {
    assignments: assignments.success ? assignments.data : [],
    rules: rules.success ? rules.data : [],
    history: history.success ? history.data : [],
    discordAssets: discordAssets.success ? discordAssets.data : [],
    currentTrack: currentTrack.success ? currentTrack.data : undefined,
  };
};

export const saveAssignments = (assignments: PortraitAssignment[]): Promise<void> =>
  chrome.storage.local.set({ [ASSIGNMENTS_KEY]: assignments });

export const saveCurrentTrack = (currentTrack: TrackSnapshot): Promise<void> =>
  chrome.storage.local.set({ [CURRENT_TRACK_KEY]: currentTrack });

export const saveRules = (rules: PortraitRule[]): Promise<void> =>
  chrome.storage.local.set({ [RULES_KEY]: rules });

export const saveHistory = (history: HistoryEntry[]): Promise<void> =>
  chrome.storage.local.set({ [HISTORY_KEY]: history });

export const saveDiscordAssets = (discordAssets: DiscordAsset[]): Promise<void> =>
  chrome.storage.local.set({ [DISCORD_ASSETS_KEY]: discordAssets });

export const exportBackup = async (): Promise<AppBackup> => {
  const state = await loadState();
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    assignments: state.assignments,
    rules: state.rules,
    history: state.history,
    discordAssets: state.discordAssets,
  };
};

export const importBackup = (backup: AppBackup): Promise<void> =>
  chrome.storage.local.set({
    [ASSIGNMENTS_KEY]: backup.assignments,
    [RULES_KEY]: backup.rules,
    [HISTORY_KEY]: backup.history.slice(0, 200),
    [DISCORD_ASSETS_KEY]: backup.discordAssets,
  });

export const getStorageBytesInUse = (): Promise<number> =>
  chrome.storage.local.getBytesInUse();
