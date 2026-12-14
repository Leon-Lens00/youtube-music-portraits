import { describe, expect, it } from 'vitest';
// @ts-expect-error Vitest/Vite supports source imports through the raw query suffix.
import contentSource from '../src/content.ts?raw';
import { recognitionMatchMarkup } from '../src/youtube-music/recognition-ui.js';

describe('Lyrics Studio recognition UI contract', () => {
  it('exposes explicit capture and confirmation actions', () => {
    expect(contentSource).toContain('Reconocer por audio');
    expect(contentSource).toContain('faltan 30 s');
    expect(contentSource).toContain('Consultando el proveedor configurado mediante el companion');
    expect(contentSource).toContain('data-action="lyrics-recognize-audio"');
    const markup = recognitionMatchMarkup({
      provider: 'acoustid', artist: 'Artist', title: 'Title', album: 'Album',
    });
    expect(markup).toContain('Usar para buscar letras');
    expect(markup).toContain('data-action="lyrics-confirm-recognition"');
    expect(markup).toContain('data-action="lyrics-dismiss-recognition"');
  });
});
