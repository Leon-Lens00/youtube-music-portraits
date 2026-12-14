export const spotifyTitleToSearchQuery = (title: string): string =>
  title
    .replace(/\s*\|\s*Spotify\s*$/i, '')
    .replace(/\s*-\s*(song and lyrics|song|lyrics) by\s+/i, ' ')
    .trim()
    .replace(/\s+/g, ' ');

