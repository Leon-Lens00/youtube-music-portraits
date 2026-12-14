import { describe, expect, it } from 'vitest';
import { portraitStyles } from '../src/styles.js';
// @ts-expect-error Vitest/Vite supports source imports through the raw query suffix.
import contentSource from '../src/content.ts?raw';

describe('ambient studio navigation', () => {
  it('accepts ambient as a studio view and exposes only its panel', () => {
    expect(contentSource).toContain("'lyrics', 'reverb', 'ambient'");
    expect(portraitStyles).toContain(
      '.portrait-shell[data-studio-view="ambient"] .studio-panel--ambient {\n    display: grid !important;',
    );
    expect(portraitStyles).toContain(
      '.portrait-shell[data-studio-view="ambient"] .studio-panel--reverb {\n    display: none !important;',
    );
    expect(portraitStyles).toContain(
      '.portrait-shell[data-studio-view="lyrics"] .studio-panel--player,\n  .portrait-shell[data-studio-view="ambient"] .studio-panel--player {',
    );
  });
});
