import { z } from 'zod';

export const RECOGNITION_CLIP_MIN_DURATION_MS = 5_000;
export const RECOGNITION_CLIP_MAX_DURATION_MS = 35_000;
// 640 KiB becomes roughly 854 KiB as base64, leaving JSON framing headroom under 1 MiB.
export const RECOGNITION_CLIP_MAX_BYTES = 640 * 1024;
export const RECOGNITION_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
] as const;

const Base64Schema = z.string()
  .min(4)
  .max(Math.ceil(RECOGNITION_CLIP_MAX_BYTES / 3) * 4)
  .regex(/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/);

const decodedBase64Length = (value: string): number => {
  const padding = value.endsWith('==') ? 2 : value.endsWith('=') ? 1 : 0;
  return (value.length / 4) * 3 - padding;
};

export const AudioRecognitionClipSchema = z.object({
  mimeType: z.enum(RECOGNITION_MIME_TYPES),
  durationMs: z.number().int()
    .min(RECOGNITION_CLIP_MIN_DURATION_MS)
    .max(RECOGNITION_CLIP_MAX_DURATION_MS),
  byteLength: z.number().int().positive().max(RECOGNITION_CLIP_MAX_BYTES),
  dataBase64: Base64Schema,
}).superRefine((clip, context) => {
  if (decodedBase64Length(clip.dataBase64) !== clip.byteLength) {
    context.addIssue({
      code: 'custom',
      path: ['byteLength'],
      message: 'byteLength no coincide con el audio base64',
    });
  }
});

export type AudioRecognitionClip = z.infer<typeof AudioRecognitionClipSchema>;

const ProviderMetadataSchema = z.record(z.string(), z.unknown());

export const RecognitionMatchSchema = z.object({
  provider: z.enum(['acoustid', 'audd']),
  artist: z.string().trim().min(1).max(500),
  title: z.string().trim().min(1).max(500),
  album: z.string().trim().min(1).max(500).optional(),
  timecode: z.string().trim().min(1).max(32).optional(),
  appleMusic: ProviderMetadataSchema.optional(),
  spotify: ProviderMetadataSchema.optional(),
  musicbrainz: ProviderMetadataSchema.optional(),
  acoustid: ProviderMetadataSchema.optional(),
});

export type RecognitionMatch = z.infer<typeof RecognitionMatchSchema>;

export const RecognitionRequestSchema = z.object({
  type: z.literal('recognition.request'),
  requestId: z.string().trim().min(1).max(128),
  payload: AudioRecognitionClipSchema,
});

export type RecognitionRequest = z.infer<typeof RecognitionRequestSchema>;

export const RecognitionErrorCodeSchema = z.enum([
  'companion_unavailable',
  'provider_unavailable',
  'provider_not_configured',
  'provider_error',
  'invalid_request',
  'timeout',
]);

export const RecognitionResponseSchema = z.discriminatedUnion('status', [
  z.object({
    type: z.literal('recognition.response'),
    requestId: z.string().trim().min(1).max(128),
    status: z.literal('match'),
    match: RecognitionMatchSchema,
  }),
  z.object({
    type: z.literal('recognition.response'),
    requestId: z.string().trim().min(1).max(128),
    status: z.literal('no_match'),
  }),
  z.object({
    type: z.literal('recognition.response'),
    requestId: z.string().trim().min(1).max(128),
    status: z.literal('error'),
    code: RecognitionErrorCodeSchema,
    message: z.string().trim().min(1).max(1_000),
  }),
]);

export type RecognitionResponse = z.infer<typeof RecognitionResponseSchema>;
