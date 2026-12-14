import {
  appendHistoryEntry,
  ExtensionRequestSchema,
  moveRule,
  removePortrait,
  removeRule,
  resolvePortraitWithRules,
  upsertPortrait,
  upsertRule,
  type NativeStatus,
  type PresenceCommand,
} from '@music-portraits/contracts';
import { storageHealth } from './health/storage-health.js';
import { hydrateDiscordAssetsFromApi } from './discord-portal/asset-api.js';
import {
  pruneUnusableDiscordAssets,
  repairPortraitAssignments,
  repairPortraitRules,
} from './discord-portal/asset-repair.js';
import { mergeDiscordAssets } from './discord-portal/assets.js';
import { NativePresenceBridge } from './native-bridge.js';
import { createPresenceCommand } from './presence/create-presence-command.js';
import { isYouTubeMusicUrl, PresenceTabLifecycle } from './presence/tab-lifecycle.js';
import { parseYouTubeWatchChapters } from './youtube-music/chapters.js';
import {
  loadState,
  exportBackup,
  getStorageBytesInUse,
  importBackup,
  saveAssignments,
  saveCurrentTrack,
  saveDiscordAssets,
  saveHistory,
  saveRules,
} from './storage.js';
import { resolveSpotifyLink } from './spotify/resolve-spotify-link.js';
import {
  lyricsPreview,
  scoreLyricsResult,
  type LyricsResult,
} from './youtube-music/lyrics.js';
import {
  searchLyricsOvh,
  searchLyricsProviders,
} from './youtube-music/lyrics-lookup.js';

const nativeBridge = new NativePresenceBridge();
const tabLifecycle = new PresenceTabLifecycle();
const tabPresenceCommands = new Map<number, PresenceCommand>();
const tabUpdateGenerations = new Map<number, number>();

const WATCHDOG_ALARM_NAME = 'presence-watchdog';
const ASSET_HYDRATION_CACHE_MS = 5 * 60 * 1000;
let assetHydrationCacheKey = '';
let assetHydrationCacheAt = 0;
let assetHydrationCache:
  | Awaited<ReturnType<typeof hydrateDiscordAssetsFromApi>>
  | undefined;

const publishCurrentTrack = async (): Promise<void> => {
  const state = await loadState();
  if (state.currentTrack) {
    nativeBridge.publish(
      createPresenceCommand(state.currentTrack, state.assignments, state.rules),
    );
  }
};

const hydrateAssetsWithCache = async (
  assets: Awaited<ReturnType<typeof loadState>>['discordAssets'],
): Promise<Awaited<ReturnType<typeof hydrateDiscordAssetsFromApi>>> => {
  const cacheKey = JSON.stringify(assets.map((asset) => [
    asset.key,
    asset.assetId,
    asset.applicationId,
    asset.imageUrl,
    asset.syncedAt,
  ]));
  const now = Date.now();
  if (
    assetHydrationCache
    && assetHydrationCacheKey === cacheKey
    && now - assetHydrationCacheAt < ASSET_HYDRATION_CACHE_MS
  ) {
    return assetHydrationCache;
  }

  assetHydrationCache = await hydrateDiscordAssetsFromApi(assets);
  assetHydrationCacheKey = cacheKey;
  assetHydrationCacheAt = now;
  return assetHydrationCache;
};

const loadRepairedState = async (): Promise<Awaited<ReturnType<typeof loadState>>> => {
  const state = await loadState();
  const hydratedDiscordAssets = await hydrateAssetsWithCache(state.discordAssets);
  const assignments = repairPortraitAssignments(state.assignments, hydratedDiscordAssets);
  const rules = repairPortraitRules(state.rules, hydratedDiscordAssets);
  const discordAssets = pruneUnusableDiscordAssets(
    hydratedDiscordAssets,
    assignments,
    rules,
  );

  if (JSON.stringify(discordAssets) !== JSON.stringify(state.discordAssets)) {
    await saveDiscordAssets(discordAssets);
    assetHydrationCache = discordAssets;
  }
  if (JSON.stringify(assignments) !== JSON.stringify(state.assignments)) {
    await saveAssignments(assignments);
  }
  if (JSON.stringify(rules) !== JSON.stringify(state.rules)) {
    await saveRules(rules);
  }

  return {
    ...state,
    discordAssets,
    assignments,
    rules,
  };
};

interface LrclibResult {
  id: number;
  trackName: string;
  artistName: string;
  albumName?: string;
  duration?: number;
  plainLyrics?: string;
  syncedLyrics?: string;
}

interface GeniusHit {
  result?: {
    id?: number;
    title?: string;
    full_title?: string;
    url?: string;
    song_art_image_thumbnail_url?: string;
    primary_artist?: {
      name?: string;
    };
  };
}

interface GeniusSearchResponse {
  response?: {
    sections?: Array<{
      type?: string;
      hits?: GeniusHit[];
    }>;
  };
}

const searchLrclibLyrics = async (
  track: Parameters<typeof scoreLyricsResult>[0],
): Promise<LyricsResult[]> => {
  const params = new URLSearchParams({
    track_name: track.title,
    artist_name: track.artist,
  });
  if (track.album) params.set('album_name', track.album);
  if (track.durationMs) params.set('duration', String(Math.round(track.durationMs / 1000)));

  const response = await fetch(`https://lrclib.net/api/search?${params.toString()}`, {
    credentials: 'omit',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new Error(`LRCLIB respondio ${response.status}`);
  const results = await response.json() as LrclibResult[];
  return results
    .map((result): LyricsResult => {
      const kind = result.syncedLyrics ? 'synced' as const : 'plain' as const;
      const candidate = {
        id: `lrclib:${result.id}`,
        provider: 'lrclib' as const,
        providerName: 'LRCLIB',
        title: result.trackName,
        artist: result.artistName,
        album: result.albumName,
        kind,
        score: 0,
        preview: lyricsPreview(result.plainLyrics, result.syncedLyrics),
        plainLyrics: result.plainLyrics,
        syncedLyrics: result.syncedLyrics,
      };
      return {
        ...candidate,
        score: scoreLyricsResult(track, {
          ...candidate,
          durationMs: result.duration ? result.duration * 1000 : undefined,
        }),
      };
    })
    .filter((result) => result.preview.length > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 8);
};

const cleanGeniusQueryPart = (value: string): string =>
  value
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/\((?:official|audio|video|lyrics?|lyric video|visualizer|remaster(?:ed)?|sped up|slowed|nightcore)[^)]*\)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const searchGeniusLyrics = async (
  track: Parameters<typeof scoreLyricsResult>[0],
): Promise<LyricsResult[]> => {
  const query = `${cleanGeniusQueryPart(track.title)} ${cleanGeniusQueryPart(track.artist)}`.trim();
  if (!query) return [];
  const params = new URLSearchParams({ q: query });
  const response = await fetch(`https://genius.com/api/search/multi?${params.toString()}`, {
    credentials: 'omit',
    headers: {
      Accept: 'application/json',
    },
  });
  if (!response.ok) throw new Error(`Genius respondio ${response.status}`);
  const payload = await response.json() as GeniusSearchResponse;
  const hits = payload.response?.sections
    ?.filter((section) => section.type === 'song')
    .flatMap((section) => section.hits ?? []) ?? [];

  return hits
    .map((hit): LyricsResult | undefined => {
      const song = hit.result;
      const id = song?.id;
      const title = song?.title;
      const artist = song?.primary_artist?.name;
      const url = song?.url;
      if (!id || !title || !artist || !url) return undefined;
      const candidate = {
        id: `genius:${id}`,
        provider: 'genius' as const,
        providerName: 'Genius',
        title,
        artist,
        sourceUrl: url,
        kind: 'plain' as const,
        score: 0,
        preview: `Resultado Genius: ${song.full_title ?? `${title} - ${artist}`}`,
      };
      return {
        ...candidate,
        score: scoreLyricsResult(track, candidate),
      };
    })
    .filter((result): result is LyricsResult => Boolean(result))
    .sort((left, right) => right.score - left.score)
    .slice(0, 5);
};

const decodeHtmlEntities = (value: string): string =>
  value
    .replace(/&#(\d+);/g, (_match, code: string) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_match, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');

const htmlFragmentToPlainText = (fragment: string): string =>
  decodeHtmlEntities(
    fragment
      .replace(/<br\s*\/?>\s*(?:\n\s*)?/gi, '\n')
      .replace(/<\/?(?:p|div|section|blockquote|li|h\d)[^>]*>/gi, '\n')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\r/g, '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim(),
  )
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const readEscapedGeniusJsonString = (value: string, start: number): string | undefined => {
  let text = '';
  for (let index = start; index < value.length; index += 1) {
    if (value.startsWith('\\"', index)) return text;
    text += value[index];
  }
  return undefined;
};

const decodeGeniusStateString = (value: string): string =>
  value
    .replace(/\\\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\\//g, '/')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');

const extractGeniusLyricsFromPreloadedState = (html: string): string => {
  const stateMatch = html.match(/window\.__PRELOADED_STATE__\s*=\s*JSON\.parse\('([\s\S]*?)'\);/);
  const rawState = stateMatch?.[1];
  if (!rawState) return '';
  const lyricsDataIndex = rawState.indexOf('\\"lyricsData\\"');
  if (lyricsDataIndex < 0) return '';
  const marker = '\\"html\\":\\"';
  const htmlIndex = rawState.indexOf(marker, lyricsDataIndex);
  if (htmlIndex < 0) return '';
  const escapedLyricsHtml = readEscapedGeniusJsonString(rawState, htmlIndex + marker.length);
  if (!escapedLyricsHtml) return '';
  return htmlFragmentToPlainText(decodeGeniusStateString(escapedLyricsHtml));
};

const extractGeniusLyricsFromHtml = (html: string): string => {
  const preloadedLyrics = extractGeniusLyricsFromPreloadedState(html);
  if (preloadedLyrics.length > 40) return preloadedLyrics;

  const containers = [...html.matchAll(/<div[^>]*data-lyrics-container=["']true["'][^>]*>([\s\S]*?)<\/div>/gi)]
    .map((match) => htmlFragmentToPlainText(match[1] ?? ''))
    .filter((text) => (
      text.length > 20
      && !/^\d+\s+Contributor/i.test(text)
      && !/Lyrics$/i.test(text)
      && !/You might also like/i.test(text)
    ));
  const source = containers.length > 0
    ? containers.join('\n\n')
    : html.match(/<div[^>]*class=["'][^"']*lyrics[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] ?? '';
  return containers.length > 0 ? source.trim() : htmlFragmentToPlainText(source);
};

const importGeniusLyrics = async (
  track: Parameters<typeof scoreLyricsResult>[0],
  url: string,
): Promise<LyricsResult> => {
  if (!url.startsWith('https://genius.com/')) {
    throw new Error('URL de Genius no permitida.');
  }
  const response = await fetch(url, {
    credentials: 'omit',
    headers: {
      Accept: 'text/html',
    },
  });
  if (!response.ok) throw new Error(`Genius respondio ${response.status}`);
  const html = await response.text();
  const plainLyrics = extractGeniusLyricsFromHtml(html);
  if (plainLyrics.length < 40) {
    throw new Error('No se pudo extraer la letra desde Genius. Usa abrir/copiar manual.');
  }
  const title = html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i)?.[1]
    ?? track.title;
  return {
    id: `genius-import:${crypto.randomUUID()}`,
    provider: 'genius',
    providerName: 'Genius',
    title: decodeHtmlEntities(title).replace(/\s+lyrics\s*$/i, '').trim() || track.title,
    artist: track.artist,
    sourceUrl: url,
    kind: 'plain',
    score: 1,
    preview: lyricsPreview(plainLyrics),
    plainLyrics,
  };
};

const clearPresence = (): NativeStatus =>
  nativeBridge.publish({ type: 'presence.clear' });

const applyLifecycleAction = (
  action: ReturnType<PresenceTabLifecycle['markStopped']>,
): void => {
  if (action.type === 'clear') {
    clearPresence();
    return;
  }
  if (action.type === 'fallback') {
    const command = tabPresenceCommands.get(action.tabId);
    if (command) nativeBridge.publish(command);
    else clearPresence();
  }
};

const handleMessage = async (message: unknown, sender?: chrome.runtime.MessageSender) => {
  const parsed = ExtensionRequestSchema.safeParse(message);
  if (!parsed.success) return { ok: false, error: 'Mensaje inválido' };

  switch (parsed.data.type) {
    case 'state.get': {
      const state = await loadRepairedState();
      return {
        ok: true,
        ...state,
        nativeStatus: nativeBridge.status,
        diagnostic: nativeBridge.diagnostic,
        environment: {
          extensionId: chrome.runtime.id,
          version: chrome.runtime.getManifest().version,
        },
        storage: storageHealth(await getStorageBytesInUse()),
      };
    }
    case 'options.open':
      await chrome.runtime.openOptionsPage();
      return { ok: true };
    case 'presence.clear': {
      const tabId = sender?.tab?.id;
      if (tabId === undefined) {
        tabPresenceCommands.clear();
        tabLifecycle.markCleared();
        return { ok: true, nativeStatus: clearPresence() };
      }
      tabPresenceCommands.delete(tabId);
      applyLifecycleAction(tabLifecycle.markStopped(tabId));
      return { ok: true, nativeStatus: nativeBridge.status };
    }
    case 'presence.heartbeat': {
      const tabId = sender?.tab?.id;
      tabLifecycle.markHeartbeat(tabId);
      if (tabId !== undefined) {
        const state = await loadState();
        const command = createPresenceCommand(
          parsed.data.payload,
          state.assignments,
          state.rules,
        );
        tabPresenceCommands.set(tabId, command);
        if (tabLifecycle.shouldPublishHeartbeat(tabId)) {
          nativeBridge.publish(command);
        }
      }
      return { ok: true, nativeStatus: nativeBridge.status };
    }
    case 'diagnostics.run':
      return { ok: true, diagnostic: await nativeBridge.runDiagnostic() };
    case 'recognition.audio':
      return nativeBridge.recognize(parsed.data.payload);
    case 'history.clear':
      await saveHistory([]);
      return { ok: true, history: [] };
    case 'backup.export':
      return { ok: true, backup: await exportBackup() };
    case 'backup.import':
      await importBackup(parsed.data.payload);
      await publishCurrentTrack();
      return { ok: true, ...(await loadState()) };
    case 'spotify.import': {
      const result = await resolveSpotifyLink(parsed.data.payload.url);
      const searchUrl = `https://music.youtube.com/search?q=${encodeURIComponent(result.query)}`;
      await chrome.tabs.create({ url: searchUrl });
      return { ok: true, ...result, searchUrl };
    }
    case 'track.update': {
      const tabId = sender?.tab?.id;
      const generation = (tabId === undefined ? 0 : (tabUpdateGenerations.get(tabId) ?? 0)) + 1;
      if (tabId !== undefined) tabUpdateGenerations.set(tabId, generation);
      tabLifecycle.markPublished(tabId);
      const state = await loadState();
      if (tabId !== undefined && tabUpdateGenerations.get(tabId) !== generation) {
        return { ok: true, stale: true, nativeStatus: nativeBridge.status };
      }
      await saveCurrentTrack(parsed.data.payload);
      const resolution = resolvePortraitWithRules(
        parsed.data.payload,
        state.assignments,
        state.rules,
      );
      const command = createPresenceCommand(
        parsed.data.payload,
        state.assignments,
        state.rules,
      );
      if (tabId !== undefined) {
        tabPresenceCommands.set(tabId, command);
      }
      const history = appendHistoryEntry(state.history, {
        id: crypto.randomUUID(),
        playedAt: new Date().toISOString(),
        track: parsed.data.payload,
        portraitSource: resolution?.source,
        portraitImageUrl: resolution?.portrait.imageUrl,
      });
      await saveHistory(history);
      if (tabId !== undefined && tabUpdateGenerations.get(tabId) !== generation) {
        return { ok: true, stale: true, nativeStatus: nativeBridge.status };
      }
      const nativeStatus = nativeBridge.publish(command);
      return {
        ok: true,
        portrait: command.payload.portrait,
        portraitSource: resolution?.source,
        nativeStatus,
      };
    }
    case 'chapters.fetch': {
      const response = await fetch(
        `https://www.youtube.com/watch?v=${encodeURIComponent(parsed.data.payload.videoId)}`,
        { credentials: 'omit' },
      );
      if (!response.ok) {
        return { ok: false, error: `YouTube respondio ${response.status}` };
      }
      const html = await response.text();
      return {
        ok: true,
        chapters: parseYouTubeWatchChapters(html, parsed.data.payload.durationMs),
      };
    }
    case 'lyrics.search': {
      const search = await searchLyricsProviders(parsed.data.payload, {
        lrclib: searchLrclibLyrics,
        lyricsOvh: searchLyricsOvh,
        genius: searchGeniusLyrics,
      });
      return {
        ok: true,
        ...search,
      };
    }
    case 'lyrics.genius.import': {
      const result = await importGeniusLyrics(
        parsed.data.payload.track,
        parsed.data.payload.url,
      );
      return { ok: true, result };
    }
    case 'portraits.save': {
      const state = await loadState();
      const assignments = upsertPortrait(state.assignments, parsed.data.payload);
      await saveAssignments(assignments);
      await publishCurrentTrack();
      return { ok: true, assignments, nativeStatus: nativeBridge.status };
    }
    case 'rules.save': {
      const state = await loadState();
      const rules = upsertRule(state.rules, parsed.data.payload);
      await saveRules(rules);
      await publishCurrentTrack();
      return { ok: true, rules, nativeStatus: nativeBridge.status };
    }
    case 'rules.move': {
      const state = await loadState();
      const rules = moveRule(
        state.rules,
        parsed.data.payload.id,
        parsed.data.payload.direction,
      );
      await saveRules(rules);
      await publishCurrentTrack();
      return { ok: true, rules };
    }
    case 'rules.delete': {
      const state = await loadState();
      const rules = removeRule(state.rules, parsed.data.payload.id);
      await saveRules(rules);
      await publishCurrentTrack();
      return { ok: true, rules, nativeStatus: nativeBridge.status };
    }
    case 'portraits.delete': {
      const state = await loadState();
      const assignments = removePortrait(
        state.assignments,
        parsed.data.payload.scope,
        parsed.data.payload.key,
      );
      await saveAssignments(assignments);
      await publishCurrentTrack();
      return { ok: true, assignments, nativeStatus: nativeBridge.status };
    }
    case 'discordAssets.sync': {
      const state = await loadState();
      const discordAssets = mergeDiscordAssets(state.discordAssets, parsed.data.payload);
      await saveDiscordAssets(discordAssets);
      return { ok: true, discordAssets };
    }
    case 'discordAssets.clear': {
      await saveDiscordAssets([]);
      assetHydrationCache = [];
      return { ok: true, discordAssets: [] };
    }
    case 'discordAssets.prune': {
      const state = await loadRepairedState();
      await saveDiscordAssets(state.discordAssets);
      return { ok: true, discordAssets: state.discordAssets };
    }
  }
};

chrome.runtime.onMessage.addListener((message: unknown, sender, sendResponse) => {
  void handleMessage(message, sender)
    .then(sendResponse)
    .catch((error: unknown) => {
      sendResponse({
        ok: false,
        error: error instanceof Error ? error.message : 'Error inesperado',
      });
    });
  return true;
});

chrome.tabs.onRemoved.addListener((tabId) => {
  tabPresenceCommands.delete(tabId);
  applyLifecycleAction(tabLifecycle.markStopped(tabId));
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (!changeInfo.url || isYouTubeMusicUrl(changeInfo.url)) return;
  tabPresenceCommands.delete(tabId);
  applyLifecycleAction(tabLifecycle.markStopped(tabId));
});

chrome.alarms.create(WATCHDOG_ALARM_NAME, { periodInMinutes: 0.5 });
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== WATCHDOG_ALARM_NAME) return;
  const action = tabLifecycle.sweepExpired();
  if (action.type === 'clear') {
    tabPresenceCommands.clear();
  }
  applyLifecycleAction(action);
});

chrome.action.onClicked.addListener(() => {
  void chrome.runtime.openOptionsPage();
});
