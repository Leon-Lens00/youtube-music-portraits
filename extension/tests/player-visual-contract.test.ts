import { describe, expect, it } from 'vitest';
import { portraitStyles } from '../src/styles.js';
// @ts-expect-error Vitest/Vite supports source imports through the raw query suffix.
import contentSource from '../src/content.ts?raw';
// @ts-expect-error Vitest/Vite supports source imports through the raw query suffix.
import previewSource from '../scripts/generate-preview.mjs?raw';
// @ts-expect-error Vitest/Vite supports source imports through the raw query suffix.
import captureSource from '../scripts/capture-preview.mjs?raw';

const expectedViews = ['player', 'queue', 'portraits', 'rich', 'chapters', 'lyrics', 'reverb', 'ambient'];

const contentRail = contentSource.match(
  /<nav class="studio-casillas studio-casillas--feature"[\s\S]*?>([\s\S]*?)<\/nav>/,
)?.[1] ?? '';

const previewRailItems = previewSource.match(
  /<nav class="studio-casillas studio-casillas--feature"[\s\S]*?\$\{\[([\s\S]*?)\]\.map\(\(\[view/,
)?.[1] ?? '';

describe('player visual contracts', () => {
  it('uses one ordered, non-empty navigation rail contract in player and secondary views', () => {
    const contentViews = [...contentRail.matchAll(/data-view="([^"]+)"/g)].map((match) => match[1]);
    const previewViews = [...previewRailItems.matchAll(/\['([^']+)'\s*,/g)].map((match) => match[1]);

    expect(contentRail.trimStart()).toMatch(/^<button[^>]+data-view="player"/);
    expect(contentViews).toEqual(expectedViews);
    expect(previewViews).toEqual(expectedViews);
    expect(portraitStyles).toContain('grid-template-columns: repeat(8, minmax(0, 1fr)) !important;');
    expect(portraitStyles).not.toMatch(
      /\.portrait-shell\[data-studio-view="player"\] \.studio-casillas(?:\s|\{|\.)/,
    );
  });

  it('composes a theme-token additive halo behind visible artwork and spectrum bars', () => {
    expect(contentSource).toContain(
      '<canvas class="spectrum-canvas" aria-label="Audio spectrum visualizer"></canvas>\n          <span class="spectrum-glow" aria-hidden="true"></span>\n          <img class="disc-image"',
    );
    expect(contentSource).toContain(
      "computed.getPropertyValue('--portrait-accent').trim() || computed.color",
    );
    expect(contentSource).not.toContain("|| '#38bdf8'");

    const glowBlock = portraitStyles.match(/\.spectrum-glow\s*\{([\s\S]*?)\}/)?.[1] ?? '';
    const glowLayerBlocks = [...portraitStyles.matchAll(
      /\.spectrum-glow::(?:before|after)\s*\{([\s\S]*?)\}/g,
    )].map((match) => match[1] ?? '').join('\n');
    expect(glowBlock).toContain('pointer-events: none');
    expect(glowBlock).toContain('z-index: 1');
    expect(glowLayerBlocks).toContain('var(--portrait-accent)');
    expect(glowLayerBlocks).toContain('var(--portrait-accent-2, var(--portrait-accent))');
    expect(glowBlock).toContain('mix-blend-mode: screen');
    expect(glowLayerBlocks).toMatch(/filter:\s*blur\([^;]*brightness\(/);
    expect(`${glowBlock}\n${glowLayerBlocks}`).not.toMatch(/#(?:22c55e|f59e0b|ff2f99|56ecff)|rgba\((?:34,197,94|245,158,11|255,47,153|86,236,255)/i);
    expect(portraitStyles).toMatch(
      /@supports\s*\(mix-blend-mode:\s*plus-lighter\)[\s\S]*?\.spectrum-glow[\s\S]*?mix-blend-mode:\s*plus-lighter/,
    );
    expect(portraitStyles).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.spectrum-glow/,
    );

    const playerDiscBlocks = [...portraitStyles.matchAll(
      /\.portrait-shell\[data-studio-view="player"\] \.disc-wrap\s*\{([\s\S]*?)\}/g,
    )].map((match) => match[1] ?? '');
    expect(playerDiscBlocks.length).toBeGreaterThan(0);
    expect(playerDiscBlocks.every((block) => !block.includes('conic-gradient'))).toBe(true);

    const hiddenSpectrumLayers = portraitStyles.match(
      /\.portrait-shell\.is-spectrum-active \.disc-vinyl,([\s\S]*?)\{\s*opacity:\s*0;/,
    )?.[1] ?? '';
    expect(hiddenSpectrumLayers).not.toContain('.disc-image');
    expect(portraitStyles).toMatch(/\.spectrum-canvas\s*\{[\s\S]*?z-index:\s*2;/);
    expect(portraitStyles).toMatch(/\.portrait-shell\[data-studio-view="player"\] \.disc-image\s*\{[\s\S]*?z-index:\s*3;/);
  });

  it('separates main annular glow geometry from compact spectrum and artwork geometry', () => {
    expect(contentSource).toContain(
      "discWrap?.classList.toggle('portrait-player-disc--compact', view !== 'player');",
    );
    expect(previewSource).toContain(
      "disc?.classList.toggle('portrait-player-disc--compact', view !== 'player');",
    );
    expect(captureSource).toContain("compact-spectrum.png");

    expect(portraitStyles).toMatch(
      /\.portrait-shell\[data-studio-view="player"\][^\{]*\.disc-wrap:not\(\.portrait-player-disc--compact\)\s*\{[\s\S]*?--spectrum-canvas-inset-main:/,
    );
    expect(portraitStyles).toMatch(
      /\.portrait-shell\[data-studio-view="player"\][^\{]*\.spectrum-glow::before[\s\S]*?\.portrait-shell\[data-studio-view="player"\][^\{]*\.spectrum-glow::after/,
    );
    expect(portraitStyles).toMatch(/mix-blend-mode:\s*screen/);
    expect(portraitStyles).toMatch(/@supports\s*\(mix-blend-mode:\s*plus-lighter\)/);

    expect(portraitStyles).toMatch(
      /\.portrait-player-disc--compact\s*\{[\s\S]*?--spectrum-canvas-inset-compact:/,
    );
    expect(portraitStyles).toMatch(
      /\.portrait-player-disc--compact \.spectrum-canvas\s*\{[\s\S]*?var\(--spectrum-canvas-inset-compact\)/,
    );
    expect(portraitStyles).toMatch(
      /\.portrait-player-disc--compact \.disc-image\s*\{[\s\S]*?var\(--spectrum-artwork-size-compact\)/,
    );
    expect(portraitStyles).toMatch(
      /\.portrait-player-disc--compact \.spectrum-glow\s*\{[\s\S]*?z-index:\s*1;/,
    );
    expect(portraitStyles).toMatch(
      /\.portrait-player-disc--compact \.disc-image\s*\{[\s\S]*?z-index:\s*3;/,
    );

    const compactArtworkSize = portraitStyles.match(
      /--spectrum-artwork-size-compact:\s*([\d.]+)%/,
    )?.[1];
    expect(compactArtworkSize).toBeDefined();
    expect(Number(compactArtworkSize)).toBeGreaterThanOrEqual(48);
    expect(Number(compactArtworkSize)).toBeLessThanOrEqual(58);

    expect(portraitStyles).not.toMatch(
      /\.portrait-shell\.is-spectrum-active \.spectrum-canvas\s*\{[^}]*(?:inset:\s*6%|width:\s*88%|height:\s*88%)/,
    );
    expect(portraitStyles).not.toMatch(
      /\.portrait-shell\[data-spectrum-mode="(?:bars|waveform|pulse|particles)"\] \.spectrum-canvas/,
    );
    expect(portraitStyles).toMatch(
      /\.portrait-shell\[data-spectrum-mode="bars"\][^,]*\.disc-wrap:not\(\.portrait-player-disc--compact\) \.spectrum-canvas/,
    );

    const haloRings = [...portraitStyles.matchAll(
      /\.spectrum-glow::(?:before|after)\s*\{([\s\S]*?)\}/g,
    )].map((match) => match[1] ?? '').filter((block) => block.includes('background:'));
    expect(haloRings).toHaveLength(2);
    expect(haloRings.every((block) => (
      /mask(?:-image)?:/.test(block)
      || /radial-gradient\([\s\S]*?transparent\s+0\s+\d+%/.test(block)
    ))).toBe(true);
    expect(haloRings.every((block) => !/background:\s*(?:var\(|#[\da-f]{3,8}|rgb|hsl)/i.test(block))).toBe(true);
  });
});
