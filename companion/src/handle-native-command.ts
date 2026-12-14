import type { NativeCommand } from '@music-portraits/contracts';
import type { PresencePublisher } from './presence-publisher.js';
import {
  UnavailableRecognitionProvider,
  type RecognitionProvider,
} from './recognition-provider.js';

export const handleNativeCommand = async (
  command: NativeCommand,
  publisher: PresencePublisher,
  recognition: RecognitionProvider = new UnavailableRecognitionProvider(),
) => {
  if (command.type === 'system.ping') {
    const diagnostic = await publisher.diagnose();
    return {
      ok: true,
      type: 'system.pong' as const,
      publisherMode: publisher.mode,
      discordReady: diagnostic.ready,
      error: diagnostic.error,
    };
  }

  if (command.type === 'recognition.request') {
    return {
      type: 'recognition.response' as const,
      requestId: command.requestId,
      ...await recognition.recognize(command.payload),
    };
  }

  await publisher.publish(command);
  return { ok: true, type: command.type };
};

