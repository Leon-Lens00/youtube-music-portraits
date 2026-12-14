import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'esbuild';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist');

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

await Promise.all([
  build({
    entryPoints: [resolve(root, 'src/background.ts')],
    outfile: resolve(output, 'background.js'),
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'chrome120',
    sourcemap: true,
  }),
  build({
    entryPoints: [resolve(root, 'src/content.ts')],
    outfile: resolve(output, 'content.js'),
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'chrome120',
    sourcemap: true,
  }),
  build({
    entryPoints: [resolve(root, 'src/discord-portal.ts')],
    outfile: resolve(output, 'discord-portal.js'),
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'chrome120',
    sourcemap: true,
  }),
  build({
    entryPoints: [resolve(root, 'src/options.ts')],
    outfile: resolve(output, 'options.js'),
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'chrome120',
    sourcemap: true,
  }),
  cp(resolve(root, 'manifest.json'), resolve(output, 'manifest.json')),
  cp(resolve(root, 'options.html'), resolve(output, 'options.html')),
  cp(resolve(root, 'options.css'), resolve(output, 'options.css')),
  cp(resolve(root, 'assets/ambient'), resolve(output, 'assets/ambient'), { recursive: true }),
]);
