import { ActivityType } from 'discord-api-types/v10';
import { describe, expect, it } from 'vitest';
import {
  toDiscordActivity,
  toDiscordActivityPayload,
} from '../src/discord-activity.js';

describe('toDiscordActivity', () => {
  const track = {
    id: 'abc123',
    title: 'Midnight City',
    artist: 'M83',
    album: 'Hurry Up, We’re Dreaming',
    genres: [],
    sourceUrl: 'https://music.youtube.com/watch?v=abc123',
    durationMs: 244_000,
    positionMs: 10_000,
  };

  it('publishes a listening activity with an external portrait URL', () => {
    const now = new Date('2026-06-14T20:00:00.000Z');

    expect(
      toDiscordActivity(
        {
          type: 'presence.update',
          payload: {
            track,
            portrait: {
              scope: 'track',
              key: 'abc123',
              imageUrl: 'data:image/png;base64,local',
              discordImage: {
                kind: 'url',
                value: 'https://images.example/portrait.png',
              },
            },
          },
        },
        now,
      ),
    ).toMatchObject({
      type: ActivityType.Listening,
      details: 'Midnight City',
      state: 'M83',
      largeImageUrl: 'https://images.example/portrait.png',
      largeImageText: 'Hurry Up, We’re Dreaming',
      startTimestamp: new Date('2026-06-14T19:59:50.000Z'),
      endTimestamp: new Date('2026-06-14T20:03:54.000Z'),
    });
  });

  it('uses an uploaded Discord asset key when configured', () => {
    const activity = toDiscordActivity({
      type: 'presence.update',
      payload: {
        track,
        portrait: {
          scope: 'artist',
          key: 'M83',
          imageUrl: 'artist.png',
          discordImage: { kind: 'asset', value: 'm83-portrait' },
        },
      },
    });

    expect(activity.largeImageKey).toBe('m83-portrait');
    expect(activity.largeImageUrl).toBeUndefined();
  });

  it('uses the original YouTube Music artwork when no Discord portrait is assigned', () => {
    const activity = toDiscordActivity({
      type: 'presence.update',
      payload: {
        track: {
          ...track,
          artworkUrl: 'https://lh3.googleusercontent.com/original-cover=w544-h544',
        },
      },
    });

    expect(activity.largeImageUrl).toBe(
      'https://lh3.googleusercontent.com/original-cover=w544-h544',
    );
  });

  it('prefers a custom Discord portrait over original artwork', () => {
    const activity = toDiscordActivity({
      type: 'presence.update',
      payload: {
        track: {
          ...track,
          artworkUrl: 'https://lh3.googleusercontent.com/original-cover=w544-h544',
        },
        portrait: {
          scope: 'track',
          key: 'abc123',
          imageUrl: 'local.png',
          discordImage: {
            kind: 'url',
            value: 'https://images.example/custom-portrait.png',
          },
        },
      },
    });

    expect(activity.largeImageUrl).toBe('https://images.example/custom-portrait.png');
  });

  it('uses custom rich presence metadata and visibility toggles from the portrait', () => {
    const activity = toDiscordActivity({
      type: 'presence.update',
      payload: {
        track,
        portrait: {
          scope: 'track',
          key: 'abc123',
          imageUrl: 'local.png',
          richPresence: {
            title: 'Night Drive Edit',
            artist: 'Leon Mix',
            status: 'Portrait personalizado',
            showTitle: true,
            showArtist: true,
            showAlbum: false,
            showTime: false,
            showStatus: true,
          },
        },
      },
    });

    expect(activity.details).toBe('Night Drive Edit');
    expect(activity.state).toBe('Portrait personalizado · Leon Mix');
    expect(activity.largeImageText).toBe('Night Drive Edit');
    expect(activity.startTimestamp).toBeUndefined();
    expect(activity.endTimestamp).toBeUndefined();
  });

  it('keeps Discord payload timestamps hidden when rich presence disables time', () => {
    const activity = toDiscordActivity({
      type: 'presence.update',
      payload: {
        track,
        portrait: {
          scope: 'track',
          key: 'abc123',
          imageUrl: 'local.png',
          richPresence: {
            showTime: false,
          },
        },
      },
    });

    expect(toDiscordActivityPayload(activity)).not.toHaveProperty('timestamps');
  });

  it('uses runtime chapter/title and audio state while allowing links to be disabled', () => {
    const activity = toDiscordActivity({
      type: 'presence.update',
      payload: {
        track: {
          ...track,
          runtime: {
            title: 'Liquid DnB Classics',
            chapterTitle: 'Maduk - Ghost Assassin',
            linkEnabled: false,
            pitchPercent: -10,
            reverbEnabled: true,
          },
        },
      },
    });

    expect(activity.details).toBe('Maduk - Ghost Assassin');
    expect(activity.state).toBe('M83 · Slowed / Reverb');
    expect(activity.detailsUrl).toBeUndefined();
    expect(activity.buttons).toEqual([]);
    expect(toDiscordActivityPayload(activity)).not.toHaveProperty('details_url');
  });

  it('joins pitch, reverb, and ambient audio state with slashes', () => {
    const activity = toDiscordActivity({
      type: 'presence.update',
      payload: {
        track: {
          ...track,
          runtime: {
            pitchPercent: 0,
            reverbEnabled: true,
            ambient: 'Rain',
          },
        },
      },
    });

    expect(activity.state).toBe('M83 · ア / Reverb / Rain');
  });

  it('maps modern listening and external image fields to the raw RPC payload', () => {
    const now = new Date('2026-06-14T20:00:00.000Z');
    const activity = toDiscordActivity({
      type: 'presence.update',
      payload: {
        track,
        portrait: {
          scope: 'track',
          key: 'abc123',
          imageUrl: 'local.png',
          discordImage: {
            kind: 'url',
            value: 'https://images.example/portrait.png',
          },
        },
      },
    }, now);

    expect(toDiscordActivityPayload(activity, now)).toMatchObject({
      name: 'YouTube Music',
      type: ActivityType.Listening,
      created_at: now.getTime(),
      details: 'Midnight City',
      details_url: 'https://music.youtube.com/watch?v=abc123',
      state: 'M83',
      timestamps: {
        start: new Date('2026-06-14T19:59:50.000Z').getTime(),
        end: new Date('2026-06-14T20:03:54.000Z').getTime(),
      },
      assets: {
        large_image: 'https://images.example/portrait.png',
        large_url: 'https://images.example/portrait.png',
        large_text: track.album,
      },
      buttons: [{
        label: 'Escuchar en YouTube Music',
        url: 'https://music.youtube.com/watch?v=abc123',
      }],
    });
  });
});
