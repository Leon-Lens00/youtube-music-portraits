import { NativeCommandSchema } from '@music-portraits/contracts';
import { createPresencePublisher, createRecognitionProvider } from './config.js';
import { encodeNativeMessage } from './native-message-codec.js';
import { handleNativeCommand } from './handle-native-command.js';
import { shouldSerializeNativeCommand } from './native-dispatch-policy.js';

const main = async (): Promise<void> => {
  const [publisher, recognition] = await Promise.all([
    createPresencePublisher(),
    createRecognitionProvider(),
  ]);
  let pending = Buffer.alloc(0);

  const writeResponse = (response: unknown): void => {
    process.stdout.write(encodeNativeMessage(response));
  };

  let processing = Promise.resolve();

  const dispatchCommand = async (command: ReturnType<typeof NativeCommandSchema.parse>): Promise<void> => {
    try {
      writeResponse(await handleNativeCommand(command, publisher, recognition));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      process.stderr.write(`[native-host] ${message}\n`);
      writeResponse({ ok: false, error: message });
    }
  };

  const processFrames = (): void => {
    while (pending.length >= 4) {
      const payloadLength = pending.readUInt32LE(0);
      const frameLength = payloadLength + 4;
      if (pending.length < frameLength) return;

      const payload = pending.subarray(4, frameLength).toString('utf8');
      pending = pending.subarray(frameLength);

      try {
        const command = NativeCommandSchema.parse(JSON.parse(payload));
        if (shouldSerializeNativeCommand(command)) {
          processing = processing.then(() => dispatchCommand(command));
        } else {
          void dispatchCommand(command);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        process.stderr.write(`[native-host] ${message}\n`);
        writeResponse({ ok: false, error: message });
      }
    }
  };

  process.stdin.on('data', (chunk: Buffer) => {
    pending = Buffer.concat([pending, chunk]);
    processFrames();
  });
  process.stdin.once('end', () => {
    void processing
      .catch(() => undefined)
      .then(() => publisher.destroy())
      .catch((error: unknown) => {
        process.stderr.write(`[native-host] shutdown failed: ${String(error)}\n`);
      });
  });
  process.stdin.resume();
};

void main();
