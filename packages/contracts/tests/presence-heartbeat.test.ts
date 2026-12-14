import { describe, expect, it } from 'vitest';
import { ExtensionRequestSchema } from '../src/schemas.js';

describe('presence heartbeat request', () => {
  it('accepts a YouTube Music playback heartbeat with the current track', () => {
    expect(ExtensionRequestSchema.parse({
      type: 'presence.heartbeat',
      payload: {
        id: 'track-1',
        title: 'Song',
        artist: 'Artist',
        sourceUrl: 'https://music.youtube.com/watch?v=abc123',
        genres: [],
      },
    })).toEqual({
      type: 'presence.heartbeat',
      payload: {
        id: 'track-1',
        title: 'Song',
        artist: 'Artist',
        sourceUrl: 'https://music.youtube.com/watch?v=abc123',
        genres: [],
      },
    });
  });

  it('accepts transient presence context without persisting it as portrait metadata', () => {
    const result = ExtensionRequestSchema.parse({
      type: 'presence.heartbeat',
      payload: {
        id: 'track-1',
        title: 'Song',
        artist: 'Artist',
        sourceUrl: 'https://music.youtube.com/watch?v=abc123',
        genres: [],
        runtime: {
          linkEnabled: false,
          title: '5AM',
          chapterTitle: 'Intro',
          pitchPercent: 12,
          reverbEnabled: true,
          portrait: {
            imageUrl: 'https://cdn.discordapp.com/app-assets/1/2.png',
            assetKey: 'random-cover',
          },
        },
      },
    });

    expect(result.type).toBe('presence.heartbeat');
    if (result.type !== 'presence.heartbeat') throw new Error('Unexpected request type');
    expect(result.payload.runtime?.chapterTitle).toBe('Intro');
    expect(result.payload.runtime?.portrait?.assetKey).toBe('random-cover');
  });
});
