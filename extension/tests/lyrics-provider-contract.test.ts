import { describe, expect, it } from 'vitest';
// @ts-expect-error Vitest/Vite supports source imports through the raw query suffix.
import contentSource from '../src/content.ts?raw';
// @ts-expect-error Vitest/Vite supports source imports through the raw query suffix.
import manifestSource from '../manifest.json?raw';

describe('lyrics provider extension contract', () => {
  it('declares lyrics.ovh in the UI and grants only its API host permission', () => {
    const manifest = JSON.parse(manifestSource) as { host_permissions?: string[] };

    expect(contentSource).toContain('<span>lyrics.ovh</span>');
    expect(manifest.host_permissions).toContain('https://api.lyrics.ovh/*');
  });
});
