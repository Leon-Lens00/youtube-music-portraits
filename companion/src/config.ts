import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { z } from 'zod';
import {
  DevelopmentPresencePublisher,
  DiscordPresencePublisher,
  type PresencePublisher,
} from './presence-publisher.js';
import { AuddRecognitionProvider } from './audd-recognition-provider.js';
import { AcoustIdRecognitionProvider } from './acoustid-recognition-provider.js';
import {
  FallbackRecognitionProvider,
  UnavailableRecognitionProvider,
  type RecognitionProvider,
} from './recognition-provider.js';

const DiscordConfigSchema = z.object({
  clientId: z.string().regex(/^\d{17,20}$/, 'Discord clientId inválido'),
});

const defaultConfigPath = resolve(dirname(process.execPath), 'config.json');

const AuddRecognitionConfigSchema = z.object({
  provider: z.literal('audd'),
  apiToken: z.string().trim().min(1),
});

const AcoustIdRecognitionConfigSchema = z.object({
  provider: z.literal('acoustid'),
  clientKey: z.string().trim().min(1),
  fpcalcPath: z.string().trim().min(1),
  fallback: AuddRecognitionConfigSchema.optional(),
});

const RecognitionConfigSchema = z.discriminatedUnion('provider', [
  AcoustIdRecognitionConfigSchema,
  AuddRecognitionConfigSchema,
]);

const HostConfigSchema = DiscordConfigSchema.extend({
  recognition: RecognitionConfigSchema.optional(),
});

type HostConfig = z.infer<typeof HostConfigSchema>;
export type ResolvedRecognitionConfig = z.infer<typeof RecognitionConfigSchema>;

const environmentValue = (environment: NodeJS.ProcessEnv, name: string): string | undefined => {
  const value = environment[name]?.trim();
  return value || undefined;
};

const explicitEnvironmentFallback = (
  environment: NodeJS.ProcessEnv,
): z.infer<typeof AuddRecognitionConfigSchema> | undefined => {
  if (environmentValue(environment, 'MUSIC_PORTRAITS_RECOGNITION_FALLBACK') !== 'audd') return undefined;
  const apiToken = environmentValue(environment, 'MUSIC_PORTRAITS_AUDD_API_TOKEN');
  return apiToken ? { provider: 'audd', apiToken } : undefined;
};

export const resolveRecognitionConfig = (
  hostConfig: HostConfig | undefined,
  environment: NodeJS.ProcessEnv = process.env,
): ResolvedRecognitionConfig | undefined => {
  const clientKey = environmentValue(environment, 'MUSIC_PORTRAITS_ACOUSTID_CLIENT_KEY');
  const fpcalcPath = environmentValue(environment, 'MUSIC_PORTRAITS_FPCALC_PATH');
  const environmentFallback = explicitEnvironmentFallback(environment);
  if (clientKey && fpcalcPath) {
    return {
      provider: 'acoustid',
      clientKey,
      fpcalcPath,
      ...(environmentFallback ? { fallback: environmentFallback } : {}),
    };
  }

  if (hostConfig?.recognition?.provider === 'acoustid') {
    return {
      ...hostConfig.recognition,
      ...(environmentFallback ? { fallback: environmentFallback } : {}),
    };
  }

  const environmentAuddToken = environmentValue(environment, 'MUSIC_PORTRAITS_AUDD_API_TOKEN');
  if (environmentAuddToken) return { provider: 'audd', apiToken: environmentAuddToken };
  return hostConfig?.recognition;
};

export const buildRecognitionProvider = (
  config: ResolvedRecognitionConfig | undefined,
): RecognitionProvider => {
  if (!config) return new UnavailableRecognitionProvider();
  if (config.provider === 'audd') return new AuddRecognitionProvider(config.apiToken);

  const acoustid = new AcoustIdRecognitionProvider(config.clientKey, config.fpcalcPath);
  return config.fallback
    ? new FallbackRecognitionProvider(acoustid, new AuddRecognitionProvider(config.fallback.apiToken))
    : acoustid;
};

export const parseDiscordConfig = (contents: string): { clientId: string } =>
  DiscordConfigSchema.parse(JSON.parse(contents.replace(/^\uFEFF/, '')));

export const parseHostConfig = (contents: string): z.infer<typeof HostConfigSchema> =>
  HostConfigSchema.parse(JSON.parse(contents.replace(/^\uFEFF/, '')));

const configPath = (): string => process.env.MUSIC_PORTRAITS_CONFIG ?? defaultConfigPath;

export const createRecognitionProvider = async (): Promise<RecognitionProvider> => {
  let parsed: HostConfig | undefined;
  try {
    parsed = parseHostConfig(await readFile(configPath(), 'utf8'));
  } catch {
    parsed = undefined;
  }
  const resolved = resolveRecognitionConfig(parsed);
  return resolved
    ? buildRecognitionProvider(resolved)
    : new UnavailableRecognitionProvider(
      'Reconocimiento no configurado: agrega AcoustID con clientKey/fpcalcPath o AudD al config.json del companion.',
    );
};

export const createPresencePublisher = async (): Promise<PresencePublisher> => {
  const clientIdFromEnvironment = process.env.MUSIC_PORTRAITS_DISCORD_CLIENT_ID;
  if (clientIdFromEnvironment) {
    return new DiscordPresencePublisher(
      DiscordConfigSchema.parse({ clientId: clientIdFromEnvironment }).clientId,
    );
  }

  try {
    const parsed = parseDiscordConfig(await readFile(configPath(), 'utf8'));
    return new DiscordPresencePublisher(parsed.clientId);
  } catch (error) {
    process.stderr.write(
      `[native-host] Discord sin configurar; modo preview activo: ${String(error)}\n`,
    );
    return new DevelopmentPresencePublisher();
  }
};

