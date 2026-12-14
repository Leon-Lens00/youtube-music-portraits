import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'esbuild';

if (process.platform !== 'win32') {
  throw new Error('El empaquetado del native host está configurado para Windows.');
}

const root = resolve(import.meta.dirname, '..');
const workspaceRoot = resolve(root, '..');
const output = resolve(root, 'dist');
const bundle = resolve(output, 'host.cjs');
const blob = resolve(output, 'sea-prep.blob');
const executable = resolve(output, 'youtube-music-portraits-host.exe');
const seaConfig = resolve(output, 'sea-config.json');

await mkdir(output, { recursive: true });
await build({
  entryPoints: [resolve(root, 'src/index.ts')],
  outfile: bundle,
  bundle: true,
  format: 'cjs',
  platform: 'node',
  target: 'node22',
  minify: false,
});

await writeFile(
  seaConfig,
  JSON.stringify({
    main: bundle,
    output: blob,
    disableExperimentalSEAWarning: true,
    useSnapshot: false,
    useCodeCache: false,
  }, null, 2),
  'utf8',
);

execFileSync(process.execPath, ['--experimental-sea-config', seaConfig], {
  cwd: output,
  stdio: 'inherit',
});
await copyFile(process.execPath, executable);

const postject = resolve(workspaceRoot, 'node_modules/.bin/postject.cmd');
execFileSync(postject, [
  executable,
  'NODE_SEA_BLOB',
  blob,
  '--sentinel-fuse',
  'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2',
  '--overwrite',
], { stdio: 'inherit', shell: true });

process.stdout.write(`Native host creado en ${executable}\n`);
