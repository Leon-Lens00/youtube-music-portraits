import type { PresenceCommand } from '@music-portraits/contracts';
import { ActivityType } from 'discord-api-types/v10';

type UpdateCommand = Extract<PresenceCommand, { type: 'presence.update' }>;

export interface DiscordActivity {
  name: string;
  type: ActivityType;
  details: string;
  detailsUrl?: string;
  state: string;
  largeImageText: string;
  startTimestamp?: Date;
  endTimestamp?: Date;
  largeImageKey?: string;
  largeImageUrl?: string;
  buttons: Array<{ label: string; url: string }>;
}

export interface DiscordActivityPayload {
  name: string;
  type: ActivityType;
  created_at: number;
  instance: boolean;
  details: string;
  details_url?: string;
  state: string;
  timestamps?: { start?: number; end?: number };
  assets?: {
    large_image?: string;
    large_url?: string;
    large_text?: string;
  };
  buttons: Array<{ label: string; url: string }>;
}

export const toDiscordActivity = (
  command: UpdateCommand,
  now = new Date(),
): DiscordActivity => {
  const { track, portrait } = command.payload;
  const runtime = track.runtime;
  const rich = portrait?.richPresence;
  const showTitle = rich?.showTitle ?? true;
  const showArtist = rich?.showArtist ?? true;
  const showAlbum = rich?.showAlbum ?? false;
  const showStatus = rich?.showStatus ?? true;
  const showTime = rich?.showTime ?? true;
  const displayTitle = showTitle
    ? (runtime?.chapterTitle ?? runtime?.title ?? rich?.title ?? track.title)
    : 'YouTube Music';
  const displayArtist = showArtist ? (rich?.artist ?? track.artist) : '';
  const pitchState = (runtime?.pitchPercent ?? 0) > 0.01
    ? 'Nightcore'
    : (runtime?.pitchPercent ?? 0) < -0.01
      ? 'Slowed'
      : 'ア';
  const audioState = runtime
    ? [pitchState, runtime.reverbEnabled ? 'Reverb' : undefined, runtime.ambient]
      .filter((part): part is string => Boolean(part))
      .join(' / ')
    : undefined;
  const stateParts = (runtime
    ? [displayArtist, showStatus ? audioState : undefined]
    : [showStatus ? rich?.status : undefined, displayArtist, showAlbum ? track.album : undefined])
    .filter((part): part is string => Boolean(part));
  const activity: DiscordActivity = {
    name: 'YouTube Music',
    type: ActivityType.Listening,
    details: displayTitle,
    detailsUrl: runtime?.linkEnabled === false ? undefined : track.sourceUrl,
    state: stateParts.join(' · ') || 'Escuchando música',
    largeImageText: rich
      ? (showAlbum ? (track.album ?? displayTitle) : displayTitle)
      : (track.album ?? displayTitle),
    buttons: runtime?.linkEnabled === false
      ? []
      : [{ label: 'Escuchar en YouTube Music', url: track.sourceUrl }],
  };

  if (showTime && track.positionMs !== undefined) {
    const startTimestamp = new Date(now.getTime() - track.positionMs);
    activity.startTimestamp = startTimestamp;

    if (track.durationMs !== undefined) {
      activity.endTimestamp = new Date(startTimestamp.getTime() + track.durationMs);
    }
  }

  if (portrait?.discordImage?.kind === 'url') {
    activity.largeImageUrl = portrait.discordImage.value;
  }

  if (portrait?.discordImage?.kind === 'asset') {
    activity.largeImageKey = portrait.discordImage.value;
  }

  if (!activity.largeImageKey && !activity.largeImageUrl && track.artworkUrl) {
    activity.largeImageUrl = track.artworkUrl;
  }

  return activity;
};

export const toDiscordActivityPayload = (
  activity: DiscordActivity,
  now = new Date(),
): DiscordActivityPayload => {
  const timestamps = activity.startTimestamp || activity.endTimestamp
    ? {
        start: activity.startTimestamp?.getTime(),
        end: activity.endTimestamp?.getTime(),
      }
    : undefined;
  const assets = activity.largeImageKey || activity.largeImageUrl || activity.largeImageText
      ? {
        large_image: activity.largeImageKey ?? activity.largeImageUrl,
        large_url: activity.largeImageUrl,
        large_text: activity.largeImageText,
      }
    : undefined;

  const payload: DiscordActivityPayload = {
    name: activity.name,
    type: activity.type,
    created_at: now.getTime(),
    instance: false,
    details: activity.details,
    state: activity.state,
    buttons: activity.buttons,
  };

  if (activity.detailsUrl) payload.details_url = activity.detailsUrl;

  if (timestamps) payload.timestamps = timestamps;
  if (assets) payload.assets = assets;

  return payload;
};
