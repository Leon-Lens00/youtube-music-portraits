import { describe, expect, it, vi } from 'vitest';
import { DiscordPresencePublisher } from '../src/presence-publisher.js';

describe('DiscordPresencePublisher', () => {
  it('logs in and sends a modern listening activity through raw RPC', async () => {
    const client = {
      user: { id: 'discord-user' },
      login: vi.fn().mockResolvedValue(undefined),
      request: vi.fn().mockResolvedValue(undefined),
    };
    const publisher = new DiscordPresencePublisher('12345678901234567', client);

    await publisher.publish({
      type: 'presence.update',
      payload: {
        track: {
          id: 'video-id',
          title: 'Midnight City',
          artist: 'M83',
          genres: [],
          sourceUrl: 'https://music.youtube.com/watch?v=video-id',
        },
      },
    });

    expect(client.login).toHaveBeenCalledWith();
    expect(client.request).toHaveBeenCalledWith('SET_ACTIVITY', expect.objectContaining({
      pid: process.pid,
      activity: expect.objectContaining({
        name: 'YouTube Music',
        type: 2,
        details: 'Midnight City',
      }),
    }));
  });

  it('clears the activity through the same RPC session', async () => {
    const client = {
      user: { id: 'discord-user' },
      login: vi.fn().mockResolvedValue(undefined),
      request: vi.fn().mockResolvedValue(undefined),
    };
    const publisher = new DiscordPresencePublisher('12345678901234567', client);

    await publisher.publish({ type: 'presence.clear' });

    expect(client.request).toHaveBeenCalledWith('SET_ACTIVITY', { pid: process.pid });
  });

  it('reconnects and retries once when Discord drops the RPC session', async () => {
    const client = {
      user: { id: 'discord-user' },
      login: vi.fn().mockResolvedValue(undefined),
      request: vi.fn()
        .mockRejectedValueOnce(new Error('RPC connection closed'))
        .mockResolvedValueOnce(undefined),
    };
    const publisher = new DiscordPresencePublisher('12345678901234567', client);

    await publisher.publish({ type: 'presence.clear' });

    expect(client.login).toHaveBeenCalledTimes(2);
    expect(client.request).toHaveBeenCalledTimes(2);
  });

  it('times out a frozen RPC request, reconnects, and retries it', async () => {
    const client = {
      user: { id: 'discord-user' },
      login: vi.fn().mockResolvedValue(undefined),
      destroy: vi.fn().mockResolvedValue(undefined),
      request: vi.fn()
        .mockImplementationOnce(() => new Promise(() => undefined))
        .mockResolvedValueOnce(undefined),
    };
    const publisher = new DiscordPresencePublisher(
      '12345678901234567',
      client,
      10,
    );

    await publisher.publish({ type: 'presence.clear' });

    expect(client.destroy).toHaveBeenCalledTimes(1);
    expect(client.login).toHaveBeenCalledTimes(2);
    expect(client.request).toHaveBeenCalledTimes(2);
  });

  it('closes Discord IPC when the native messaging host shuts down', async () => {
    const client = {
      user: { id: 'discord-user' },
      login: vi.fn().mockResolvedValue(undefined),
      request: vi.fn().mockResolvedValue(undefined),
      destroy: vi.fn().mockResolvedValue(undefined),
    };
    const publisher = new DiscordPresencePublisher('12345678901234567', client);

    await publisher.publish({ type: 'presence.clear' });
    await publisher.destroy();

    expect(client.destroy).toHaveBeenCalledTimes(1);
  });
});
