import { describe, expect, it, vi } from 'vitest';
import { handleNativeCommand } from '../src/handle-native-command.js';

describe('handleNativeCommand', () => {
  it('answers diagnostics without publishing presence', async () => {
    const publisher = {
      mode: 'discord' as const,
      publish: vi.fn(),
      diagnose: vi.fn().mockResolvedValue({ ready: true }),
      destroy: vi.fn().mockResolvedValue(undefined),
    };

    await expect(handleNativeCommand({ type: 'system.ping' }, publisher)).resolves.toEqual({
      ok: true,
      type: 'system.pong',
      publisherMode: 'discord',
      discordReady: true,
    });
    expect(publisher.publish).not.toHaveBeenCalled();
  });

  it('publishes presence commands', async () => {
    const publisher = {
      mode: 'preview' as const,
      publish: vi.fn().mockResolvedValue(undefined),
      diagnose: vi.fn().mockResolvedValue({ ready: true }),
      destroy: vi.fn().mockResolvedValue(undefined),
    };
    const command = { type: 'presence.clear' as const };

    await expect(handleNativeCommand(command, publisher)).resolves.toEqual({
      ok: true,
      type: 'presence.clear',
    });
    expect(publisher.publish).toHaveBeenCalledWith(command);
  });

  it('returns the correlated recognition result from the configured provider', async () => {
    const publisher = {
      mode: 'preview' as const,
      publish: vi.fn(),
      diagnose: vi.fn(),
      destroy: vi.fn(),
    };
    const recognition = {
      recognize: vi.fn().mockResolvedValue({
        status: 'match',
        match: { provider: 'audd', artist: 'Artist', title: 'Title' },
      }),
    };
    const command = {
      type: 'recognition.request' as const,
      requestId: 'request-1',
      payload: {
        mimeType: 'audio/webm;codecs=opus' as const,
        durationMs: 12_000,
        byteLength: 3,
        dataBase64: 'YWJj',
      },
    };

    await expect(handleNativeCommand(command, publisher, recognition)).resolves.toMatchObject({
      type: 'recognition.response', requestId: 'request-1', status: 'match',
    });
    expect(publisher.publish).not.toHaveBeenCalled();
  });
});
