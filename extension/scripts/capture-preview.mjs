import { access, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const root = resolve(import.meta.dirname, '..');
const previewPath = resolve(root, 'preview/index.html');
const screenshotDir = resolve(root, 'preview/screenshots');
const views = ['player', 'queue', 'portraits', 'rich', 'chapters', 'lyrics', 'reverb', 'ambient'];

await access(previewPath).catch(() => {
  throw new Error('No existe preview/index.html. Ejecutá primero: npm run preview:generate --workspace extension');
});
await mkdir(screenshotDir, { recursive: true });

const braveCandidates = [
  process.env.BRAVE_PATH,
  'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',
  'C:/Program Files (x86)/BraveSoftware/Brave-Browser/Application/brave.exe',
  `${process.env.LOCALAPPDATA ?? ''}/BraveSoftware/Brave-Browser/Application/brave.exe`,
].filter(Boolean);

let executablePath;
for (const candidate of braveCandidates) {
  try {
    await access(candidate);
    executablePath = candidate;
    break;
  } catch {
    // keep searching
  }
}

const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ['--allow-file-access-from-files'],
});

try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(previewPath).href);
  await page.waitForSelector('#preview-root');

  for (const view of views) {
    await page.evaluate((nextView) => window.setPortraitPreviewView?.(nextView), view);
    await page.waitForTimeout(250);
    await page.screenshot({
      path: resolve(screenshotDir, `${view}.png`),
      fullPage: true,
    });
  }

  await page.evaluate(() => window.setPortraitPreviewView?.('reverb'));
  await page.waitForTimeout(250);
  await page.screenshot({
    path: resolve(screenshotDir, 'compact-spectrum.png'),
    fullPage: true,
  });

  console.log(`Capturas generadas en: ${screenshotDir}`);
} finally {
  await browser.close();
}
