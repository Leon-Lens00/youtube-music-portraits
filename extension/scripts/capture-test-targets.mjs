import { access, mkdir, mkdtemp, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const root = resolve(import.meta.dirname, '..');
const extensionPath = resolve(root, 'dist');
const targetsPath = resolve(root, 'preview/test-targets.json');
const screenshotDir = resolve(root, 'preview/screenshots/targets');
const reportPath = resolve(screenshotDir, 'target-capture-report.json');

await access(extensionPath).catch(() => {
  throw new Error('No existe extension/dist. Ejecutá primero: npm run build --workspace extension');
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

const targetsJson = (await readFile(targetsPath, 'utf8')).replace(/^\uFEFF/, '');
const { targets } = JSON.parse(targetsJson);
const report = [];

const normalize = (value = '') => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const clickShadow = async (page, selector) => {
  await page.evaluate((shadowSelector) => {
    const rootNode = document.querySelector('#youtube-music-portraits-root')?.shadowRoot;
    rootNode?.querySelector(shadowSelector)?.click();
  }, selector);
};

const waitForExtension = async (page) => {
  await page.waitForFunction(
    () => Boolean(document.querySelector('#youtube-music-portraits-root')?.shadowRoot),
    null,
    { timeout: 30000 },
  );
};

const detectedTrack = async (page) => page.evaluate(() => {
  const rootNode = document.querySelector('#youtube-music-portraits-root')?.shadowRoot;
  const shadowText = (selector) => rootNode?.querySelector(selector)?.textContent?.trim() ?? '';
  const docText = (selector) => document.querySelector(selector)?.textContent?.trim() ?? '';

  return {
    overlayTitle: shadowText('.now-title') || shadowText('.player-now-title') || shadowText('.portrait-card__title'),
    overlayArtist: shadowText('.now-artist') || shadowText('.player-now-artist') || shadowText('.portrait-card__artist'),
    pageTitle: docText('ytmusic-player-bar .title') || docText('.ytmusic-player-bar .title') || document.title,
    pageArtist: docText('ytmusic-player-bar .byline') || docText('.ytmusic-player-bar .byline'),
    browserTitle: document.title,
  };
});

const targetMatches = (target, track) => {
  const overlayHaystack = normalize([track.overlayTitle, track.overlayArtist].filter(Boolean).join(' '));
  const titleNeedles = (target.expectedTitleIncludes ?? [target.label]).map(normalize).filter(Boolean);
  const artistNeedles = (target.expectedArtistIncludes ?? []).map(normalize).filter(Boolean);
  const titleOk = titleNeedles.length === 0 || titleNeedles.some((needle) => overlayHaystack.includes(needle));
  const artistOk = artistNeedles.length === 0 || artistNeedles.some((needle) => overlayHaystack.includes(needle));
  return titleOk && artistOk;
};

const clearPreviousTargetCaptures = async (targetId) => {
  const files = await readdir(screenshotDir).catch(() => []);
  await Promise.all(files
    .filter((file) => file.startsWith(`${targetId}-`) && file.endsWith('.png'))
    .map((file) => unlink(resolve(screenshotDir, file)).catch(() => undefined)));
};

const waitForTargetTrack = async (page, target) => {
  const started = Date.now();
  const timeoutMs = target.waitForMatchMs ?? 120000;
  let lastTrack = await detectedTrack(page);

  while (Date.now() - started < timeoutMs) {
    lastTrack = await detectedTrack(page);
    if (targetMatches(target, lastTrack)) {
      return { matched: true, elapsedMs: Date.now() - started, track: lastTrack };
    }
    await page.waitForTimeout(2000);
  }

  return { matched: false, elapsedMs: Date.now() - started, track: lastTrack };
};

for (const target of targets) {
  await clearPreviousTargetCaptures(target.id);
  const userDataDir = process.env.YMP_QA_PROFILE_DIR
    ? resolve(process.env.YMP_QA_PROFILE_DIR)
    : await mkdtemp(join(tmpdir(), `ymp-${target.id}-`));
  const context = await chromium.launchPersistentContext(userDataDir, {
    executablePath,
    headless: false,
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--autoplay-policy=no-user-gesture-required',
    ],
  });

  try {
    const page = context.pages()[0] ?? await context.newPage();
    await page.goto(target.youtubeMusicUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await waitForExtension(page);
    await clickShadow(page, '[data-action="toggle-panel"]');
    await page.waitForTimeout(1200);

    const match = await waitForTargetTrack(page, target);
    report.push({ id: target.id, label: target.label, ...match });

    if (!match.matched) {
      await page.screenshot({
        path: resolve(screenshotDir, `${target.id}-mismatch.png`),
        fullPage: false,
      });
      console.warn(`Target no coincidió: ${target.label}`, match.track);
      continue;
    }

    await page.screenshot({
      path: resolve(screenshotDir, `${target.id}-player.png`),
      fullPage: false,
    });

    const views = target.id.includes('liquicity')
      ? ['chapters', 'queue', 'reverb']
      : ['portraits', 'lyrics', 'rich'];

    for (const view of views) {
      await clickShadow(page, `[data-action="set-studio-view"][data-view="${view}"]`);
      await page.waitForTimeout(1200);
      await page.screenshot({
        path: resolve(screenshotDir, `${target.id}-${view}.png`),
        fullPage: false,
      });
    }

    console.log(`Capturas válidas generadas para ${target.label}`);
  } finally {
    await context.close();
  }
}

await writeFile(reportPath, JSON.stringify({ generatedAt: new Date().toISOString(), report }, null, 2), 'utf8');
console.log(`Reporte de targets: ${reportPath}`);
console.log(`Capturas de targets en: ${screenshotDir}`);

