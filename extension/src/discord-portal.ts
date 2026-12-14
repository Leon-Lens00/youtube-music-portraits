import {
  calculateCropRect,
  clampCropOffset,
  clampZoom,
  type CropOffset,
} from './discord-portal/crop-geometry.js';
import {
  mergeDiscordAssets,
  readDiscordAssetsFromApi,
  readVisibleDiscordAssets,
  type DiscordApplicationAssetApiItem,
} from './discord-portal/assets.js';
import { shouldEnableDiscordPortalCropper } from './discord-portal/route.js';
import { discordPortalCropperStyles } from './discord-portal/styles.js';

const PREPARED_MARKER = 'ympPreparedPortrait';
const PREVIEW_SIZE = 640;
const OUTPUT_SIZE = 1024;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

interface EditorSession {
  input: HTMLInputElement;
  originalFile: File;
  bitmap: ImageBitmap;
  host: HTMLElement;
  zoom: number;
  offset: CropOffset;
  cleanup?: () => void;
}

let activeSession: EditorSession | undefined;

const isImageInput = (input: HTMLInputElement): boolean => {
  if (input.type !== 'file') return false;
  const file = input.files?.[0];
  if (!file?.type.startsWith('image/')) return false;
  const accept = input.accept.toLowerCase();
  return !accept || accept.includes('image') || accept.includes('.png') || accept.includes('.jpg');
};

const replaceInputFile = (input: HTMLInputElement, file: File): void => {
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
  input.dataset[PREPARED_MARKER] = 'true';
  input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
};

const closeSession = (): void => {
  if (!activeSession) return;
  activeSession.cleanup?.();
  activeSession.bitmap.close();
  activeSession.host.remove();
  activeSession = undefined;
};

const canvasToBlob = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('No se pudo generar la imagen recortada.'));
    }, 'image/png');
  });

const drawCrop = (
  session: EditorSession,
  canvas: HTMLCanvasElement,
  destinationSize: number,
): void => {
  const context = canvas.getContext('2d');
  if (!context) return;
  const rect = calculateCropRect({
    sourceWidth: session.bitmap.width,
    sourceHeight: session.bitmap.height,
    viewportSize: PREVIEW_SIZE,
    zoom: session.zoom,
    offsetX: session.offset.x,
    offsetY: session.offset.y,
  });
  canvas.width = destinationSize;
  canvas.height = destinationSize;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.clearRect(0, 0, destinationSize, destinationSize);
  context.drawImage(
    session.bitmap,
    rect.sx,
    rect.sy,
    rect.size,
    rect.size,
    0,
    0,
    destinationSize,
    destinationSize,
  );
};

const renderSession = (session: EditorSession): void => {
  const shadow = session.host.shadowRoot;
  const stage = shadow?.querySelector<HTMLCanvasElement>('.stage');
  const preview = shadow?.querySelector<HTMLCanvasElement>('.preview');
  const zoomOutput = shadow?.querySelector<HTMLOutputElement>('.zoom-output');
  if (!stage || !preview) return;
  drawCrop(session, stage, PREVIEW_SIZE);
  drawCrop(session, preview, 224);
  if (zoomOutput) zoomOutput.value = `${Math.round(session.zoom * 100)}%`;
};

const openEditor = async (input: HTMLInputElement, originalFile: File): Promise<void> => {
  closeSession();
  const bitmap = await createImageBitmap(originalFile);
  const host = document.createElement('div');
  host.id = 'youtube-music-portraits-discord-cropper';
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = discordPortalCropperStyles;
  const backdrop = document.createElement('div');
  backdrop.className = 'backdrop';
  backdrop.innerHTML = `
    <section class="dialog" role="dialog" aria-modal="true" aria-labelledby="ymp-crop-title">
      <header class="header">
        <div class="header-copy">
          <span class="eyebrow">YouTube Music Portraits</span>
          <div class="title-row">
            <h2 id="ymp-crop-title">Encuadrar recurso</h2>
            <span class="status-pill">Procesamiento local</span>
          </div>
          <p class="subtitle">Definí el encuadre que Discord usará para este recurso de Rich Presence.</p>
        </div>
        <button class="close" type="button">Cerrar</button>
      </header>
      <div class="body">
        <section class="workspace" aria-label="Ãrea de recorte">
          <div class="workspace-meta">
            <span class="source-name"></span>
            <span class="source-size"></span>
          </div>
          <div class="stage-shell">
            <canvas class="stage" width="${PREVIEW_SIZE}" height="${PREVIEW_SIZE}"></canvas>
            <div class="crop-guides" aria-hidden="true"></div>
          </div>
          <div class="stage-hint">
            <span>Arrastrá la imagen para cambiar el encuadre.</span>
            <span>Formato cuadrado</span>
          </div>
        </section>
        <aside class="inspector" aria-label="Controles y vista previa">
          <section class="panel">
            <span class="panel-title">Vista previa en Discord</span>
            <div class="discord-preview">
              <canvas class="preview" width="224" height="224"></canvas>
              <div class="preview-copy">
                <span class="preview-kicker">YOUTUBE MUSIC</span>
                <strong class="preview-title">Portrait listo</strong>
                <span class="preview-detail">Recurso de Rich Presence</span>
              </div>
            </div>
          </section>
          <section class="panel">
            <label class="control-row" for="ymp-zoom">
              <span>Zoom</span>
              <output class="zoom-output" for="ymp-zoom">100%</output>
            </label>
            <div class="range-row">
              <input id="ymp-zoom" class="zoom" type="range" min="${MIN_ZOOM}" max="${MAX_ZOOM}" value="1" step="0.01">
              <div class="quick-actions">
                <button class="compact-action zoom-out" type="button">Reducir</button>
                <button class="compact-action zoom-in" type="button">Ampliar</button>
              </div>
              <button class="reset" type="button">Restablecer encuadre</button>
            </div>
          </section>
          <p class="privacy-note">La imagen se procesa en tu equipo. Solo se entrega a Discord cuando aplicás el recorte.</p>
        </aside>
      </div>
      <footer class="footer">
        <span class="footer-copy">Salida: PNG · 1024 × 1024 · lista para Rich Presence</span>
        <div class="footer-actions">
          <button class="action ghost cancel" type="button">Cancelar</button>
          <button class="action secondary original" type="button">Usar original</button>
          <button class="action primary apply" type="button">Aplicar recorte</button>
        </div>
      </footer>
    </section>
  `;
  shadow.append(style, backdrop);
  document.documentElement.append(host);

  const session: EditorSession = {
    input,
    originalFile,
    bitmap,
    host,
    zoom: 1,
    offset: { x: 0, y: 0 },
  };
  activeSession = session;
  const sourceName = shadow.querySelector<HTMLElement>('.source-name');
  const sourceSize = shadow.querySelector<HTMLElement>('.source-size');
  if (sourceName) sourceName.textContent = originalFile.name;
  if (sourceSize) sourceSize.textContent = `${bitmap.width} × ${bitmap.height} px`;
  renderSession(session);

  const shell = shadow.querySelector<HTMLElement>('.stage-shell');
  const zoomInput = shadow.querySelector<HTMLInputElement>('.zoom');
  let pointerId: number | undefined;
  let pointerStart = { x: 0, y: 0 };
  let offsetStart = { x: 0, y: 0 };

  const setZoom = (value: number): void => {
    session.zoom = clampZoom(value, MIN_ZOOM, MAX_ZOOM);
    if (zoomInput) zoomInput.value = String(session.zoom);
    session.offset = clampCropOffset({
      sourceWidth: bitmap.width,
      sourceHeight: bitmap.height,
      viewportSize: PREVIEW_SIZE,
      zoom: session.zoom,
      offsetX: session.offset.x,
      offsetY: session.offset.y,
    });
    renderSession(session);
  };

  zoomInput?.addEventListener('input', () => {
    setZoom(Number(zoomInput.value));
  });
  shadow.querySelector('.zoom-out')?.addEventListener('click', () => setZoom(session.zoom - 0.1));
  shadow.querySelector('.zoom-in')?.addEventListener('click', () => setZoom(session.zoom + 0.1));
  shadow.querySelector('.reset')?.addEventListener('click', () => {
    session.offset = { x: 0, y: 0 };
    setZoom(1);
  });

  shell?.addEventListener('pointerdown', (event) => {
    pointerId = event.pointerId;
    pointerStart = { x: event.clientX, y: event.clientY };
    offsetStart = { ...session.offset };
    shell.dataset.dragging = 'true';
    shell.setPointerCapture(event.pointerId);
  });

  shell?.addEventListener('pointermove', (event) => {
    if (pointerId !== event.pointerId) return;
    const ratio = PREVIEW_SIZE / shell.getBoundingClientRect().width;
    session.offset = clampCropOffset({
      sourceWidth: bitmap.width,
      sourceHeight: bitmap.height,
      viewportSize: PREVIEW_SIZE,
      zoom: session.zoom,
      offsetX: offsetStart.x + (event.clientX - pointerStart.x) * ratio,
      offsetY: offsetStart.y + (event.clientY - pointerStart.y) * ratio,
    });
    renderSession(session);
  });

  const finishPointer = (event: PointerEvent): void => {
    if (pointerId !== event.pointerId) return;
    pointerId = undefined;
    shell?.removeAttribute('data-dragging');
  };
  shell?.addEventListener('pointerup', finishPointer);
  shell?.addEventListener('pointercancel', finishPointer);

  shadow.querySelector('.close')?.addEventListener('click', closeSession);
  shadow.querySelector('.cancel')?.addEventListener('click', closeSession);
  shadow.querySelector('.original')?.addEventListener('click', () => {
    replaceInputFile(input, originalFile);
    closeSession();
  });
  shadow.querySelector('.apply')?.addEventListener('click', async () => {
    const output = document.createElement('canvas');
    drawCrop(session, output, OUTPUT_SIZE);
    const blob = await canvasToBlob(output);
    const stem = originalFile.name.replace(/\.[^.]+$/, '') || 'portrait';
    replaceInputFile(input, new File([blob], `${stem}-cropped.png`, {
      type: 'image/png',
      lastModified: Date.now(),
    }));
    closeSession();
  });

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || activeSession !== session) return;
    closeSession();
  };
  session.cleanup = () => document.removeEventListener('keydown', onKeyDown, true);
  document.addEventListener('keydown', onKeyDown, true);
  shadow.querySelector<HTMLButtonElement>('.close')?.focus();
};

document.addEventListener('change', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  if (input.dataset[PREPARED_MARKER] === 'true') {
    delete input.dataset[PREPARED_MARKER];
    return;
  }
  if (!shouldEnableDiscordPortalCropper(location.href) || !isImageInput(input)) return;

  const file = input.files?.[0];
  if (!file) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  void openEditor(input, file).catch((error: unknown) => {
    console.error('[YouTube Music Portraits] No se pudo abrir el recortador.', error);
    replaceInputFile(input, file);
  });
}, true);

const applicationIdFromUrl = (url: string): string | undefined => {
  try {
    return new URL(url).pathname.match(/^\/developers\/applications\/([^/]+)/)?.[1];
  } catch {
    return undefined;
  }
};

let syncTimer: number | undefined;
const syncVisibleAssets = (): void => {
  if (!shouldEnableDiscordPortalCropper(location.href)) return;
  window.clearTimeout(syncTimer);
  syncTimer = window.setTimeout(async () => {
    const applicationId = applicationIdFromUrl(location.href);
    const syncedAt = new Date().toISOString();
    const assets = readVisibleDiscordAssets(document, {
      applicationId,
      syncedAt,
    });
    if (applicationId) {
      try {
        const response = await fetch(`/api/v10/oauth2/applications/${applicationId}/assets`, {
          credentials: 'include',
        });
        if (response.ok) {
          const payload = await response.json() as DiscordApplicationAssetApiItem[];
          assets.push(...readDiscordAssetsFromApi(payload, { applicationId, syncedAt }));
        }
      } catch {
        // DOM extraction is still useful when the public metadata endpoint is unavailable.
      }
    }
    const mergedAssets = mergeDiscordAssets([], assets);
    if (mergedAssets.length === 0) return;
    void chrome.runtime.sendMessage({
      type: 'discordAssets.sync',
      payload: mergedAssets,
    });
  }, 600);
};

const assetObserver = new MutationObserver(syncVisibleAssets);
assetObserver.observe(document.documentElement, {
  childList: true,
  subtree: true,
});
syncVisibleAssets();
