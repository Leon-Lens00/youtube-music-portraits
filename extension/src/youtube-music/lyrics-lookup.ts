import {
  lyricsPreview,
  lyricsProviderLabels,
  mergeLyricsResults,
  normalizedLyricsBody,
  scoreLyricsResult,
  type LyricsProviderId,
  type LyricsResult,
} from './lyrics.js';

export type LyricsSearchTrack = Parameters<typeof scoreLyricsResult>[0];
export type LyricsSearchProvider = (track: LyricsSearchTrack) => Promise<LyricsResult[]>;
export type FetchLyrics = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export interface LyricsProviderDiagnostic {
  provider: Exclude<LyricsProviderId, 'manual'>;
  providerName: string;
  status: 'ok' | 'no-match' | 'error' | 'skipped';
  resultCount: number;
  message?: string;
}

export interface LyricsSearchResponse {
  results: LyricsResult[];
  diagnostics: LyricsProviderDiagnostic[];
}

interface LyricsSearchProviders {
  lrclib: LyricsSearchProvider;
  lyricsOvh: LyricsSearchProvider;
  genius: LyricsSearchProvider;
}

interface LyricsOvhResponse {
  lyrics?: unknown;
}

const providerFailureMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const runProvider = async (
  provider: LyricsProviderDiagnostic['provider'],
  track: LyricsSearchTrack,
  search: LyricsSearchProvider,
): Promise<{ results: LyricsResult[]; diagnostic: LyricsProviderDiagnostic }> => {
  try {
    const results = await search(track);
    return {
      results,
      diagnostic: {
        provider,
        providerName: lyricsProviderLabels[provider],
        status: results.length > 0 ? 'ok' : 'no-match',
        resultCount: results.length,
      },
    };
  } catch (error) {
    return {
      results: [],
      diagnostic: {
        provider,
        providerName: lyricsProviderLabels[provider],
        status: 'error',
        resultCount: 0,
        message: providerFailureMessage(error),
      },
    };
  }
};

export const searchLyricsOvh = async (
  track: LyricsSearchTrack,
  fetcher: FetchLyrics = fetch,
): Promise<LyricsResult[]> => {
  const artist = encodeURIComponent(track.artist.trim());
  const title = encodeURIComponent(track.title.trim());
  const response = await fetcher(`https://api.lyrics.ovh/v1/${artist}/${title}`, {
    credentials: 'omit',
    headers: { Accept: 'application/json' },
  });

  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`lyrics.ovh responded ${response.status}`);

  let payload: LyricsOvhResponse;
  try {
    payload = await response.json() as LyricsOvhResponse;
  } catch {
    throw new Error('lyrics.ovh returned invalid JSON');
  }

  const plainLyrics = typeof payload.lyrics === 'string' ? payload.lyrics.trim() : '';
  if (!plainLyrics) return [];

  const candidate: LyricsResult = {
    id: `lyrics-ovh:${artist}:${title}`,
    provider: 'lyrics-ovh',
    providerName: lyricsProviderLabels['lyrics-ovh'],
    title: track.title,
    artist: track.artist,
    album: track.album,
    kind: 'plain',
    score: 0,
    preview: lyricsPreview(plainLyrics),
    plainLyrics,
  };
  return [{ ...candidate, score: scoreLyricsResult(track, candidate) }];
};

export const searchLyricsProviders = async (
  track: LyricsSearchTrack,
  providers: LyricsSearchProviders,
): Promise<LyricsSearchResponse> => {
  const lrclib = await runProvider('lrclib', track, providers.lrclib);
  const lyricsOvh = await runProvider('lyrics-ovh', track, providers.lyricsOvh);
  const freeResults = mergeLyricsResults([lrclib.results, lyricsOvh.results])
    .filter((result) => normalizedLyricsBody(result).length > 0);

  if (freeResults.length > 0) {
    return {
      results: freeResults,
      diagnostics: [
        lrclib.diagnostic,
        lyricsOvh.diagnostic,
        {
          provider: 'genius',
          providerName: lyricsProviderLabels.genius,
          status: 'skipped',
          resultCount: 0,
          message: 'Free providers returned usable lyrics.',
        },
      ],
    };
  }

  const genius = await runProvider('genius', track, providers.genius);
  return {
    results: mergeLyricsResults([freeResults, genius.results]),
    diagnostics: [lrclib.diagnostic, lyricsOvh.diagnostic, genius.diagnostic],
  };
};
