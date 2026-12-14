import { describe, expect, it } from 'vitest';
import { createPresenceCommand } from '../src/presence/create-presence-command.js';

describe('createPresenceCommand', () => {
  const track = {
    id: 'abc123',
    title: 'Midnight City',
    artist: 'M83',
    album: 'Hurry Up, We’re Dreaming',
    genres: [],
    sourceUrl: 'https://music.youtube.com/watch?v=abc123',
  };

  it('attaches the most specific matching portrait', () => {
    expect(
      createPresenceCommand(track, [
        { scope: 'artist', key: 'M83', imageUrl: 'artist.png' },
        {
          scope: 'track',
          key: 'abc123',
          imageUrl: 'track.png',
          discordImage: { kind: 'url', value: 'https://images.example/track.png' },
        },
      ]),
    ).toEqual({
      type: 'presence.update',
      payload: {
        track,
        portrait: {
          scope: 'track',
          key: 'abc123',
          imageUrl: 'track.png',
          discordImage: { kind: 'url', value: 'https://images.example/track.png' },
        },
      },
    });
  });

  it('uses an automatic rule only when no assignment matches', () => {
    const command = createPresenceCommand(track, [], [{
      id: 'live',
      name: 'Live',
      field: 'title',
      operator: 'contains',
      value: 'midnight',
      enabled: true,
      portrait: { scope: 'fallback', key: 'rule:live', imageUrl: 'live.png' },
    }]);

    expect(command.payload.portrait?.imageUrl).toBe('live.png');
  });

  it('keeps a transient random portrait ahead of persistent and original artwork', () => {
    const runtimeTrack = {
      ...track,
      artworkUrl: 'https://images.example/original.png',
      runtime: {
        portrait: {
          imageUrl: 'https://cdn.example/random.png',
          assetKey: 'random-cover',
        },
      },
    };
    const command = createPresenceCommand(runtimeTrack, [{
      scope: 'track',
      key: track.id,
      imageUrl: 'https://images.example/manual.png',
      discordImage: { kind: 'asset', value: 'manual-cover' },
    }]);

    expect(command.payload.portrait).toMatchObject({
      imageUrl: 'https://cdn.example/random.png',
      discordImage: { kind: 'asset', value: 'random-cover' },
    });
  });
});
