import { describe, expect, it, vi } from 'vitest';
import {
  emptyRandomPortraitSession,
  resolveRandomPortraitSession,
} from '../src/presence/random-portrait-session.js';

const candidates = [
  { imageUrl: 'https://cdn.example/one.png', assetKey: 'one' },
  { imageUrl: 'https://cdn.example/two.png', assetKey: 'two' },
];

describe('random portrait session', () => {
  it('keeps one temporary portrait stable across repeated updates of the same track', () => {
    const random = vi.fn(() => 0.75);
    const first = resolveRandomPortraitSession({
      trackId: 'track-1',
      enabled: true,
      overrideAssigned: false,
      candidates,
      previous: emptyRandomPortraitSession(),
      random,
    });
    const heartbeat = resolveRandomPortraitSession({
      trackId: 'track-1',
      enabled: true,
      overrideAssigned: false,
      candidates,
      previous: first,
      random,
    });

    expect(heartbeat).toBe(first);
    expect(heartbeat.portrait?.discordImage).toEqual({ kind: 'asset', value: 'two' });
    expect(random).toHaveBeenCalledTimes(1);
  });

  it('selects a fresh temporary portrait when the track changes', () => {
    const random = vi.fn()
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0.75);
    const first = resolveRandomPortraitSession({
      trackId: 'track-1',
      enabled: true,
      overrideAssigned: false,
      candidates,
      previous: emptyRandomPortraitSession(),
      random,
    });
    const next = resolveRandomPortraitSession({
      trackId: 'track-2',
      enabled: true,
      overrideAssigned: false,
      candidates,
      previous: first,
      random,
    });

    expect(first.portrait?.discordImage).toEqual({ kind: 'asset', value: 'one' });
    expect(next.portrait?.discordImage).toEqual({ kind: 'asset', value: 'two' });
    expect(next.portrait?.key).toBe('track-2');
  });

  it('respects manual assignments unless override mode is enabled', () => {
    const assignedPortrait = {
      scope: 'track' as const,
      key: 'track-1',
      imageUrl: 'manual.png',
    };
    const blocked = resolveRandomPortraitSession({
      trackId: 'track-1',
      enabled: true,
      overrideAssigned: false,
      assignedPortrait,
      candidates,
      previous: emptyRandomPortraitSession(),
    });
    const overridden = resolveRandomPortraitSession({
      trackId: 'track-1',
      enabled: true,
      overrideAssigned: true,
      assignedPortrait,
      candidates,
      previous: blocked,
      random: () => 0,
    });

    expect(blocked.portrait).toBeUndefined();
    expect(overridden.portrait?.discordImage).toEqual({ kind: 'asset', value: 'one' });
  });
});
