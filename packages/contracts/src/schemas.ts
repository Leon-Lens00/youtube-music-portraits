import { z } from 'zod';
import {
  AudioRecognitionClipSchema,
  RecognitionRequestSchema,
} from './recognition.js';

export const RuntimePresenceSchema = z.object({
  linkEnabled: z.boolean().optional(),
  title: z.string().trim().min(1).optional(),
  chapterTitle: z.string().trim().min(1).optional(),
  pitchPercent: z.number().finite().min(-95).max(100).optional(),
  reverbEnabled: z.boolean().optional(),
  ambient: z.string().trim().min(1).optional(),
  portrait: z.object({
    imageUrl: z.string().min(1),
    assetKey: z.string().trim().min(1).optional(),
  }).optional(),
});

export type RuntimePresence = z.infer<typeof RuntimePresenceSchema>;

export const TrackSnapshotSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  artist: z.string().min(1),
  album: z.string().min(1).optional(),
  artworkUrl: z.url().optional(),
  genres: z.array(z.string().min(1)).default([]),
  sourceUrl: z.url(),
  durationMs: z.number().int().nonnegative().optional(),
  positionMs: z.number().int().nonnegative().optional(),
  runtime: RuntimePresenceSchema.optional(),
});

export type TrackSnapshot = z.infer<typeof TrackSnapshotSchema>;

export const DiscordImageSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('asset'),
    value: z.string().trim().min(1),
  }),
  z.object({
    kind: z.literal('url'),
    value: z.url().refine((value) => value.startsWith('https://'), {
      message: 'Discord image URLs must use HTTPS',
    }),
  }),
]);

export const RichPresenceMetadataSchema = z.object({
  title: z.string().trim().min(1).optional(),
  artist: z.string().trim().min(1).optional(),
  status: z.string().trim().min(1).optional(),
  showTitle: z.boolean().optional(),
  showArtist: z.boolean().optional(),
  showAlbum: z.boolean().optional(),
  showTime: z.boolean().optional(),
  showStatus: z.boolean().optional(),
});

export const PortraitThemeSchema = z.object({
  mode: z.enum(['auto', 'manual']).default('auto'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export const PortraitAssignmentSchema = z.object({
  scope: z.enum(['track', 'album', 'artist', 'genre', 'fallback']),
  key: z.string().min(1),
  imageUrl: z.string().min(1),
  discordImage: DiscordImageSchema.optional(),
  richPresence: RichPresenceMetadataSchema.optional(),
  theme: PortraitThemeSchema.optional(),
});

export type PortraitAssignment = z.infer<typeof PortraitAssignmentSchema>;

export const PortraitRuleSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  field: z.enum(['title', 'artist', 'album', 'genre', 'any']),
  operator: z.enum(['contains', 'equals', 'startsWith']),
  value: z.string().trim().min(1),
  enabled: z.boolean().default(true),
  portrait: PortraitAssignmentSchema,
});

export type PortraitRule = z.infer<typeof PortraitRuleSchema>;

export const DiscordAssetSchema = z.object({
  key: z.string().trim().min(1),
  name: z.string().trim().min(1).optional(),
  imageUrl: z.url().optional(),
  assetId: z.string().trim().min(1).optional(),
  applicationId: z.string().trim().min(1).optional(),
  syncedAt: z.iso.datetime(),
});

export type DiscordAsset = z.infer<typeof DiscordAssetSchema>;

export const HistoryEntrySchema = z.object({
  id: z.string().min(1),
  playedAt: z.iso.datetime(),
  track: TrackSnapshotSchema,
  portraitSource: z.enum(['assignment', 'rule', 'fallback']).optional(),
  portraitImageUrl: z.string().min(1).optional(),
});

export type HistoryEntry = z.infer<typeof HistoryEntrySchema>;

export const AppBackupSchema = z.object({
  version: z.literal(1),
  exportedAt: z.iso.datetime(),
  assignments: PortraitAssignmentSchema.array(),
  rules: PortraitRuleSchema.array(),
  history: HistoryEntrySchema.array(),
  discordAssets: DiscordAssetSchema.array().default([]),
});

export type AppBackup = z.infer<typeof AppBackupSchema>;

export const ExtensionRequestSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('state.get') }),
  z.object({ type: z.literal('options.open') }),
  z.object({ type: z.literal('presence.clear') }),
  z.object({ type: z.literal('presence.heartbeat'), payload: TrackSnapshotSchema }),
  z.object({ type: z.literal('diagnostics.run') }),
  z.object({ type: z.literal('history.clear') }),
  z.object({ type: z.literal('backup.export') }),
  z.object({ type: z.literal('backup.import'), payload: AppBackupSchema }),
  z.object({
    type: z.literal('spotify.import'),
    payload: z.object({ url: z.url() }),
  }),
  z.object({ type: z.literal('track.update'), payload: TrackSnapshotSchema }),
  z.object({
    type: z.literal('chapters.fetch'),
    payload: z.object({
      videoId: z.string().trim().min(1),
      durationMs: z.number().int().nonnegative().optional(),
    }),
  }),
  z.object({
    type: z.literal('lyrics.search'),
    payload: TrackSnapshotSchema,
  }),
  z.object({
    type: z.literal('lyrics.genius.import'),
    payload: z.object({
      track: TrackSnapshotSchema,
      url: z.url(),
    }),
  }),
  z.object({
    type: z.literal('recognition.audio'),
    payload: AudioRecognitionClipSchema,
  }),
  z.object({ type: z.literal('portraits.save'), payload: PortraitAssignmentSchema }),
  z.object({ type: z.literal('rules.save'), payload: PortraitRuleSchema }),
  z.object({
    type: z.literal('rules.move'),
    payload: z.object({
      id: z.string().min(1),
      direction: z.enum(['up', 'down']),
    }),
  }),
  z.object({
    type: z.literal('rules.delete'),
    payload: z.object({ id: z.string().min(1) }),
  }),
  z.object({
    type: z.literal('portraits.delete'),
    payload: z.object({
      scope: PortraitAssignmentSchema.shape.scope,
      key: z.string().min(1),
    }),
  }),
  z.object({ type: z.literal('discordAssets.sync'), payload: DiscordAssetSchema.array() }),
  z.object({ type: z.literal('discordAssets.clear') }),
  z.object({ type: z.literal('discordAssets.prune') }),
]);

export type ExtensionRequest = z.infer<typeof ExtensionRequestSchema>;
export type NativeStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export const NativeDiagnosticSchema = z.object({
  status: z.enum(['disconnected', 'connecting', 'connected', 'error']),
  publisherMode: z.enum(['discord', 'preview']).optional(),
  discordReady: z.boolean().optional(),
  error: z.string().optional(),
  checkedAt: z.iso.datetime().optional(),
});

export type NativeDiagnostic = z.infer<typeof NativeDiagnosticSchema>;

export const NativeCommandSchema = z.union([
  z.object({ type: z.literal('system.ping') }),
  RecognitionRequestSchema,
  z.lazy(() => PresenceCommandSchema),
]);

export type NativeCommand = z.infer<typeof NativeCommandSchema>;

export const PresenceCommandSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('presence.update'),
    payload: z.object({
      track: TrackSnapshotSchema,
      portrait: PortraitAssignmentSchema.optional(),
    }),
  }),
  z.object({
    type: z.literal('presence.clear'),
  }),
]);

export type PresenceCommand = z.infer<typeof PresenceCommandSchema>;
