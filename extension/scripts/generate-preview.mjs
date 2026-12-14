import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const outDir = resolve(root, 'preview');
const stylesSource = await readFile(resolve(root, 'src/styles.ts'), 'utf8');

const styleMatch = stylesSource.match(/export const portraitStyles = `([\s\S]*)`;\s*$/);
if (!styleMatch) {
  throw new Error('No pude extraer portraitStyles desde src/styles.ts');
}

const styles = styleMatch[1];

const queueRows = [
  ['Dynasty', 'MIIA', '3:46'],
  ['Afterglow - Spectre', 'Lunar', '12:11'],
  ['The Ocean Inside', 'Mike Perry', '2:41'],
  ['Ivory Moon', 'Aria', '2:24'],
  ['Sable River', 'Lunora', '2:38'],
];

const assets = [
  'linear-gradient(135deg,#ff9fc3,#7ae7ff)',
  'linear-gradient(135deg,#6ef5b7,#7997ff)',
  'linear-gradient(135deg,#f8d8ff,#8fb5ff)',
  'linear-gradient(135deg,#392c6d,#f75d9a)',
  'linear-gradient(135deg,#fff,#d1f7ff)',
];

const equalizerBars = Array.from({ length: 32 }, (_, index) =>
  `<span style="--h:${14 + ((index * 17) % 38)}px"></span>`,
).join('');

const previewArtwork = `data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
    <defs><linearGradient id="art" x2="1" y2="1"><stop stop-color="#141b37"/><stop offset="1" stop-color="#394b86"/></linearGradient></defs>
    <rect width="320" height="320" fill="url(#art)"/>
    <circle cx="160" cy="128" r="74" fill="#f3f5ff" fill-opacity=".82"/>
    <path d="M44 288c20-72 64-108 116-108s96 36 116 108" fill="#0b1024" fill-opacity=".9"/>
  </svg>
`)}`;

const markup = `
<aside class="portrait-shell is-open is-spectrum-active" data-studio-view="player" data-spectrum-mode="radial" data-background-mode="orbs" style="--portrait-accent:#38bdf8;--portrait-accent-2:#22d3ee;--portrait-accent-soft:#38bdf833;--music-energy:.56;--spectrum-glow:.8" aria-label="YouTube Music Portraits Pro Preview">
  <section class="portrait-drawer">
    <header class="drawer-header">
      <div class="brand-row">
        <span class="brand-icon">▶</span>
        <div>
          <h2>YouTube Music Portraits Pro</h2>
          <span class="drawer-pill">Playlist DJ</span>
        </div>
      </div>
      <div class="drawer-header__actions">
        <button class="ghost-button" type="button">?</button>
        <button class="ghost-button ghost-button--icon" type="button">⚙</button>
        <button class="icon-button" type="button">Cerrar</button>
      </div>
    </header>

    <nav class="studio-casillas studio-casillas--feature" aria-label="Apartados de Music Portraits Pro">
      ${[
        ['player', '&#9654;', 'Reproductor', 'Vinilo y espectro'],
        ['queue', '&#8801;', 'Cola', 'Fila y playlists'],
        ['portraits', '&#9678;', 'Portadas', 'Assets y aleatorio'],
        ['rich', '&#9775;', 'Rich Presence', 'Discord y nombres'],
        ['chapters', '&#9633;', 'Capítulos', 'Marcas y loops'],
        ['lyrics', '&#9834;', 'Letras', 'Karaoke sincronizado'],
        ['reverb', '&#8779;', 'Reverb', 'Ambiente y audio'],
        ['ambient', '&#9788;', 'Ambiente', 'Sonidos para acompañar'],
      ].map(([view, icon, label, detail]) => `<button class="${view === 'player' ? 'is-active' : ''}" type="button" data-view="${view}"><span class="feature-icon">${icon}</span><span><b>${label}</b><small>${detail}</small></span></button>`).join('')}
    </nav>

    <div class="studio-grid">
      <section class="studio-panel studio-panel--player">
        <aside class="player-showcase player-showcase--left">
          <article class="showcase-card showcase-card--queue">
            <div class="showcase-card__head"><span class="showcase-kicker">Cola de reproducción</span><button type="button" data-view="queue">Limpiar</button></div>
            <div class="showcase-mini-list">
              ${queueRows.slice(0, 3).map((row, index) => `<span><b>${index + 1}</b><i class="mini-cover"></i><em>${row[0]}</em><small>${row[2]}</small></span>`).join('')}
            </div>
          </article>
          <article class="showcase-card showcase-card--assets">
            <div class="showcase-card__head"><span class="showcase-kicker">Portadas disponibles</span><button type="button" data-view="portraits">Más recientes</button></div>
            <div class="showcase-asset-grid">${assets.map((bg) => `<span style="background:${bg}"></span>`).join('')}<span class="showcase-add">+</span></div>
          </article>
          <article class="showcase-card showcase-card--lyrics">
            <div class="showcase-card__head"><span class="showcase-kicker">Letras sincronizadas</span><button type="button" data-view="lyrics">Karaoke</button></div>
            <strong class="lyrics-live-line">Maybe it's a start or where it ends</strong>
            <small>I know, I know</small>
            <small>It comes down to all or nothing</small>
          </article>
        </aside>

        <div class="disc-wrap">
          <span class="disc-orbit"></span>
          <span class="disc-vinyl"></span>
          <canvas class="spectrum-canvas"></canvas>
          <span class="spectrum-glow"></span>
          <img class="disc-image" src="${previewArtwork}" alt="Portrait preview">
          <span class="disc-progress"></span>
          <span class="disc-glint disc-glint--top"></span>
          <span class="disc-glint disc-glint--bottom"></span>
          <span class="disc-hole"></span>
        </div>

        <div class="track-copy">
          <span class="panel-eyebrow">Sonando ahora</span>
          <strong class="now-title">Dynasty</strong>
          <span class="now-artist">MIIA</span>
        </div>

        <div class="player-timeline">
          <span class="player-timeline__time player-timeline__time--current">0:42</span>
          <span class="player-timeline__bar"><span class="player-timeline__ticks"></span><span class="player-timeline__fill" style="width:22%"></span></span>
          <span class="player-timeline__time player-timeline__time--duration">3:46</span>
        </div>

        <div class="transport-row transport-row--icons">
          <button type="button"><span class="transport-icon">⇄</span></button>
          <button type="button"><span class="transport-icon">‹</span></button>
          <button class="play-button" type="button"><span class="transport-icon">Ⅱ</span></button>
          <button type="button"><span class="transport-icon">›</span></button>
          <button type="button"><span class="transport-icon">↻</span></button>
        </div>

        <div class="discord-preview">
          <span class="preview-dot"></span>
          <div class="discord-preview__copy">
            <span class="panel-eyebrow">Vista previa Discord</span>
            <strong class="preview-title">Dynasty</strong>
            <span class="preview-state">MIIA</span>
          </div>
          <span class="preview-menu">⋮</span>
          <div class="player-equalizer">${equalizerBars}</div>
          <button class="presence-button" type="button" data-view="rich">Personalizar Rich Presence</button>
        </div>

        <aside class="player-open-panels">
          <span class="showcase-kicker">Paneles abiertos</span>
          <article class="showcase-card showcase-card--compact showcase-card--queue-mini">
            <div class="showcase-card__head"><strong>Cola de reproducción</strong><small>5 canciones</small></div>
            <div class="showcase-mini-list showcase-mini-list--right">${queueRows.slice(0, 3).map((row, index) => `<span><b>${index + 1}</b><i class="mini-cover"></i><em>${row[0]}</em><small>${row[2]}</small></span>`).join('')}</div>
          </article>
          <article class="showcase-card showcase-card--compact showcase-card--assets-mini">
            <div class="showcase-card__head"><strong>Portadas disponibles</strong><button type="button" data-view="portraits">Ver</button></div>
            <div class="showcase-asset-grid showcase-asset-grid--mini">${assets.map((bg) => `<span style="background:${bg}"></span>`).join('')}<span class="showcase-add">+</span></div>
          </article>
          <article class="showcase-card showcase-card--compact showcase-card--lyrics-mini">
            <div class="showcase-card__head"><strong>Letras sincronizadas</strong><small>Karaoke</small></div>
            <strong class="lyrics-live-line">Maybe it's a start or where it ends</strong>
            <small>I know, I know</small>
          </article>
        </aside>

        <div class="player-now-bar">
          <span class="player-now-cover"></span>
          <span class="player-now-copy"><b class="player-now-title">Dynasty</b><small class="player-now-artist">MIIA</small></span>
          <button class="player-now-heart" type="button">&#9829;</button>
          <span class="player-now-pill">Pitch<br><b class="now-pitch-state">Nightcore</b></span>
          <span class="player-now-pill">Reverb<br><b class="now-reverb-state">On</b></span>
          <button class="player-now-pill player-now-pill--accent player-now-pill--button spectrum-toggle-pill" type="button">Visual<br><b class="spectrum-pill-label">Radial</b></button>
          <label class="player-now-volume"><b>Vol</b><input class="volume-slider" type="range" min="0" max="100" value="70"><span class="volume-value">70%</span></label>
        </div>

        <div class="pitch-card">
          <div class="pitch-card__header"><span class="panel-eyebrow">Vinyl pitch</span><strong class="pitch-value">+12%</strong></div>
          <input class="pitch-slider" type="range" min="-95" max="100" value="12">
          <div class="pitch-card__footer"><span>-95%</span><button class="link-button" type="button">Reset pitch</button><span>+100%</span></div>
          <button class="ghost-button ghost-button--compact player-reverb-toggle" type="button">Reverb activo</button>
        </div>

        <div class="assignment-card">
          <label>Aplicar portrait a<select><option>Esta canción</option></select></label>
          <div class="asset-card-heading"><span class="panel-eyebrow">Assets rápidos</span><button class="link-button" type="button">Ver todos</button></div>
          <div class="quick-assets">${assets.slice(0, 4).map((bg) => `<button class="asset-quick" type="button"><span class="asset-preview" style="background:${bg}"></span><span>asset</span></button>`).join('')}</div>
          <div class="portrait-random-card">
            <label class="setting-toggle-line"><input type="checkbox" checked> Portada aleatoria temporal</label>
            <label class="setting-toggle-line"><input type="checkbox"> Ignorar portadas ya asignadas</label>
            <small>No crea asignaciones: cambia al comenzar cada canción.</small>
          </div>
          <button class="primary-button" type="button">Asignar portrait personalizado</button>
          <p class="form-message">Preview local guardada.</p>
        </div>
      </section>

      <section class="studio-panel studio-panel--queue">
        <nav class="queue-tabs"><button class="is-active" type="button">A CONTINUACIÓN</button><button type="button" data-view="portraits">PORTADAS</button><button type="button" data-view="rich">RICH</button><button type="button" data-view="player">REPRODUCTOR</button></nav>
        <div class="panel-heading"><div><span class="panel-eyebrow queue-count">5 canciones</span><h3 class="queue-heading">Tu fila actual</h3></div><div class="queue-tools"><button class="ghost-button">↕ rueda del ratón · cola</button><button class="ghost-button">Con portrait</button><button class="ghost-button">Sin asignar</button><button class="primary-button primary-button--compact">Volver actual ↻</button></div></div>
        <div class="queue-list">${queueRows.map((row, index) => `<button class="queue-row ${index === 0 ? 'is-playing' : ''}" type="button" data-order="${index + 1}"><span class="queue-placeholder" style="background:${assets[index % assets.length]}"></span><span class="queue-row__copy"><strong>${row[0]}</strong><span>${row[1]}</span></span><time>${row[2]}</time><span class="queue-menu">⋮</span></button>`).join('')}</div>
        <div class="playlist-heading"><span><span class="heading-dot"></span> Playlists rápidas</span><button class="ghost-button ghost-button--compact">rueda del ratón · playlists</button></div>
        <div class="playlist-strip">${['Música que te gustó', 'Holylive', 'Gawr New Gen ^^', 'mixy nym', 'bts'].map((name, index) => `<button class="playlist-pill ${index === 0 ? 'is-active' : ''}" type="button"><span class="playlist-art playlist-art--fallback" style="background:${assets[index % assets.length]}">${index + 1}</span><strong>${name}</strong><span>Leon</span></button>`).join('')}</div>
        <div class="action-strip"><button>Ver sin portada</button><button>Asignar portada</button><button>Exportar metadata</button><button>Sincronizar con Discord</button></div>
      </section>

      <section class="studio-panel studio-panel--rich">
        <div class="panel-heading"><div><span class="panel-eyebrow">Rich Presence</span><h3>Metadata personalizada</h3></div><button class="ghost-button">Reset</button></div>
        <div class="field-stack"><label>Nombre personalizado<input value="Dynasty"></label><label>Artista personalizado<input value="MIIA"></label><label>Estado personalizado<input value="Escuchando playlist DJ"></label></div>
        <div class="toggle-grid">${['Título','Artista','Álbum','Tiempo','Estado'].map((label, index) => `<label><span class="toggle-copy"><span class="toggle-icon">${label[0]}</span> ${label}</span><input type="checkbox" ${index !== 2 ? 'checked' : ''}></label>`).join('')}</div>
        <div class="presence-random-card"><label class="setting-toggle-line"><input type="checkbox" checked> Habilitar enlace de la canción</label><label class="setting-toggle-line"><input type="checkbox" checked> Usar nombre aleatorio</label><label>Nombres disponibles<textarea rows="5">5AM
tired of everything
late night
when the city sleeps</textarea></label><small>Si hay capítulos, el capítulo actual tiene prioridad.</small></div>
        <div class="theme-card"><div><span class="panel-eyebrow">Tema</span><strong>Color del overlay</strong></div><label>Tema<select><option>Azure Neon</option><option>Azure Deep</option><option>Violet</option></select></label><label>Fondo<select><option>Esferas rítmicas</option><option>Aurora</option><option>Ondas</option></select></label></div>
        <div class="rich-mini-preview"><span class="preview-dot preview-dot--small"></span><div><strong class="rich-mini-title">Dynasty</strong><span class="rich-mini-state">MIIA</span><span class="rich-mini-discord">Discord</span></div><span class="rich-mini-menu">⋮</span></div>
        <button class="primary-button">Guardar metadata</button><button class="ghost-button">Reset original</button>
      </section>

      <section class="studio-panel studio-panel--chapters">
        <div class="panel-heading"><div><span class="panel-eyebrow">Capítulos</span><h3>Segmentos del video</h3></div><div class="chapter-heading-actions"><button class="ghost-button ghost-button--compact">Volver a cola</button><button class="ghost-button">Actualizar</button></div></div>
        <p class="chapter-status">Desde YouTube · 4 capítulos</p>
        <div class="chapter-timeline"><div class="chapter-timeline__track">${[12, 28, 52, 77].map((left, index) => `<button class="chapter-timeline__mark ${index === 1 ? 'is-active' : ''}" style="left:${left}%" type="button"><span></span></button>`).join('')}</div></div>
        <div class="chapter-inspector"><strong>Seleccioná un chapter</strong><span>Elegí un segmento para ver duración, acciones de loop y edición.</span></div>
        <div class="chapter-loop-card"><div class="chapter-loop-card__header"><span class="panel-eyebrow">Loop de capítulos</span><strong>Loop apagado</strong></div><div class="chapter-loop-actions"><button>Loop actual</button><button>Loop rango</button><button>Limpiar</button></div></div>
        <div class="chapter-list">${['Intro / Warmup','Drop principal','Break','Final'].map((name, index) => `<button class="chapter-row ${index === 1 ? 'is-active' : ''}" type="button"><strong>${index + 1}:${index * 12}0</strong><span>${name}</span><small>YOUTUBE</small></button>`).join('')}</div>
        <div class="chapter-editor"><label>Título<input placeholder="Ej: Drop / Intro / Parte favorita"></label><label>Inicio<input placeholder="0:00"></label><div class="chapter-editor__actions"><button class="primary-button">Guardar capítulo</button><button class="ghost-button">Limpiar</button></div></div>
      </section>

      <section class="studio-panel studio-panel--lyrics">
        <div class="panel-heading"><div><span class="panel-eyebrow">Lyrics Studio</span><h3>Letras y sincronización</h3></div><div class="chapter-heading-actions"><button class="ghost-button ghost-button--compact">Volver a cola</button><button class="primary-button primary-button--compact">Buscar fuentes</button></div></div>
        <p class="lyrics-status">Usando LRCLIB · synced</p>
        <div class="lyrics-source-row"><span>LRCLIB</span><span>YouTube pronto</span><span>Genius experimental</span><span>Manual LRC</span></div>
        <div class="lyrics-viewer">${['Some days', "It's hard to see", 'If I was a fool', 'Or you a thief', 'Made it through the maze to find my own way', "And now you're just a page torn from the story"].map((line, index) => `<p class="lyrics-line ${index === 1 ? 'is-active' : ''}"><small>0:${String(7 + index * 7).padStart(2, '0')}</small><span>${line}</span></p>`).join('')}</div>
        <div class="lyrics-results"><div class="empty empty-state-card"><strong>Fuentes listas</strong><span>Seleccioná LRCLIB, Genius o manual.</span></div></div>
      </section>

      <section class="studio-panel studio-panel--reverb">
        <div class="panel-heading"><div><span class="panel-eyebrow">Reverb Studio</span><h3>Ambiente y slowed + reverb</h3></div><button class="primary-button primary-button--compact">Reverb activo</button></div>
        <p class="reverb-status">Activo · mix 52%, decay 4.8s.</p>
        <label class="setting-toggle-line fixed-reverb-line"><input type="checkbox" checked> Usar este reverb en todas las canciones</label>
        <div class="reverb-presets">${['Room suave','Hall cálido','Slowed + reverb','Dream alto','Cathedral extremo'].map((name, index) => `<button class="${index === 3 ? 'is-active' : ''}" type="button"><strong>${name}</strong><span>Perfil de ambiente para pruebas visuales.</span></button>`).join('')}</div>
        <div class="reverb-controls">${['Mix / Wet','Decay','Room','Low cut','High cut'].map((label, index) => `<label>${label}<strong>${[52,4.8,90,300,5200][index]}${index === 1 ? 's' : index > 2 ? 'Hz' : '%'}</strong><input type="range" value="${[52,60,90,20,45][index]}"></label>`).join('')}</div>
        <div class="spectrum-card"><div class="pitch-card__header"><span class="panel-eyebrow">Audio Spectrum</span><strong>radial</strong></div><div class="spectrum-mode-grid">${['Radial','Bars','Waveform','Pulse','Particles'].map((mode, index) => `<button class="${index === 0 ? 'is-active' : ''}" type="button">${mode}</button>`).join('')}</div><input class="pitch-slider" type="range" value="68"></div>
      </section>

      <section class="studio-panel studio-panel--ambient">
        <div class="panel-heading"><div><span class="panel-eyebrow">Ambient Mode</span><h3>Ambiente natural y procedural</h3></div><button class="primary-button primary-button--compact ambient-toggle">Ambiente activo</button></div>
        <p class="ambient-status">Lluvia suave · volumen 34%</p>
        <div class="ambient-presets">${['Lluvia suave','Tormenta','Olas','Viento','Fogata'].map((name, index) => `<button class="${index === 0 ? 'is-active' : ''}" type="button"><strong>${name}</strong><span>Perfil local para acompañar la reproducción.</span></button>`).join('')}</div>
        <div class="ambient-controls"><label>Perfil<select><option>Lluvia suave</option></select></label><label>Volumen<strong>34%</strong><input type="range" value="34"></label><label>Intensidad<strong>48%</strong><input type="range" value="48"></label><label class="setting-toggle-line"><input type="checkbox" checked> Sincronizar con playback</label></div>
        <p class="ambient-note">El ambiente se mezcla localmente y no modifica la pista original.</p>
      </section>
    </div>
  </section>
</aside>
`;

const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>YouTube Music Portraits Pro · Visual Harness</title>
  <style>
    html, body { margin:0; width:100%; min-height:100%; background:#06070d; color:white; font-family:Inter,Roboto,system-ui,sans-serif; }
    body::before { content:""; position:fixed; inset:0; background:radial-gradient(circle at 20% 20%, rgba(255,47,109,.18), transparent 36%), radial-gradient(circle at 78% 30%, rgba(58,225,255,.16), transparent 34%), linear-gradient(135deg,#11060f,#05080f 58%,#020307); }
    #preview-root { position:relative; z-index:1; min-height:100vh; display:block; }
  </style>
</head>
<body>
  <div id="preview-root"></div>
  <script>
    const root = document.querySelector('#preview-root');
    const shadow = root.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = ${JSON.stringify(styles)};
    const wrap = document.createElement('div');
    wrap.innerHTML = ${JSON.stringify(markup)};
    shadow.append(style, wrap);

    const shell = shadow.querySelector('.portrait-shell');
    const disc = shadow.querySelector('.disc-wrap');
    const spectrum = shadow.querySelector('.spectrum-canvas');
    const spectrumContext = spectrum.getContext('2d');
    const theme = getComputedStyle(shell);
    const primary = theme.getPropertyValue('--portrait-accent').trim() || theme.color;
    const secondary = theme.getPropertyValue('--portrait-accent-2').trim() || primary;
    spectrum.width = 600;
    spectrum.height = 600;
    spectrumContext.lineCap = 'round';
    for (let index = 0; index < 96; index += 1) {
      const angle = (index / 96) * Math.PI * 2 - Math.PI / 2;
      const strength = .38 + ((Math.sin(index * .73) + 1) * .16);
      const start = 190;
      const end = start + 42 + strength * 80;
      spectrumContext.beginPath();
      spectrumContext.strokeStyle = index % 4 === 0 ? secondary : primary;
      spectrumContext.globalAlpha = .58 + strength * .34;
      spectrumContext.lineWidth = 5;
      spectrumContext.moveTo(300 + Math.cos(angle) * start, 300 + Math.sin(angle) * start);
      spectrumContext.lineTo(300 + Math.cos(angle) * end, 300 + Math.sin(angle) * end);
      spectrumContext.stroke();
    }
    const setView = (view) => {
      shell.dataset.studioView = view;
      disc?.classList.toggle('portrait-player-disc--compact', view !== 'player');
      shadow.querySelectorAll('[data-view]').forEach((button) => button.classList.toggle('is-active', button.dataset.view === view));
    };
    shadow.addEventListener('click', (event) => {
      const button = event.target.closest('[data-view]');
      if (button) setView(button.dataset.view);
    });
    window.setPortraitPreviewView = setView;
  </script>
</body>
</html>`;

await mkdir(outDir, { recursive: true });
await writeFile(resolve(outDir, 'index.html'), html, 'utf8');
console.log(`Preview generado: ${resolve(outDir, 'index.html')}`);
