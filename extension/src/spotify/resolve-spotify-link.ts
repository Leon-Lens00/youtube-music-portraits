import { spotifyTitleToSearchQuery } from './spotify-query.js';

interface SpotifyOEmbedResponse {
  title: string;
  thumbnail_url?: string;
}

export const resolveSpotifyLink = async (inputUrl: string) => {
  let spotifyUrl = inputUrl;
  if (new URL(inputUrl).hostname === 'spotify.link') {
    const redirect = await fetch(inputUrl, { redirect: 'follow' });
    spotifyUrl = redirect.url;
  }

  const endpoint = new URL('https://open.spotify.com/oembed');
  endpoint.searchParams.set('url', spotifyUrl);
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error('Spotify no pudo resolver ese enlace.');

  const metadata = await response.json() as SpotifyOEmbedResponse;
  return {
    spotifyUrl,
    title: metadata.title,
    thumbnailUrl: metadata.thumbnail_url,
    query: spotifyTitleToSearchQuery(metadata.title),
  };
};

