import type {
  DiscordAsset,
  NativeStatus,
  PortraitAssignment,
  RecognitionMatch,
  RecognitionResponse,
  TrackSnapshot,
} from '@music-portraits/contracts';
import { resolvePortrait, upsertPortrait } from '@music-portraits/contracts';
import { previewUrlForDiscordAsset } from './discord-portal/asset-repair.js';
import { CoalescedTask } from './lib/coalesced-task.js';
import {
  emptyRandomPortraitSession,
  resolveRandomPortraitSession,
} from './presence/random-portrait-session.js';
import { mergePublishedPortrait } from './presence/published-portrait.js';
import { portraitStyles } from './styles.js';
import { resolvePortraitThemeColor } from './theme/portrait-theme.js';
import { seekRatioFromPointer, shouldPublishTrack, stableScrollTop } from './youtube-music/playback-refresh.js';
import { readYouTubeMusicPlayer } from './youtube-music/read-player.js';
import { findActivePlaybackVideo, isPlaybackVideoEvent } from './youtube-music/playback-media.js';
import {
  applyVinylPitchToVideo,
  createVinylPitchSetting,
  type VinylPitchSetting,
} from './youtube-music/pitch.js';
import {
  createChapterLoopRange,
  findActiveChapterIndex,
  formatChapterTimestamp,
  parseChapterTimestamp,
  resolveChapterEndTimes,
  type ChapterSegment,
  type ChapterLoopRange,
} from './youtube-music/chapters.js';
import {
  openYouTubeMusicPlaylist,
  playYouTubeMusicQueueItem,
  readYouTubeMusicPlaylists,
  readYouTubeMusicQueue,
} from './youtube-music/read-library.js';
import {
  activeLyricsLineIndex,
  parseLrc,
  savedLyricsCacheKey,
  savedLyricsFromResult,
  type LyricsLine,
  type LyricsResult,
  type SavedLyrics,
} from './youtube-music/lyrics.js';
import type { LyricsProviderDiagnostic } from './youtube-music/lyrics-lookup.js';
import { recordDryAudioClip } from './youtube-music/audio-recorder.js';
import {
  recognitionAliasCacheKey,
  recognitionLookupTrack,
  sanitizeRecognitionAliases,
  storeRecognitionDecision,
  type RecognitionAlias,
} from './youtube-music/recognition-alias.js';
import { recognitionMatchMarkup } from './youtube-music/recognition-ui.js';
import {
  applyReverbToVideo,
  defaultReverbSetting,
  getAudioAnalyserForVideo,
  reverbPresets,
  reverbPresetSetting,
  type ReverbPresetId,
  type ReverbSetting,
} from './youtube-music/reverb.js';
import {
  ambientPresenceLabel,
  ambientPresets,
  ambientStatusLabel,
  applyAmbientToVideo,
  defaultAmbientSetting,
  sanitizeAmbientSetting,
  stopAmbient,
  type AmbientPresetId,
  type AmbientSetting,
} from './youtube-music/ambient.js';
import {
  audioStatusLabel,
  defaultExperienceSettings,
  pickRandomItem,
  rangeProgressPercent,
  sanitizeExperienceSettings,
  shouldResetRandomPortrait,
  themePresetById,
  themePresets,
  uiVolumeToMediaVolume,
  type ExperienceSettings,
} from './experience-settings.js';

interface ExtensionState {
  assignments: PortraitAssignment[];
  discordAssets: DiscordAsset[];
  currentTrack?: TrackSnapshot;
  nativeStatus: NativeStatus;
}

interface AssetEntry {
  asset: DiscordAsset;
  index: number;
  previewUrl: string;
}

interface ChapterLoopSetting extends ChapterLoopRange {
  enabled: boolean;
  updatedAt: string;
  startChapterId?: string;
  endChapterId?: string;
}

type StudioView = 'player' | 'queue' | 'portraits' | 'rich' | 'chapters' | 'lyrics' | 'reverb' | 'ambient';

type SpectrumMode = 'off' | 'radial' | 'bars' | 'waveform' | 'pulse' | 'particles';

interface SpectrumSetting {
  enabled: boolean;
  mode: SpectrumMode;
  sensitivity: number;
  smoothing: number;
  glow: number;
  updatedAt: string;
}

const PORTRAIT_ROOT_ID = 'youtube-music-portraits-root';
const staleHost = document.getElementById(PORTRAIT_ROOT_ID);
if (staleHost) {
  document.documentElement.style.overflow = staleHost.dataset.previousRootOverflow ?? '';
  document.body.style.overflow = staleHost.dataset.previousBodyOverflow ?? '';
  staleHost.remove();
}

const host = document.createElement('div');
host.id = PORTRAIT_ROOT_ID;
const shadow = host.attachShadow({ mode: 'open' });

const style = document.createElement('style');
style.textContent = portraitStyles;

const card = document.createElement('aside');
card.className = 'portrait-shell';
card.setAttribute('aria-label', 'YouTube Music Portraits Pro');
card.innerHTML = `
  <button class="portrait-card" type="button" data-action="toggle-panel" aria-expanded="false">
    <img class="portrait-card__image" alt="" hidden>
    <span class="portrait-card__copy">
      <span class="portrait-card__eyebrow">PORTRAIT PRO</span>
          <strong class="portrait-card__title">Esperando reproducción</strong>
          <span class="portrait-card__artist">La extensión está lista</span>
      <span class="portrait-card__status">Discord desconectado</span>
    </span>
    <span class="portrait-card__chevron">Abrir</span>
  </button>

  <div class="portrait-page-backdrop" data-action="toggle-panel" hidden></div>

  <section class="portrait-drawer" aria-label="YouTube Music Portraits Pro" hidden>
    <header class="drawer-header">
      <div class="brand-row">
        <span class="brand-icon">▶</span>
        <div>
          <h2>YouTube Music Portraits Pro</h2>
          <span class="drawer-pill">Playlist DJ</span>
        </div>
      </div>
      <div class="drawer-header__actions">
        <button class="ghost-button" type="button" data-action="diagnostics">?</button>
        <button class="ghost-button ghost-button--icon" type="button" data-action="open-options" title="Configuración técnica" aria-label="Configuración técnica">⚙</button>
        <button class="icon-button" type="button" data-action="toggle-panel">Cerrar</button>
      </div>
    </header>

    <nav class="studio-casillas studio-casillas--feature" aria-label="Apartados de Music Portraits Pro">
      <button class="is-active" type="button" data-action="set-studio-view" data-view="player"><span class="feature-icon">&#9654;</span><span><b>Reproductor</b><small>Vinilo y espectro</small></span></button>
      <button type="button" data-action="set-studio-view" data-view="queue"><span class="feature-icon">&#8801;</span><span><b>Cola</b><small>Fila y playlists</small></span></button>
      <button type="button" data-action="set-studio-view" data-view="portraits"><span class="feature-icon">&#9678;</span><span><b>Portadas</b><small>Assets y aleatorio</small></span></button>
      <button type="button" data-action="set-studio-view" data-view="rich"><span class="feature-icon">&#9775;</span><span><b>Rich Presence</b><small>Discord y nombres</small></span></button>
      <button type="button" data-action="set-studio-view" data-view="chapters"><span class="feature-icon">&#9633;</span><span><b>Cap&iacute;tulos</b><small>Marcas y loops</small></span></button>
      <button type="button" data-action="set-studio-view" data-view="lyrics"><span class="feature-icon">&#9834;</span><span><b>Letras</b><small>Karaoke sincronizado</small></span></button>
      <button type="button" data-action="set-studio-view" data-view="reverb"><span class="feature-icon">&#8779;</span><span><b>Reverb</b><small>Efectos y audio</small></span></button>
      <button type="button" data-action="set-studio-view" data-view="ambient"><span class="feature-icon">&#9788;</span><span><b>Ambiente</b><small>Sonidos para acompañar</small></span></button>
    </nav>

    <div class="studio-grid">
      <section class="studio-panel studio-panel--player">
        <aside class="player-showcase player-showcase--left" aria-label="M&oacute;dulos r&aacute;pidos">
          <article class="showcase-card showcase-card--queue">
            <div class="showcase-card__head"><span class="showcase-kicker">Cola de reproducci&oacute;n</span><button type="button" data-action="set-studio-view" data-view="queue">Limpiar</button></div>
            <div class="showcase-mini-list">
              <span><b>1</b><i class="mini-cover"></i><em class="player-queue-current">Tema actual</em><small>13:29</small></span>
              <span><b>2</b><i class="mini-cover mini-cover--alt"></i><em>Afterglow - Spectre</em><small>12:11</small></span>
              <span><b>3</b><i class="mini-cover mini-cover--pink"></i><em>The Ocean Inside</em><small>2:41</small></span>
            </div>
          </article>
          <article class="showcase-card showcase-card--assets">
            <div class="showcase-card__head"><span class="showcase-kicker">Portadas disponibles</span><button type="button" data-action="set-studio-view" data-view="portraits">M&aacute;s recientes</button></div>
            <div class="showcase-asset-grid" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span><span class="showcase-add">+</span>
            </div>
          </article>
          <article class="showcase-card showcase-card--lyrics">
            <div class="showcase-card__head"><span class="showcase-kicker">Letras sincronizadas</span><button type="button" data-action="set-studio-view" data-view="lyrics">Karaoke</button></div>
            <strong class="lyrics-live-line">Maybe it's a start or where it ends</strong>
            <small>I know, I know</small>
            <small>It comes down to all or nothing</small>
          </article>
        </aside>

        <div class="ambient-orbs" aria-hidden="true">
          <span class="ambient-orb ambient-orb--one"></span>
          <span class="ambient-orb ambient-orb--two"></span>
          <span class="ambient-orb ambient-orb--three"></span>
          <span class="ambient-orb ambient-orb--four"></span>
          <span class="ambient-orb ambient-orb--five"></span>
        </div>

        <div class="disc-wrap">
          <span class="disc-orbit" aria-hidden="true"></span>
          <span class="disc-vinyl" aria-hidden="true"></span>
          <canvas class="spectrum-canvas" aria-label="Audio spectrum visualizer"></canvas>
          <span class="spectrum-glow" aria-hidden="true"></span>
          <img class="disc-image" alt="Portrait activo" hidden>
          <span class="disc-progress" aria-hidden="true"></span>
          <span class="disc-glint disc-glint--top" aria-hidden="true"></span>
          <span class="disc-glint disc-glint--bottom" aria-hidden="true"></span>
          <span class="disc-hole"></span>
        </div>

        <div class="track-copy">
          <span class="panel-eyebrow">Sonando ahora</span>
          <strong class="now-title">Sin canción detectada</strong>
          <span class="now-artist">Reproducí algo en YouTube Music.</span>
        </div>

        <div class="player-timeline" aria-label="Progreso de reproducci&oacute;n">
          <span class="player-timeline__time player-timeline__time--current">0:00</span>
          <div class="player-timeline__bar" data-action="seek-timeline" role="slider" tabindex="0" aria-label="Mover tiempo de reproducción" aria-valuemin="0" aria-valuemax="100"><span class="player-timeline__ticks"></span><span class="player-timeline__fill"></span><span class="player-timeline__thumb" aria-hidden="true"></span></div>
          <span class="player-timeline__time player-timeline__time--duration">--:--</span>
        </div>

        <div class="transport-row transport-row--icons">
          <button type="button" data-action="shuffle" title="Shuffle"><span class="transport-icon">&#8644;</span><span class="sr-only">Shuffle</span></button>
          <button type="button" data-action="previous" title="Anterior"><span class="transport-icon">&lsaquo;</span><span class="sr-only">Anterior</span></button>
          <button class="play-button" type="button" data-action="play-pause" title="Play/Pause"><span class="transport-icon">&#8545;</span><span class="sr-only">Play/Pause</span></button>
          <button type="button" data-action="next" title="Siguiente"><span class="transport-icon">&rsaquo;</span><span class="sr-only">Siguiente</span></button>
          <button type="button" data-action="repeat" title="Repeat"><span class="transport-icon">&#8635;</span><span class="sr-only">Repeat</span></button>
        </div>

        <div class="discord-preview">
          <span class="preview-dot"></span>
          <div class="discord-preview__copy">
            <span class="panel-eyebrow">Vista previa Discord</span>
            <strong class="preview-title">Sin canción detectada</strong>
            <span class="preview-state">Discord desconectado</span>
          </div>
          <span class="preview-menu" aria-hidden="true">&vellip;</span>
          <div class="player-equalizer" aria-hidden="true">${Array.from({ length: 32 }).map((_, index) => `<span style="--h:${12 + ((index * 19) % 34)}px"></span>`).join('')}</div>
          <button class="presence-button" type="button" data-action="set-studio-view" data-view="rich">Personalizar Rich Presence</button>
        </div>

        <aside class="player-open-panels" aria-label="Paneles abiertos">
          <span class="showcase-kicker">Paneles abiertos</span>
          <article class="showcase-card showcase-card--compact showcase-card--queue-mini">
            <div class="showcase-card__head"><strong>Cola de reproducci&oacute;n</strong><small>15 canciones</small></div>
            <div class="showcase-mini-list showcase-mini-list--right">
              <span><b>1</b><i class="mini-cover"></i><em class="player-queue-current">Tema actual</em><small>13:29</small></span>
              <span><b>2</b><i class="mini-cover mini-cover--alt"></i><em>Afterglow</em><small>12:11</small></span>
              <span><b>3</b><i class="mini-cover mini-cover--pink"></i><em>The Ocean</em><small>2:41</small></span>
            </div>
          </article>
          <article class="showcase-card showcase-card--compact showcase-card--assets-mini">
            <div class="showcase-card__head"><strong>Portadas disponibles</strong><button type="button" data-action="set-studio-view" data-view="portraits">Ver</button></div>
            <div class="showcase-asset-grid showcase-asset-grid--mini" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span class="showcase-add">+</span></div>
          </article>
          <article class="showcase-card showcase-card--compact showcase-card--lyrics-mini">
            <div class="showcase-card__head"><strong>Letras sincronizadas</strong><small>Karaoke</small></div>
            <strong class="lyrics-live-line">Maybe it's a start or where it ends</strong>
            <small>I know, I know</small>
            <small>It comes down to all or nothing</small>
          </article>
        </aside>

        <div class="player-now-bar" aria-label="Now playing extendido">
          <span class="player-now-cover"></span>
          <span class="player-now-copy"><b class="player-now-title">Sin canción detectada</b><small class="player-now-artist">Reproducí algo en YouTube Music.</small></span>
          <button class="player-now-heart" type="button" aria-label="Favorito">&hearts;</button>
          <span class="player-now-pill">Pitch<br><b class="now-pitch-state">ア</b></span>
          <span class="player-now-pill">Reverb<br><b class="now-reverb-state">Off</b></span>
          <button class="player-now-pill player-now-pill--accent player-now-pill--button spectrum-toggle-pill" type="button" data-action="spectrum-toggle">Visual<br><b class="spectrum-pill-label">Disco</b></button>
          <label class="player-now-volume"><b>Vol</b><input class="volume-slider" name="volumeUi" type="range" min="0" max="100" step="1" value="100"><span class="volume-value">100%</span></label>
        </div>


        <div class="pitch-card">
          <div class="pitch-card__header">
            <span class="panel-eyebrow">Vinyl pitch</span>
            <strong class="pitch-value">0%</strong>
          </div>
          <input class="pitch-slider" name="pitchPercent" type="range" min="-95" max="100" step="0.25" value="0">
          <div class="pitch-card__footer">
            <span>-95%</span>
            <button class="link-button" type="button" data-action="reset-pitch">Reset pitch</button>
            <span>+100%</span>
          </div>
          <button class="ghost-button ghost-button--compact player-reverb-toggle" type="button" data-action="reverb-toggle">Reverb apagado</button>
          <label class="setting-toggle-line"><input name="fixedPitchEnabled" type="checkbox"> Usar este pitch en todas las canciones</label>
        </div>

        <div class="assignment-card">
          <label>
            Aplicar portrait a
            <select name="scope">
              <option value="track">Esta canción</option>
              <option value="artist">Este artista</option>
              <option value="album">Este álbum</option>
              <option value="fallback">Fallback general</option>
            </select>
          </label>
          <div class="asset-card-heading">
            <span class="panel-eyebrow">Assets rapidos</span>
            <button class="link-button" type="button" data-action="open-asset-modal">Ver todos</button>
          </div>
          <div class="quick-assets"></div>
          <div class="portrait-random-card">
            <label class="setting-toggle-line"><input name="randomPortraitEnabled" type="checkbox"> Portada aleatoria temporal</label>
            <label class="setting-toggle-line"><input name="randomPortraitOverride" type="checkbox"> Ignorar portadas ya asignadas</label>
            <small>No crea asignaciones: cambia al comenzar cada canción.</small>
          </div>
          <button class="primary-button" type="button" data-action="open-asset-modal">Asignar portrait personalizado</button>
          <p class="form-message" role="status"></p>
        </div>
      </section>

      <section class="studio-panel studio-panel--queue">
        <nav class="queue-tabs" aria-label="Secciones de YouTube Music">
          <button class="is-active" type="button" data-action="set-studio-view" data-view="queue">A CONTINUACIÓN</button>
          <button type="button" data-action="set-studio-view" data-view="portraits">PORTADAS</button>
          <button type="button" data-action="set-studio-view" data-view="rich">RICH</button>
          <button type="button" data-action="set-studio-view" data-view="player">REPRODUCTOR</button>
        </nav>
        <div class="panel-heading">
          <div>
            <span class="panel-eyebrow queue-count">Cola actual</span>
            <h3 class="queue-heading">Tu fila actual</h3>
          </div>
          <div class="queue-tools">
            <button class="ghost-button" type="button" data-action="queue-help"><span class="button-icon">↕</span> rueda del ratón · cola</button>
            <button class="ghost-button" type="button" data-action="filter-portrait">Con portrait</button>
            <button class="ghost-button" type="button" data-action="filter-unassigned">Sin asignar</button>
            <button class="primary-button primary-button--compact" type="button" data-action="return-current">Volver actual <span class="button-icon">↺</span></button>
          </div>
        </div>
        <div class="queue-list" tabindex="0" aria-label="Lista de continuación"></div>
        <div class="playlist-heading">
          <span><span class="heading-dot"></span> Playlists rápidas</span>
          <button class="ghost-button ghost-button--compact" type="button" data-action="queue-help">rueda del ratón · playlists</button>
        </div>
        <div class="playlist-strip" aria-label="Playlists rápidas"></div>
        <div class="action-strip">
          <button type="button" data-action="clear-unassigned"><span class="action-icon">◌</span> Ver sin portada</button>
          <button type="button" data-action="batch-assign"><span class="action-icon">▣</span> Asignar portada</button>
          <button type="button" data-action="export-metadata"><span class="action-icon">⇩</span> Exportar metadata</button>
          <button type="button" data-action="force-sync"><span class="action-icon">⌁</span> Sincronizar con Discord <span class="sync-state">Conectado</span></button>
        </div>
      </section>

      <section class="studio-panel studio-panel--rich">
        <div class="panel-heading">
          <div>
            <span class="panel-eyebrow">Rich Presence</span>
            <h3>Metadata personalizada</h3>
          </div>
          <button class="ghost-button" type="button" data-action="reset-rich">Reset</button>
        </div>

        <div class="field-stack">
          <label>Nombre personalizado<input name="richTitle" type="text" placeholder="Usar título original"></label>
          <label>Artista personalizado<input name="richArtist" type="text" placeholder="Usar artista original"></label>
          <label>Estado personalizado<input name="richStatus" type="text" placeholder="Ej: Portrait personalizado"></label>
        </div>

        <div class="toggle-grid">
          <label><span class="toggle-copy"><span class="toggle-icon">T</span> Título</span><input name="showTitle" type="checkbox" checked></label>
          <label><span class="toggle-copy"><span class="toggle-icon">A</span> Artista</span><input name="showArtist" type="checkbox" checked></label>
          <label><span class="toggle-copy"><span class="toggle-icon">◎</span> Álbum</span><input name="showAlbum" type="checkbox"></label>
          <label><span class="toggle-copy"><span class="toggle-icon">◷</span> Tiempo</span><input name="showTime" type="checkbox" checked></label>
          <label><span class="toggle-copy"><span class="toggle-icon">▣</span> Estado</span><input name="showStatus" type="checkbox" checked></label>
        </div>

        <div class="presence-random-card">
          <label class="setting-toggle-line"><input name="presenceLinkEnabled" type="checkbox" checked> Habilitar enlace de la canción</label>
          <label class="setting-toggle-line"><input name="presenceRandomTitle" type="checkbox"> Usar nombre aleatorio</label>
          <label>Nombres disponibles<textarea name="presenceNames" rows="6" placeholder="Un nombre por línea"></textarea></label>
          <small>Si hay capítulos, el capítulo actual tiene prioridad sobre estos nombres.</small>
        </div>

        <div class="theme-card">
          <div>
            <span class="panel-eyebrow">Tema</span>
            <strong>Color del overlay</strong>
          </div>
          <label>Tema<select name="themePreset">${themePresets.map((preset) => `<option value="${preset.id}">${preset.label}</option>`).join('')}</select></label>
          <label>Fondo<select name="backgroundMode"><option value="orbs">Esferas rítmicas</option><option value="aurora">Aurora</option><option value="waves">Ondas</option><option value="particles">Partículas</option><option value="minimal">Minimal</option></select></label>
          <input class="theme-color" name="themeColor" type="color" value="#38bdf8" hidden>
        </div>

        <div class="rich-mini-preview">
          <span class="preview-dot preview-dot--small"></span>
          <div>
            <strong class="rich-mini-title">Sin canción detectada</strong>
            <span class="rich-mini-state">Discord desconectado</span>
            <span class="rich-mini-discord">Discord</span>
          </div>
          <span class="rich-mini-menu" aria-hidden="true">⋮</span>
        </div>

        <button class="primary-button" type="button" data-action="save-rich">Guardar metadata</button>
        <button class="ghost-button" type="button" data-action="reset-original">Reset original</button>
      </section>

      <section class="studio-panel studio-panel--chapters">
        <div class="panel-heading">
          <div>
          <span class="panel-eyebrow">Capítulos</span>
            <h3>Segmentos del video</h3>
          </div>
          <div class="chapter-heading-actions">
            <button class="ghost-button ghost-button--compact" type="button" data-action="set-studio-view" data-view="queue">Volver a cola</button>
            <button class="ghost-button" type="button" data-action="refresh-chapters">Actualizar</button>
          </div>
        </div>
        <p class="chapter-status">Buscando capítulos del video original...</p>
        <div class="chapter-timeline" aria-label="Timeline de capítulos"></div>
        <div class="chapter-inspector" aria-label="Inspector de capítulo seleccionado"></div>
        <div class="chapter-loop-card">
          <div class="chapter-loop-card__header">
            <span class="panel-eyebrow">Loop de capítulos</span>
            <strong class="chapter-loop-status">Loop apagado</strong>
          </div>
          <div class="chapter-loop-actions">
            <button class="ghost-button" type="button" data-action="loop-current-chapter">Loop actual</button>
            <button class="ghost-button" type="button" data-action="loop-selected-range">Loop rango</button>
            <button class="ghost-button" type="button" data-action="clear-chapter-loop">Limpiar</button>
          </div>
          <p class="chapter-loop-picks">Inicio: - · Fin: -</p>
          <div class="chapter-loop-custom">
            <input name="loopStart" type="text" placeholder="Inicio ej: 1:23">
            <input name="loopEnd" type="text" placeholder="Fin ej: 2:45">
            <button class="primary-button" type="button" data-action="save-custom-loop">Loop personalizado</button>
          </div>
        </div>
        <div class="chapter-list" aria-label="Capítulos del tema"></div>
        <div class="chapter-editor">
          <label>Título<input name="chapterTitle" type="text" placeholder="Ej: Drop / Intro / Parte favorita"></label>
          <label>Inicio<input name="chapterStart" type="text" placeholder="0:00"></label>
          <div class="chapter-editor__actions">
          <button class="primary-button" type="button" data-action="save-chapter">Guardar capítulo</button>
            <button class="ghost-button" type="button" data-action="clear-chapter-editor">Limpiar</button>
          </div>
        </div>
      </section>

      <section class="studio-panel studio-panel--lyrics">
        <div class="panel-heading">
          <div>
            <span class="panel-eyebrow">Lyrics Studio</span>
            <h3>Letras y sincronizacion</h3>
          </div>
          <div class="chapter-heading-actions">
            <button class="ghost-button ghost-button--compact" type="button" data-action="set-studio-view" data-view="queue">Volver a cola</button>
            <button class="ghost-button ghost-button--compact lyrics-recognize-button" type="button" data-action="lyrics-recognize-audio">Reconocer por audio</button>
            <button class="primary-button primary-button--compact" type="button" data-action="lyrics-search">Buscar fuentes</button>
          </div>
        </div>
        <p class="lyrics-status">Busca letras para la canción actual.</p>
        <div class="lyrics-source-row">
          <span>LRCLIB</span>
          <span>lyrics.ovh</span>
          <span>Genius experimental</span>
          <span>Manual LRC</span>
        </div>
        <div class="lyrics-recognition" aria-live="polite"></div>
        <div class="lyrics-results" aria-label="Fuentes de lyrics encontradas"></div>
        <div class="lyrics-viewer" aria-label="Lyrics seleccionadas"></div>
        <div class="lyrics-manual-card">
        <label>Lyrics manual / LRC<textarea name="manualLyrics" placeholder="[00:12.00] Primera línea
[00:18.50] Segunda linea"></textarea></label>
          <div class="chapter-editor__actions">
            <button class="primary-button" type="button" data-action="lyrics-save-manual">Guardar manual</button>
            <button class="ghost-button" type="button" data-action="lyrics-clear">Limpiar lyrics</button>
          </div>
        </div>
      </section>

      <section class="studio-panel studio-panel--reverb">
        <div class="panel-heading">
          <div>
            <span class="panel-eyebrow">Reverb Studio</span>
            <h3>Ambiente y slowed + reverb</h3>
          </div>
          <div class="chapter-heading-actions">
            <button class="ghost-button ghost-button--compact" type="button" data-action="set-studio-view" data-view="queue">Volver a cola</button>
            <button class="primary-button primary-button--compact reverb-toggle" type="button" data-action="reverb-toggle">Reverb apagado</button>
          </div>
        </div>
        <p class="reverb-status">Activa reverb para la canción actual.</p>
        <label class="setting-toggle-line fixed-reverb-line"><input name="fixedReverbEnabled" type="checkbox"> Usar este reverb en todas las canciones</label>
        <div class="reverb-presets" aria-label="Perfiles de reverb">
          ${reverbPresets.map((preset) => `
            <button type="button" data-action="reverb-preset" data-preset="${preset.id}">
              <strong>${preset.label}</strong>
              <span>${preset.description}</span>
            </button>
          `).join('')}
        </div>
        <div class="reverb-controls">
          <label>Mix / Wet <strong class="reverb-mix-value">28%</strong><input name="reverbMix" type="range" min="0" max="100" step="1" value="28"></label>
          <label>Decay <strong class="reverb-decay-value">2.4s</strong><input name="reverbDecay" type="range" min="0.2" max="8" step="0.1" value="2.4"></label>
          <label>Room <strong class="reverb-room-value">65%</strong><input name="reverbRoom" type="range" min="10" max="100" step="1" value="65"></label>
          <label>Low cut <strong class="reverb-low-value">180Hz</strong><input name="reverbLow" type="range" min="20" max="2000" step="10" value="180"></label>
          <label>High cut <strong class="reverb-high-value">7200Hz</strong><input name="reverbHigh" type="range" min="1000" max="18000" step="100" value="7200"></label>
        </div>

        <div class="spectrum-card">
          <div class="pitch-card__header">
            <span class="panel-eyebrow">Audio Spectrum</span>
            <strong class="spectrum-status">Apagado</strong>
          </div>
          <div class="spectrum-mode-grid" aria-label="Tipos de espectro">
            <button type="button" data-action="spectrum-mode" data-mode="off">Disco</button>
            <button type="button" data-action="spectrum-mode" data-mode="radial">Radial</button>
            <button type="button" data-action="spectrum-mode" data-mode="bars">Bars</button>
            <button type="button" data-action="spectrum-mode" data-mode="waveform">Waveform</button>
            <button type="button" data-action="spectrum-mode" data-mode="pulse">Pulse</button>
            <button type="button" data-action="spectrum-mode" data-mode="particles">Particles</button>
          </div>
          <div class="spectrum-controls">
            <label>Sensibilidad <strong class="spectrum-sensitivity-value">120%</strong><input name="spectrumSensitivity" type="range" min="50" max="220" step="5" value="120"></label>
            <label>Suavizado <strong class="spectrum-smoothing-value">82%</strong><input name="spectrumSmoothing" type="range" min="0" max="95" step="1" value="82"></label>
            <label>Glow <strong class="spectrum-glow-value">80%</strong><input name="spectrumGlow" type="range" min="0" max="140" step="5" value="80"></label>
          </div>
        </div>

        <div class="action-strip action-strip--reverb">
          <button type="button" data-action="reverb-preset" data-preset="slowed-reverb">Preset slowed + reverb</button>
          <button type="button" data-action="reverb-save">Guardar para esta canción</button>
          <button type="button" data-action="reverb-reset">Reset reverb</button>
        </div>
      </section>

      <section class="studio-panel studio-panel--ambient">
        <div class="panel-heading">
          <div>
            <span class="panel-eyebrow">Ambient Mode</span>
            <h3>Ambiente natural y procedural</h3>
          </div>
          <button class="primary-button primary-button--compact ambient-toggle" type="button" data-action="ambient-toggle">Ambiente apagado</button>
        </div>
        <p class="ambient-status" aria-live="polite">Ambiente apagado</p>
        <div class="ambient-presets" aria-label="Perfiles de ambiente">
          ${ambientPresets.map((preset) => `
            <button type="button" data-action="ambient-preset" data-preset="${preset.id}">
              <strong>${preset.label}</strong>
              <span>${preset.description}</span>
            </button>
          `).join('')}
        </div>
        <div class="ambient-controls">
          <label>Preset<select name="ambientPreset">
            <option value="off">Apagado</option>
            ${ambientPresets.map((preset) => `<option value="${preset.id}">${preset.label}</option>`).join('')}
          </select></label>
          <label>Volumen <strong class="ambient-volume-value">18%</strong><input name="ambientVolume" type="range" min="0" max="100" step="1" value="18"></label>
          <label>Intensidad <strong class="ambient-intensity-value">50%</strong><input name="ambientIntensity" type="range" min="0" max="100" step="1" value="50"></label>
          <label class="setting-toggle-line"><input name="ambientSyncPlayback" type="checkbox" checked> Pausar con la música</label>
        </div>
        <p class="ambient-note">Los perfiles de lluvia usan grabaciones naturales CC0 incluidas; el resto se genera localmente. Todo comparte el motor de audio de Reverb.</p>
      </section>
    </div>

    <section class="asset-modal" aria-label="Selector de assets" hidden>
      <div class="asset-modal__panel">
        <header class="asset-modal__header">
          <div>
            <span class="drawer-eyebrow">Assets de Discord</span>
        <h2>Elegí una portada</h2>
          </div>
          <button class="icon-button" type="button" data-action="close-asset-modal">Cerrar</button>
        </header>
        <input class="asset-search" type="search" placeholder="Buscar asset por nombre o key">
        <div class="asset-counter" aria-live="polite"></div>
        <div class="asset-grid"></div>
        <p class="asset-note">Al seleccionar una imagen se aplica automaticamente a la regla activa.</p>
      </div>
    </section>
  </section>
`;

shadow.append(style, card);
document.body.append(host);

const title = card.querySelector<HTMLElement>('.portrait-card__title');
const artist = card.querySelector<HTMLElement>('.portrait-card__artist');
const status = card.querySelector<HTMLElement>('.portrait-card__status');
const image = card.querySelector<HTMLImageElement>('.portrait-card__image');
const toggleButton = card.querySelector<HTMLButtonElement>('[data-action="toggle-panel"]');
const pageBackdrop = card.querySelector<HTMLElement>('.portrait-page-backdrop');
const drawer = card.querySelector<HTMLElement>('.portrait-drawer');
const discImage = card.querySelector<HTMLImageElement>('.disc-image');
const nowTitle = card.querySelector<HTMLElement>('.now-title');
const nowArtist = card.querySelector<HTMLElement>('.now-artist');
const playerNowCover = card.querySelector<HTMLElement>('.player-now-cover');
const playerNowTitle = card.querySelector<HTMLElement>('.player-now-title');
const playerNowArtist = card.querySelector<HTMLElement>('.player-now-artist');
const timelineCurrent = card.querySelector<HTMLElement>('.player-timeline__time--current');
const timelineDuration = card.querySelector<HTMLElement>('.player-timeline__time--duration');
const timelineFill = card.querySelector<HTMLElement>('.player-timeline__fill');
const timelineInput = card.querySelector<HTMLInputElement>('.player-timeline__input');
const timelineTicks = card.querySelector<HTMLElement>('.player-timeline__ticks');
const timelineBar = card.querySelector<HTMLElement>('.player-timeline__bar');
const pitchSlider = card.querySelector<HTMLInputElement>('.pitch-slider');
const pitchValue = card.querySelector<HTMLElement>('.pitch-value');
const previewTitle = card.querySelector<HTMLElement>('.preview-title');
const previewState = card.querySelector<HTMLElement>('.preview-state');
const previewDot = card.querySelector<HTMLElement>('.discord-preview .preview-dot');
const richMiniTitle = card.querySelector<HTMLElement>('.rich-mini-title');
const richMiniState = card.querySelector<HTMLElement>('.rich-mini-state');
const richMiniDot = card.querySelector<HTMLElement>('.rich-mini-preview .preview-dot');
const scopeInput = card.querySelector<HTMLSelectElement>('select[name="scope"]');
const richTitleInput = card.querySelector<HTMLInputElement>('input[name="richTitle"]');
const richArtistInput = card.querySelector<HTMLInputElement>('input[name="richArtist"]');
const richStatusInput = card.querySelector<HTMLInputElement>('input[name="richStatus"]');
const themeColorInput = card.querySelector<HTMLInputElement>('input[name="themeColor"]');
const themePresetInput = card.querySelector<HTMLSelectElement>('select[name="themePreset"]');
const backgroundModeInput = card.querySelector<HTMLSelectElement>('select[name="backgroundMode"]');
const presenceNamesInput = card.querySelector<HTMLTextAreaElement>('textarea[name="presenceNames"]');
const volumeSlider = card.querySelector<HTMLInputElement>('input[name="volumeUi"]');
const volumeValue = card.querySelector<HTMLElement>('.volume-value');
const nowPitchState = card.querySelector<HTMLElement>('.now-pitch-state');
const nowReverbState = card.querySelector<HTMLElement>('.now-reverb-state');
const formMessage = card.querySelector<HTMLElement>('.form-message');
const quickAssets = card.querySelector<HTMLElement>('.quick-assets');
const assetGrid = card.querySelector<HTMLElement>('.asset-grid');
const assetSearch = card.querySelector<HTMLInputElement>('.asset-search');
const assetCounter = card.querySelector<HTMLElement>('.asset-counter');
const assetModal = card.querySelector<HTMLElement>('.asset-modal');
const queueList = card.querySelector<HTMLElement>('.queue-list');
const playlistStrip = card.querySelector<HTMLElement>('.playlist-strip');
const queueHeading = card.querySelector<HTMLElement>('.queue-heading');
const queueCount = card.querySelector<HTMLElement>('.queue-count');
const portraitFilterButton = card.querySelector<HTMLButtonElement>('[data-action="filter-portrait"]');
const unassignedFilterButton = card.querySelector<HTMLButtonElement>('[data-action="filter-unassigned"]');
const chapterStatus = card.querySelector<HTMLElement>('.chapter-status');
const chapterTimeline = card.querySelector<HTMLElement>('.chapter-timeline');
const chapterInspector = card.querySelector<HTMLElement>('.chapter-inspector');
const chapterLoopStatus = card.querySelector<HTMLElement>('.chapter-loop-status');
const chapterLoopPicks = card.querySelector<HTMLElement>('.chapter-loop-picks');
const chapterList = card.querySelector<HTMLElement>('.chapter-list');
const chapterTitleInput = card.querySelector<HTMLInputElement>('input[name="chapterTitle"]');
const chapterStartInput = card.querySelector<HTMLInputElement>('input[name="chapterStart"]');
const loopStartInput = card.querySelector<HTMLInputElement>('input[name="loopStart"]');
const loopEndInput = card.querySelector<HTMLInputElement>('input[name="loopEnd"]');
const lyricsStatus = card.querySelector<HTMLElement>('.lyrics-status');
const lyricsRecognitionEl = card.querySelector<HTMLElement>('.lyrics-recognition');
const lyricsRecognizeButton = card.querySelector<HTMLButtonElement>('.lyrics-recognize-button');
const lyricsResultsEl = card.querySelector<HTMLElement>('.lyrics-results');
const lyricsViewer = card.querySelector<HTMLElement>('.lyrics-viewer');
const manualLyricsInput = card.querySelector<HTMLTextAreaElement>('textarea[name="manualLyrics"]');
const reverbStatus = card.querySelector<HTMLElement>('.reverb-status');
const reverbToggles = card.querySelectorAll<HTMLButtonElement>('[data-action="reverb-toggle"]');
const reverbMixInput = card.querySelector<HTMLInputElement>('input[name="reverbMix"]');
const reverbDecayInput = card.querySelector<HTMLInputElement>('input[name="reverbDecay"]');
const reverbRoomInput = card.querySelector<HTMLInputElement>('input[name="reverbRoom"]');
const reverbLowInput = card.querySelector<HTMLInputElement>('input[name="reverbLow"]');
const reverbHighInput = card.querySelector<HTMLInputElement>('input[name="reverbHigh"]');
const reverbMixValue = card.querySelector<HTMLElement>('.reverb-mix-value');
const reverbDecayValue = card.querySelector<HTMLElement>('.reverb-decay-value');
const reverbRoomValue = card.querySelector<HTMLElement>('.reverb-room-value');
const reverbLowValue = card.querySelector<HTMLElement>('.reverb-low-value');
const reverbHighValue = card.querySelector<HTMLElement>('.reverb-high-value');
const reverbProfileButtons = card.querySelectorAll<HTMLButtonElement>('[data-action="reverb-preset"]');
const ambientStatus = card.querySelector<HTMLElement>('.ambient-status');
const ambientToggle = card.querySelector<HTMLButtonElement>('.ambient-toggle');
const ambientPresetInput = card.querySelector<HTMLSelectElement>('select[name="ambientPreset"]');
const ambientVolumeInput = card.querySelector<HTMLInputElement>('input[name="ambientVolume"]');
const ambientIntensityInput = card.querySelector<HTMLInputElement>('input[name="ambientIntensity"]');
const ambientSyncPlaybackInput = card.querySelector<HTMLInputElement>('input[name="ambientSyncPlayback"]');
const ambientVolumeValue = card.querySelector<HTMLElement>('.ambient-volume-value');
const ambientIntensityValue = card.querySelector<HTMLElement>('.ambient-intensity-value');
const ambientPresetButtons = card.querySelectorAll<HTMLButtonElement>('[data-action="ambient-preset"]');
const discWrap = card.querySelector<HTMLElement>('.disc-wrap');
const spectrumCanvas = card.querySelector<HTMLCanvasElement>('.spectrum-canvas');
const spectrumStatus = card.querySelector<HTMLElement>('.spectrum-status');
const spectrumPillLabel = card.querySelector<HTMLElement>('.spectrum-pill-label');
const spectrumTogglePill = card.querySelector<HTMLButtonElement>('.spectrum-toggle-pill');
const spectrumModeButtons = card.querySelectorAll<HTMLButtonElement>('[data-action="spectrum-mode"]');
const spectrumSensitivityInput = card.querySelector<HTMLInputElement>('input[name="spectrumSensitivity"]');
const spectrumSmoothingInput = card.querySelector<HTMLInputElement>('input[name="spectrumSmoothing"]');
const spectrumGlowInput = card.querySelector<HTMLInputElement>('input[name="spectrumGlow"]');
const spectrumSensitivityValue = card.querySelector<HTMLElement>('.spectrum-sensitivity-value');
const spectrumSmoothingValue = card.querySelector<HTMLElement>('.spectrum-smoothing-value');
const spectrumGlowValue = card.querySelector<HTMLElement>('.spectrum-glow-value');
const studioViewButtons = card.querySelectorAll<HTMLButtonElement>('[data-action="set-studio-view"]');

let currentTrackId = '';
let currentTrack: TrackSnapshot | undefined;
let assignments: PortraitAssignment[] = [];
let discordAssets: DiscordAsset[] = [];
let nativeStatus: NativeStatus = 'disconnected';
let sentStoppedState = false;
let selectedPlaylist = '';
let studioView: StudioView = 'player';
let saveVersion = 0;
let queueFilter: 'all' | 'portrait' | 'unassigned' = 'all';
let softRefreshTimer: number | undefined;
let ignoreStorageUntil = 0;
let mediaRefreshTimer: number | undefined;
let publishRequestId = 0;

const HEARTBEAT_INTERVAL_MS = 10_000;
const RECENT_ASSET_KEYS_KEY = 'recentDiscordAssetKeys';
const RECENT_ASSET_LIMIT = 24;
const PITCH_SETTINGS_KEY = 'trackPitchSettings';
const CUSTOM_CHAPTERS_KEY = 'trackCustomChapters';
const CHAPTER_LOOPS_KEY = 'trackChapterLoops';
const REVERB_SETTINGS_KEY = 'trackReverbSettings';
const AMBIENT_SETTING_KEY = 'ambientSetting';
const SAVED_LYRICS_KEY = 'trackSavedLyrics';
const RECOGNITION_ALIASES_KEY = 'trackRecognitionAliases';
const SPECTRUM_SETTINGS_KEY = 'audioSpectrumSettings';
const EXPERIENCE_SETTINGS_KEY = 'experienceSettings';
let recentAssetKeys: string[] = [];
let pitchSettings: Record<string, VinylPitchSetting> = {};
let customChapters: Record<string, ChapterSegment[]> = {};
let chapterLoops: Record<string, ChapterLoopSetting> = {};
let reverbSettings: Record<string, ReverbSetting> = {};
let ambientSetting: AmbientSetting = defaultAmbientSetting();
let spectrumSetting: SpectrumSetting = { enabled: false, mode: 'radial', sensitivity: 1.2, smoothing: 0.82, glow: 0.8, updatedAt: new Date().toISOString() };
let experienceSettings: ExperienceSettings = defaultExperienceSettings();
let sessionRandomPortrait = emptyRandomPortraitSession();
let sessionRandomTitle = '';
let sessionRandomTitleTrackId = '';
let lastQueueMarkup = '';
let savedLyrics: Record<string, SavedLyrics> = {};
let recognitionAliases: Record<string, RecognitionAlias> = {};
let provisionalRecognition: { match: RecognitionMatch; cacheKey: string; trackId: string } | undefined;
let recognitionState: 'idle' | 'capturing' | 'recognizing' = 'idle';
let recognitionStatus = '';
let lyricsLookupTrack: TrackSnapshot | undefined;
let lyricsResults: LyricsResult[] = [];
let lyricsSearchState: 'idle' | 'loading' | 'error' = 'idle';
let activeLyricsLines: LyricsLine[] = [];
let lyricsFrame: number | undefined;
let lastActiveLyricsLineIndex = -2;
let reverbSaveTimer: number | undefined;
let ambientSaveTimer: number | undefined;
let experienceSaveTimer: number | undefined;
let spectrumFrame: number | undefined;
let spectrumData: Uint8Array<ArrayBuffer> | undefined;
let spectrumTimeData: Uint8Array<ArrayBuffer> | undefined;
let activeChapters: ChapterSegment[] = [];
let editingChapterId = '';
let chapterFetchToken = 0;
let lastActiveChapterIndex = -1;
let selectedChapterId = '';
let openChapterMenuId = '';
let loopStartChapterId = '';
let loopEndChapterId = '';
let chapterRangePickMode: 'idle' | 'start' | 'end' = 'idle';
let chapterLoopFrame: number | undefined;

const statusLabels: Record<NativeStatus, string> = {
  disconnected: 'Discord desconectado',
  connecting: 'Conectando con Discord',
  connected: 'Discord conectado',
  error: 'Instala o revisa el companion',
};

const escapeText = (value: string): string =>
  value.replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  })[character]!);

const escapeAttribute = escapeText;

const setMessage = (message: string, success = false): void => {
  if (!formMessage) return;
  formMessage.textContent = message;
  formMessage.dataset.success = String(success);
};

const setStudioView = (view: StudioView): void => {
  studioView = view;
  card.dataset.studioView = view;
  discWrap?.classList.toggle('portrait-player-disc--compact', view !== 'player');
  studioViewButtons.forEach((button) => {
    button.classList.toggle('is-active', button.dataset.view === view);
  });
  if (view === 'chapters') {
    renderChapterExtras();
    syncChapterProgress();
  }
  if (view === 'portraits') renderAssets();
  if (view === 'rich') {
    hydrateRichForm();
    renderPreview();
  }
  if (view === 'lyrics') {
    renderLyricsStudio();
    startLyricsTicker();
  } else {
    stopLyricsTicker();
  }
  if (view === 'reverb') renderReverbUi();
  if (view === 'ambient') renderAmbientUi();
  renderPlayerTimeline();
};

const assignedPortrait = (): PortraitAssignment | undefined =>
  currentTrack ? resolvePortrait(currentTrack, assignments) : assignments.find((assignment) => assignment.scope === 'fallback');

const randomPortraitForCurrentTrack = (): PortraitAssignment | undefined => {
  if (!currentTrack) return undefined;
  sessionRandomPortrait = resolveRandomPortraitSession({
    trackId: currentTrack.id,
    enabled: experienceSettings.randomPortrait.enabled,
    overrideAssigned: experienceSettings.randomPortrait.overrideAssigned,
    assignedPortrait: assignedPortrait(),
    candidates: visibleDiscordAssetEntries().map((entry) => ({
      imageUrl: entry.previewUrl,
      assetKey: entry.asset.key,
    })),
    previous: sessionRandomPortrait,
  });
  return sessionRandomPortrait.portrait;
};

const currentPortrait = (): PortraitAssignment | undefined =>
  randomPortraitForCurrentTrack() ?? assignedPortrait();

const currentKeyForScope = (scope: PortraitAssignment['scope']): string | undefined => {
  if (scope === 'fallback') return 'default';
  if (!currentTrack) return undefined;
  if (scope === 'track') return currentTrack.id;
  if (scope === 'artist') return currentTrack.artist;
  if (scope === 'album') return currentTrack.album;
  return undefined;
};

const scopedAssignment = (): PortraitAssignment | undefined => {
  const scope = (scopeInput?.value ?? 'track') as PortraitAssignment['scope'];
  const key = currentKeyForScope(scope);
  return key
    ? assignments.find((assignment) => assignment.scope === scope && assignment.key.toLocaleLowerCase() === key.toLocaleLowerCase())
    : undefined;
};

const visibleDiscordAssetEntries = (): AssetEntry[] =>
  discordAssets
    .map((asset, index) => ({ asset, index, previewUrl: previewUrlForDiscordAsset(asset) }))
    .filter((entry): entry is AssetEntry => Boolean(entry.previewUrl));

const sanitizeRecentAssetKeys = (value: unknown): string[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0))]
      .slice(0, RECENT_ASSET_LIMIT)
    : [];

const sanitizePitchSettings = (value: unknown): Record<string, VinylPitchSetting> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).filter(([, setting]) =>
      setting
      && typeof setting === 'object'
      && typeof (setting as VinylPitchSetting).percent === 'number'
      && typeof (setting as VinylPitchSetting).playbackRate === 'number'
      && typeof (setting as VinylPitchSetting).updatedAt === 'string'))
    : {};

const sanitizeChapterSets = (value: unknown): Record<string, ChapterSegment[]> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const entries: Array<[string, ChapterSegment[]]> = [];
  for (const [videoId, chapters] of Object.entries(value)) {
    if (!Array.isArray(chapters)) continue;
    const parsed = chapters.filter((chapter): chapter is ChapterSegment =>
      chapter
      && typeof chapter === 'object'
      && typeof chapter.id === 'string'
      && typeof chapter.title === 'string'
      && typeof chapter.startMs === 'number'
      && typeof chapter.source === 'string');
    if (parsed.length > 0) entries.push([videoId, parsed]);
  }
  return Object.fromEntries(entries);
};

const sanitizeChapterLoops = (value: unknown): Record<string, ChapterLoopSetting> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const entries: Array<[string, ChapterLoopSetting]> = [];
  for (const [videoId, loop] of Object.entries(value)) {
    if (!loop || typeof loop !== 'object') continue;
    const candidate = loop as Partial<ChapterLoopSetting>;
    if (
      typeof candidate.startMs !== 'number'
      || typeof candidate.endMs !== 'number'
      || candidate.endMs <= candidate.startMs
      || typeof candidate.label !== 'string'
    ) continue;
    entries.push([videoId, {
      startMs: candidate.startMs,
      endMs: candidate.endMs,
      label: candidate.label,
      enabled: candidate.enabled !== false,
      updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : new Date().toISOString(),
      startChapterId: typeof candidate.startChapterId === 'string' ? candidate.startChapterId : undefined,
      endChapterId: typeof candidate.endChapterId === 'string' ? candidate.endChapterId : undefined,
    }]);
  }
  return Object.fromEntries(entries);
};

const sanitizeReverbSettings = (value: unknown): Record<string, ReverbSetting> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const entries: Array<[string, ReverbSetting]> = [];
  for (const [trackId, setting] of Object.entries(value)) {
    if (!setting || typeof setting !== 'object') continue;
    const candidate = setting as Partial<ReverbSetting>;
    if (
      typeof candidate.enabled !== 'boolean'
      || typeof candidate.mix !== 'number'
      || typeof candidate.decay !== 'number'
      || typeof candidate.roomSize !== 'number'
      || typeof candidate.lowCutHz !== 'number'
      || typeof candidate.highCutHz !== 'number'
    ) continue;
    entries.push([trackId, {
      enabled: candidate.enabled,
      mix: candidate.mix,
      decay: candidate.decay,
      roomSize: candidate.roomSize,
      lowCutHz: candidate.lowCutHz,
      highCutHz: candidate.highCutHz,
      preset: candidate.preset,
      updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : new Date().toISOString(),
    }]);
  }
  return Object.fromEntries(entries);
};


const defaultSpectrumSetting = (): SpectrumSetting => ({
  enabled: false,
  mode: 'radial',
  sensitivity: 1.2,
  smoothing: 0.82,
  glow: 0.8,
  updatedAt: new Date().toISOString(),
});

const sanitizeSpectrumSetting = (value: unknown): SpectrumSetting => {
  const fallback = defaultSpectrumSetting();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fallback;
  const candidate = value as Partial<SpectrumSetting>;
  const modes: SpectrumMode[] = ['off', 'radial', 'bars', 'waveform', 'pulse', 'particles'];
  const mode = modes.includes(candidate.mode as SpectrumMode) ? candidate.mode as SpectrumMode : fallback.mode;
  return {
    enabled: typeof candidate.enabled === 'boolean' ? candidate.enabled && mode !== 'off' : fallback.enabled,
    mode,
    sensitivity: typeof candidate.sensitivity === 'number' ? Math.max(0.5, Math.min(2.2, candidate.sensitivity)) : fallback.sensitivity,
    smoothing: typeof candidate.smoothing === 'number' ? Math.max(0, Math.min(0.95, candidate.smoothing)) : fallback.smoothing,
    glow: typeof candidate.glow === 'number' ? Math.max(0, Math.min(1.4, candidate.glow)) : fallback.glow,
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : new Date().toISOString(),
  };
};

const sanitizeSavedLyrics = (value: unknown): Record<string, SavedLyrics> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const entries: Array<[string, SavedLyrics]> = [];
  for (const [trackId, lyrics] of Object.entries(value)) {
    if (!lyrics || typeof lyrics !== 'object') continue;
    const candidate = lyrics as Partial<SavedLyrics>;
    if (
      typeof candidate.trackId !== 'string'
      || typeof candidate.provider !== 'string'
      || typeof candidate.providerName !== 'string'
      || typeof candidate.title !== 'string'
      || typeof candidate.artist !== 'string'
      || typeof candidate.kind !== 'string'
      || typeof candidate.plainLyrics !== 'string'
      || typeof candidate.offsetMs !== 'number'
    ) continue;
    entries.push([trackId, {
      trackId: candidate.trackId,
      provider: candidate.provider,
      providerName: candidate.providerName,
      title: candidate.title,
      artist: candidate.artist,
      kind: candidate.kind,
      plainLyrics: candidate.plainLyrics,
      syncedLyrics: typeof candidate.syncedLyrics === 'string' ? candidate.syncedLyrics : undefined,
      offsetMs: candidate.offsetMs,
      savedAt: typeof candidate.savedAt === 'string' ? candidate.savedAt : new Date().toISOString(),
    } as SavedLyrics]);
  }
  return Object.fromEntries(entries);
};

const recentRank = (assetKey: string): number => {
  const index = recentAssetKeys.indexOf(assetKey);
  return index < 0 ? Number.MAX_SAFE_INTEGER : index;
};

const selectedAssetKey = (): string | undefined =>
  scopedAssignment()?.discordImage?.kind === 'asset'
    ? scopedAssignment()?.discordImage?.value
    : currentPortrait()?.discordImage?.kind === 'asset'
      ? currentPortrait()?.discordImage?.value
      : undefined;

const orderAssetEntries = (entries: AssetEntry[]): AssetEntry[] => {
  const selectedKey = selectedAssetKey();
  return [...entries].sort((left, right) => {
    if (selectedKey) {
      if (left.asset.key === selectedKey) return -1;
      if (right.asset.key === selectedKey) return 1;
    }
    const rankDelta = recentRank(left.asset.key) - recentRank(right.asset.key);
    if (rankDelta !== 0) return rankDelta;
    return (left.asset.name ?? left.asset.key).localeCompare(right.asset.name ?? right.asset.key);
  });
};

const rememberRecentAsset = async (assetKey: string): Promise<void> => {
  recentAssetKeys = [assetKey, ...recentAssetKeys.filter((key) => key !== assetKey)]
    .slice(0, RECENT_ASSET_LIMIT);
  renderAssets();
  await chrome.storage.local.set({ [RECENT_ASSET_KEYS_KEY]: recentAssetKeys });
};

const richPayloadFromForm = (): PortraitAssignment['richPresence'] => ({
  title: richTitleInput?.value.trim() || undefined,
  artist: richArtistInput?.value.trim() || undefined,
  status: richStatusInput?.value.trim() || undefined,
  showTitle: card.querySelector<HTMLInputElement>('input[name="showTitle"]')?.checked ?? true,
  showArtist: card.querySelector<HTMLInputElement>('input[name="showArtist"]')?.checked ?? true,
  showAlbum: card.querySelector<HTMLInputElement>('input[name="showAlbum"]')?.checked ?? false,
  showTime: card.querySelector<HTMLInputElement>('input[name="showTime"]')?.checked ?? true,
  showStatus: card.querySelector<HTMLInputElement>('input[name="showStatus"]')?.checked ?? true,
});

const themePayloadFromForm = (): PortraitAssignment['theme'] => ({
  mode: 'manual',
  color: themePresetById(experienceSettings.themePreset).color,
});

const setCheckbox = (name: string, checked: boolean): void => {
  const input = card.querySelector<HTMLInputElement>(`input[name="${name}"]`);
  if (input) input.checked = checked;
};

const hydrateExperienceSettingsForm = (): void => {
  if (themePresetInput) themePresetInput.value = experienceSettings.themePreset;
  if (backgroundModeInput) backgroundModeInput.value = experienceSettings.backgroundMode;
  if (presenceNamesInput) presenceNamesInput.value = experienceSettings.presence.names.join('\n');
  if (volumeSlider) volumeSlider.value = String(experienceSettings.volumeUi);
  if (volumeValue) volumeValue.textContent = `${Math.round(experienceSettings.volumeUi)}%`;
  setCheckbox('randomPortraitEnabled', experienceSettings.randomPortrait.enabled);
  setCheckbox('randomPortraitOverride', experienceSettings.randomPortrait.overrideAssigned);
  setCheckbox('presenceLinkEnabled', experienceSettings.presence.linkEnabled);
  setCheckbox('presenceRandomTitle', experienceSettings.presence.randomTitleEnabled);
  setCheckbox('fixedPitchEnabled', experienceSettings.fixedAudio.pitchEnabled);
  setCheckbox('fixedReverbEnabled', experienceSettings.fixedAudio.reverbEnabled);
};

const persistExperienceSettings = async (next: ExperienceSettings): Promise<void> => {
  experienceSettings = sanitizeExperienceSettings(next);
  await chrome.storage.local.set({ [EXPERIENCE_SETTINGS_KEY]: experienceSettings });
  hydrateExperienceSettingsForm();
  updateTheme();
  renderPortraitUi();
};

const updateExperienceSettingsFromForm = (): void => {
  const names = presenceNamesInput?.value
    .split(/\r?\n/)
    .map((name) => name.trim())
    .filter(Boolean) ?? experienceSettings.presence.names;
  const next: ExperienceSettings = {
    ...experienceSettings,
    themePreset: (themePresetInput?.value ?? experienceSettings.themePreset) as ExperienceSettings['themePreset'],
    backgroundMode: (backgroundModeInput?.value ?? experienceSettings.backgroundMode) as ExperienceSettings['backgroundMode'],
    randomPortrait: {
      enabled: card.querySelector<HTMLInputElement>('input[name="randomPortraitEnabled"]')?.checked ?? false,
      overrideAssigned: card.querySelector<HTMLInputElement>('input[name="randomPortraitOverride"]')?.checked ?? false,
    },
    presence: {
      linkEnabled: card.querySelector<HTMLInputElement>('input[name="presenceLinkEnabled"]')?.checked ?? true,
      randomTitleEnabled: card.querySelector<HTMLInputElement>('input[name="presenceRandomTitle"]')?.checked ?? false,
      names,
    },
    fixedAudio: {
      ...experienceSettings.fixedAudio,
      pitchEnabled: card.querySelector<HTMLInputElement>('input[name="fixedPitchEnabled"]')?.checked ?? false,
      pitchPercent: Number(pitchSlider?.value ?? experienceSettings.fixedAudio.pitchPercent),
      reverbEnabled: card.querySelector<HTMLInputElement>('input[name="fixedReverbEnabled"]')?.checked ?? false,
      reverb: {
        ...readReverbForm({ enabled: card.querySelector<HTMLInputElement>('input[name="fixedReverbEnabled"]')?.checked ?? false }),
      },
    },
    volumeUi: Number(volumeSlider?.value ?? experienceSettings.volumeUi),
  };
  void persistExperienceSettings(next);
};

const scheduleExperienceSettingsSave = (): void => {
  window.clearTimeout(experienceSaveTimer);
  experienceSaveTimer = window.setTimeout(updateExperienceSettingsFromForm, 140);
};

const hydrateRichForm = (): void => {
  const assignment = scopedAssignment() ?? currentPortrait();
  const rich = assignment?.richPresence;
  if (richTitleInput) richTitleInput.value = rich?.title ?? '';
  if (richArtistInput) richArtistInput.value = rich?.artist ?? '';
  if (richStatusInput) richStatusInput.value = rich?.status ?? '';
  setCheckbox('showTitle', rich?.showTitle ?? true);
  setCheckbox('showArtist', rich?.showArtist ?? true);
  setCheckbox('showAlbum', rich?.showAlbum ?? false);
  setCheckbox('showTime', rich?.showTime ?? true);
  setCheckbox('showStatus', rich?.showStatus ?? true);

  hydrateExperienceSettingsForm();
};

const updateTheme = (): void => {
  const preset = themePresetById(experienceSettings.themePreset);
  const accent = preset.color;
  card.style.setProperty('--portrait-accent', accent);
  card.style.setProperty('--portrait-accent-2', preset.secondary);
  card.style.setProperty('--portrait-accent-soft', `${accent}33`);
  card.dataset.backgroundMode = experienceSettings.backgroundMode;
  if (themeColorInput) themeColorInput.value = accent;
};

const currentPitchPercent = (): number =>
  experienceSettings.fixedAudio.pitchEnabled
    ? experienceSettings.fixedAudio.pitchPercent
    : currentTrack ? pitchSettings[currentTrack.id]?.percent ?? 0 : 0;

const applyPitchPercent = (percent: number, persist = false): void => {
  if (pitchSlider) pitchSlider.value = String(percent);
  if (pitchValue) pitchValue.textContent = `${percent > 0 ? '+' : ''}${percent.toFixed(percent % 1 === 0 ? 0 : 2)}%`;
  const video = findActivePlaybackVideo();
  if (video) applyVinylPitchToVideo(video, percent);
  if (!persist) return;
  if (experienceSettings.fixedAudio.pitchEnabled) {
    void persistExperienceSettings({
      ...experienceSettings,
      fixedAudio: { ...experienceSettings.fixedAudio, pitchPercent: percent },
    });
    return;
  }
  if (!currentTrack) return;
  pitchSettings = {
    ...pitchSettings,
    [currentTrack.id]: createVinylPitchSetting(percent),
  };
  void chrome.storage.local.set({ [PITCH_SETTINGS_KEY]: pitchSettings });
};

const renderPitchUi = (): void => {
  applyPitchPercent(currentPitchPercent(), false);
  setCheckbox('fixedPitchEnabled', experienceSettings.fixedAudio.pitchEnabled);
  renderAudioStateUi();
};

const applyVolumeUi = (value: number, persist = false): void => {
  const uiValue = Math.max(0, Math.min(100, value));
  const video = findActivePlaybackVideo();
  if (video) video.volume = uiVolumeToMediaVolume(uiValue);
  if (volumeSlider) volumeSlider.value = String(uiValue);
  volumeSlider?.style.setProperty('--range-progress', rangeProgressPercent(uiValue));
  if (volumeValue) volumeValue.textContent = `${Math.round(uiValue)}%`;
  if (!persist) return;
  void persistExperienceSettings({ ...experienceSettings, volumeUi: uiValue });
};

const renderAudioStateUi = (): void => {
  const pitch = currentPitchPercent();
  const reverbEnabled = currentReverbSetting().enabled;
  if (nowPitchState) nowPitchState.textContent = audioStatusLabel(pitch, false);
  if (nowReverbState) nowReverbState.textContent = reverbEnabled ? 'On' : 'Off';
};

const activeChapterIndex = (): number => {
  const positionMs = currentTrack?.positionMs ?? 0;
  return findActiveChapterIndex(activeChapters, positionMs);
};

const currentDurationMs = (): number | undefined => {
  const video = findActivePlaybackVideo();
  if (video && Number.isFinite(video.duration) && video.duration > 0) return Math.round(video.duration * 1000);
  const lastChapter = activeChapters[activeChapters.length - 1];
  return currentTrack?.durationMs ?? lastChapter?.endMs;
};

const renderPlayerTimeline = (): void => {
  const video = findActivePlaybackVideo();
  const positionMs = video && Number.isFinite(video.currentTime)
    ? Math.max(0, Math.round(video.currentTime * 1000))
    : currentTrack?.positionMs ?? 0;
  const durationMs = currentDurationMs();
  const progress = durationMs ? Math.max(0, Math.min(100, (positionMs / durationMs) * 100)) : 0;
  if (timelineCurrent) timelineCurrent.textContent = formatChapterTimestamp(positionMs);
  if (timelineDuration) timelineDuration.textContent = durationMs ? formatChapterTimestamp(durationMs) : '--:--';
  if (timelineFill) timelineFill.style.width = `${progress}%`;
  if (timelineInput) timelineInput.value = String(progress);
  if (timelineBar) timelineBar.setAttribute('aria-valuenow', String(Math.round(progress)));
  renderPlayerTimelineTicks(durationMs);
};

const currentChapterLoop = (): ChapterLoopSetting | undefined =>
  currentTrack ? chapterLoops[currentTrack.id] : undefined;

const selectedChapter = (): ChapterSegment | undefined =>
  activeChapters.find((chapter) => chapter.id === selectedChapterId)
  ?? activeChapters[activeChapterIndex()]
  ?? activeChapters[0];

const updateChapterTimelineActive = (activeIndex: number): void => {
  chapterTimeline?.querySelectorAll<HTMLElement>('.chapter-timeline__mark').forEach((mark, index) => {
    mark.classList.toggle('is-active', index === activeIndex);
  });
};

const renderChapterTimeline = (): void => {
  if (!chapterTimeline) return;
  const durationMs = currentDurationMs();
  if (!durationMs || activeChapters.length === 0) {
    chapterTimeline.innerHTML = '<div class="chapter-timeline__empty empty-state-card empty-state-card--compact"><strong>Timeline sin capítulos</strong><span>Agregá capítulos personalizados para crear marcas, loops y rangos.</span></div>';
    return;
  }
  const loop = currentChapterLoop();
  const loopStart = loop ? Math.max(0, Math.min(100, (loop.startMs / durationMs) * 100)) : 0;
  const loopEnd = loop ? Math.max(loopStart, Math.min(100, (loop.endMs / durationMs) * 100)) : 0;
  const currentIndex = activeChapterIndex();
  chapterTimeline.innerHTML = `
    <div class="chapter-timeline__track">
      ${loop ? `<span class="chapter-timeline__loop" style="left:${loopStart}%;width:${loopEnd - loopStart}%"></span>` : ''}
      ${activeChapters.map((chapter, index) => {
        const left = Math.max(0, Math.min(100, (chapter.startMs / durationMs) * 100));
        return `<button class="chapter-timeline__mark ${index === currentIndex ? 'is-active' : ''}" type="button" data-action="seek-chapter" data-id="${escapeAttribute(chapter.id)}" style="left:${left}%" title="${escapeAttribute(`${formatChapterTimestamp(chapter.startMs)} · ${chapter.title}`)}"></button>`;
      }).join('')}
    </div>
  `;
};

const renderChapterLoopUi = (): void => {
  const loop = currentChapterLoop();
  if (chapterLoopStatus) {
    chapterLoopStatus.textContent = chapterRangePickMode === 'start'
    ? 'Elegí inicio'
      : chapterRangePickMode === 'end'
    ? 'Elegí fin'
        : loop
          ? `${formatChapterTimestamp(loop.startMs)} -> ${formatChapterTimestamp(loop.endMs)}`
          : 'Loop apagado';
  }
  const start = activeChapters.find((chapter) => chapter.id === loopStartChapterId);
  const end = activeChapters.find((chapter) => chapter.id === loopEndChapterId);
  if (chapterLoopPicks) {
    chapterLoopPicks.classList.toggle('is-picking', chapterRangePickMode !== 'idle');
    chapterLoopPicks.textContent = chapterRangePickMode === 'start'
    ? 'Modo visual: elegí el primer capítulo del rango.'
      : chapterRangePickMode === 'end'
    ? `Inicio: ${start?.title ?? '-'} - ahora elegí el capítulo final.`
        : `Inicio: ${start?.title ?? '-'} - Fin: ${end?.title ?? '-'}`;
  }
};

const renderChapterInspector = (): void => {
  if (!chapterInspector) return;
  const chapter = selectedChapter();
  if (!chapter) {
    chapterInspector.innerHTML = `
      <div class="chapter-inspector__empty">
        <span class="panel-eyebrow">Inspector</span>
        <strong>Seleccion? un chapter</strong>
        <p>Elegí un segmento para ver duración, acciones de loop y edición.</p>
      </div>
    `;
    return;
  }
  const endMs = chapter.endMs ?? currentDurationMs();
  const durationLabel = endMs && endMs > chapter.startMs
    ? formatChapterTimestamp(endMs - chapter.startMs)
    : 'Sin fin';
  chapterInspector.innerHTML = `
    <div class="chapter-inspector__header">
      <span class="panel-eyebrow">Chapter seleccionado</span>
      <strong>${escapeText(chapter.title)}</strong>
      <small>${escapeText(chapter.source)} · ${formatChapterTimestamp(chapter.startMs)} → ${endMs ? formatChapterTimestamp(endMs) : '-'}</small>
    </div>
    <div class="chapter-inspector__meta">
      <span><b>Inicio</b>${formatChapterTimestamp(chapter.startMs)}</span>
      <span><b>Duración</b>${durationLabel}</span>
    </div>
    <div class="chapter-inspector__actions">
      <button class="primary-button" type="button" data-action="seek-selected-chapter">Reproducir</button>
      <button class="ghost-button" type="button" data-action="loop-selected-chapter">Loop este</button>
      <button class="ghost-button" type="button" data-action="set-selected-loop-start">Usar inicio</button>
      <button class="ghost-button" type="button" data-action="set-selected-loop-end">Usar fin</button>
      <button class="ghost-button" type="button" data-action="edit-selected-chapter">Editar copia</button>
      ${chapter.source === 'custom' ? '<button class="ghost-button ghost-button--danger" type="button" data-action="delete-selected-chapter">Borrar</button>' : ''}
    </div>
  `;
};

const renderChapterExtras = (): void => {
  renderChapterTimeline();
  renderChapterLoopUi();
  renderChapterInspector();
};

const syncChapterProgress = (video = findActivePlaybackVideo()): void => {
  if (!currentTrack || !chapterList || !video || activeChapters.length === 0) return;
  const positionMs = Math.max(0, Math.round(video.currentTime * 1000));
  const nextIndex = findActiveChapterIndex(activeChapters, positionMs);
  currentTrack = { ...currentTrack, positionMs };
  if (nextIndex === lastActiveChapterIndex) return;
  lastActiveChapterIndex = nextIndex;
  chapterList.querySelectorAll<HTMLElement>('.chapter-row').forEach((row, index) => {
    row.classList.toggle('is-active', index === nextIndex);
  });
  updateChapterTimelineActive(nextIndex);
  renderPlayerTimeline();
  renderPreview();
  if (studioView === 'lyrics') renderLyricsStudio();
  renderPlayerLyricsSatellites();
  void sendPresenceHeartbeat();
  if (!selectedChapterId && activeChapters[nextIndex]) {
    selectedChapterId = activeChapters[nextIndex].id;
    renderChapterInspector();
  }
};

const renderChapters = (): void => {
  if (!chapterList || !chapterStatus) return;
  const custom = currentTrack ? customChapters[currentTrack.id] : undefined;
  const sourceLabel = custom?.length ? 'Personalizados' : activeChapters[0]?.source === 'description' ? 'Desde descripción' : 'Desde YouTube';
  chapterStatus.textContent = currentTrack
    ? activeChapters.length
    ? `${sourceLabel} - ${activeChapters.length} capítulos`
    : 'No hay capítulos detectados. Agrega uno personalizado.'
    : 'Reproducí un tema para cargar capítulos.';

  if (activeChapters.length === 0) {
    lastActiveChapterIndex = -1;
    selectedChapterId = '';
    openChapterMenuId = '';
    chapterRangePickMode = 'idle';
  chapterList.innerHTML = `
      <div class="empty empty-state-card empty-state-card--chapters">
        <strong>Sin chapters todavía</strong>
        <span>Agregá segmentos personalizados para marcar intro, drop, coro o cualquier parte favorita.</span>
      </div>
    `;
    renderChapterExtras();
    return;
  }

  const currentIndex = activeChapterIndex();
  const startIndex = chapterIndexById(loopStartChapterId);
  const endIndex = chapterIndexById(loopEndChapterId);
  const hasVisualRange = startIndex >= 0 && endIndex >= 0;
  const rangeMin = hasVisualRange ? Math.min(startIndex, endIndex) : -1;
  const rangeMax = hasVisualRange ? Math.max(startIndex, endIndex) : -1;
  if (!selectedChapterId || !activeChapters.some((chapter) => chapter.id === selectedChapterId)) {
    selectedChapterId = activeChapters[currentIndex]?.id ?? activeChapters[0]?.id ?? '';
  }
  lastActiveChapterIndex = currentIndex;
  chapterList.innerHTML = activeChapters.map((chapter, index) => {
    const isRangeStart = chapter.id === loopStartChapterId;
    const isRangeEnd = chapter.id === loopEndChapterId;
    const isInRange = hasVisualRange && index >= rangeMin && index <= rangeMax;
    return `
    <div class="chapter-row ${index === currentIndex ? 'is-active' : ''} ${chapter.id === selectedChapterId ? 'is-selected' : ''} ${isInRange ? 'is-loop-range' : ''} ${isRangeStart ? 'is-loop-start' : ''} ${isRangeEnd ? 'is-loop-end' : ''} ${chapterRangePickMode !== 'idle' ? 'is-range-picking' : ''}">
      <button class="chapter-row__main" type="button" data-action="seek-chapter" data-id="${escapeAttribute(chapter.id)}">
        <time>${escapeText(formatChapterTimestamp(chapter.startMs))}</time>
        <span>
        <strong>${escapeText(chapter.title)}</strong>
        <small>${escapeText(chapter.source)}</small>
        </span>
      </button>
      <span class="chapter-row__actions">
        <button class="chapter-menu-button" type="button" data-action="toggle-chapter-menu" data-id="${escapeAttribute(chapter.id)}" aria-label="Acciones de chapter">&#8942;</button>
        ${openChapterMenuId === chapter.id ? `
          <span class="chapter-menu">
            <button type="button" data-action="seek-chapter" data-id="${escapeAttribute(chapter.id)}">Reproducir</button>
            <button type="button" data-action="loop-chapter" data-id="${escapeAttribute(chapter.id)}">Loop</button>
            <button type="button" data-action="set-loop-start" data-id="${escapeAttribute(chapter.id)}">Inicio</button>
            <button type="button" data-action="set-loop-end" data-id="${escapeAttribute(chapter.id)}">Fin</button>
            <button type="button" data-action="edit-chapter" data-id="${escapeAttribute(chapter.id)}">Editar</button>
            ${chapter.source === 'custom' ? `<button type="button" data-action="delete-chapter" data-id="${escapeAttribute(chapter.id)}">Borrar</button>` : ''}
          </span>
        ` : ''}
      </span>
    </div>
  `;
  }).join('');
  renderChapterExtras();
};

const saveCustomChaptersForCurrentTrack = async (chapters: ChapterSegment[]): Promise<void> => {
  if (!currentTrack) return;
  const normalized = resolveChapterEndTimes([...chapters], currentDurationMs() ?? currentTrack.durationMs);
  customChapters = {
    ...customChapters,
    [currentTrack.id]: normalized,
  };
  activeChapters = normalized;
  renderChapters();
  await chrome.storage.local.set({ [CUSTOM_CHAPTERS_KEY]: customChapters });
};

const loadChaptersForTrack = async (track: TrackSnapshot | undefined): Promise<void> => {
  const token = ++chapterFetchToken;
  if (!track) {
    activeChapters = [];
    selectedChapterId = '';
    openChapterMenuId = '';
    loopStartChapterId = '';
    loopEndChapterId = '';
    chapterRangePickMode = 'idle';
    stopChapterLoopTicker();
    renderChapters();
    return;
  }
  const custom = customChapters[track.id];
  if (custom?.length) {
    activeChapters = resolveChapterEndTimes([...custom], track.durationMs);
    renderChapters();
    return;
  }
  if (chapterStatus) chapterStatus.textContent = 'Buscando capítulos del YouTube original...';
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'chapters.fetch',
      payload: { videoId: track.id, durationMs: track.durationMs },
    });
    if (token !== chapterFetchToken) return;
    activeChapters = Array.isArray(response?.chapters) ? response.chapters : [];
  } catch {
    if (token !== chapterFetchToken) return;
    activeChapters = [];
  }
  renderChapters();
};

const clearChapterEditor = (): void => {
  editingChapterId = '';
  if (chapterTitleInput) chapterTitleInput.value = '';
  if (chapterStartInput) chapterStartInput.value = currentTrack?.positionMs
    ? formatChapterTimestamp(currentTrack.positionMs)
    : '0:00';
};

const saveChapterFromEditor = async (): Promise<void> => {
  if (!currentTrack) return setMessage('Reproducí un tema antes de crear capítulos.');
  const title = chapterTitleInput?.value.trim() ?? '';
  const startMs = parseChapterTimestamp(chapterStartInput?.value ?? '');
  if (!title || startMs === undefined) return setMessage('Completá título e inicio válido. Ej: 1:23');
  const existing = customChapters[currentTrack.id] ?? activeChapters
    .filter((chapter) => chapter.source !== 'custom')
    .map((chapter) => ({ ...chapter, source: 'custom' as const }));
  const chapter: ChapterSegment = {
    id: editingChapterId || `custom:${Date.now()}`,
    title,
    startMs,
    source: 'custom',
  };
  const next = [
    ...existing.filter((candidate) => candidate.id !== chapter.id),
    chapter,
  ];
  await saveCustomChaptersForCurrentTrack(next);
  clearChapterEditor();
  setMessage('Capítulo guardado.', true);
};

const persistChapterLoop = async (range: ChapterLoopRange, startChapterId?: string, endChapterId?: string): Promise<void> => {
  if (!currentTrack) return;
  const loop: ChapterLoopSetting = {
    ...range,
    enabled: true,
    updatedAt: new Date().toISOString(),
    startChapterId,
    endChapterId,
  };
  chapterLoops = {
    ...chapterLoops,
    [currentTrack.id]: loop,
  };
  loopStartChapterId = startChapterId ?? '';
  loopEndChapterId = endChapterId ?? '';
  await chrome.storage.local.set({ [CHAPTER_LOOPS_KEY]: chapterLoops });
  renderChapters();
  startChapterLoopTicker();
  const video = findActivePlaybackVideo();
  if (video) {
    video.currentTime = loop.startMs / 1000;
    syncChapterProgress(video);
  }
  setMessage(`Loop activo: ${loop.label}`, true);
};

const clearChapterLoop = async (): Promise<void> => {
  if (!currentTrack) return;
  const { [currentTrack.id]: _removed, ...remaining } = chapterLoops;
  chapterLoops = remaining;
  loopStartChapterId = '';
  loopEndChapterId = '';
  chapterRangePickMode = 'idle';
  stopChapterLoopTicker();
  await chrome.storage.local.set({ [CHAPTER_LOOPS_KEY]: chapterLoops });
  renderChapters();
  setMessage('Loop de capítulos apagado.', true);
};

const chapterIndexById = (chapterId: string): number =>
  activeChapters.findIndex((chapter) => chapter.id === chapterId);

const setLoopEndpoint = (chapterId: string, endpoint: 'start' | 'end'): void => {
  const chapter = activeChapters.find((candidate) => candidate.id === chapterId);
  if (!chapter) return;
  selectedChapterId = chapter.id;
  openChapterMenuId = '';
  chapterRangePickMode = 'idle';
  if (endpoint === 'start') loopStartChapterId = chapter.id;
  else loopEndChapterId = chapter.id;
  if (!loopEndChapterId) loopEndChapterId = loopStartChapterId;
  if (!loopStartChapterId) loopStartChapterId = loopEndChapterId;
  renderChapters();
  setMessage(`${endpoint === 'start' ? 'Inicio' : 'Fin'} de loop: ${chapter.title}`, true);
};

const startVisualLoopRangePicker = (): void => {
  if (activeChapters.length === 0) {
    setMessage('No hay chapters para seleccionar.');
    return;
  }
  loopStartChapterId = '';
  loopEndChapterId = '';
  openChapterMenuId = '';
  chapterRangePickMode = 'start';
  renderChapters();
  setMessage('Elegí el primer chapter del loop.', true);
};

const pickVisualLoopRangeChapter = async (chapterId: string): Promise<void> => {
  const chapter = activeChapters.find((candidate) => candidate.id === chapterId);
  if (!chapter || chapterRangePickMode === 'idle') return;

  selectedChapterId = chapter.id;
  openChapterMenuId = '';
  if (chapterRangePickMode === 'start') {
    loopStartChapterId = chapter.id;
    loopEndChapterId = chapter.id;
    chapterRangePickMode = 'end';
    renderChapters();
    setMessage('Ahora elegí el chapter final del loop.', true);
    return;
  }

  loopEndChapterId = chapter.id;
  chapterRangePickMode = 'idle';
  renderChapters();
  await loopSelectedRange();
};

const loopCurrentChapter = async (): Promise<void> => {
  const index = activeChapterIndex();
  const range = createChapterLoopRange(activeChapters, index, index, currentDurationMs());
  const chapter = activeChapters[index];
  if (!range || !chapter) return setMessage('No hay chapter actual para loopear.');
  await persistChapterLoop(range, chapter.id, chapter.id);
};

const loopChapter = async (chapterId: string): Promise<void> => {
  const index = chapterIndexById(chapterId);
  const range = createChapterLoopRange(activeChapters, index, index, currentDurationMs());
  const chapter = activeChapters[index];
  if (!range || !chapter) return setMessage('No hay capítulo válido para loopear.');
  selectedChapterId = chapter.id;
  openChapterMenuId = '';
  await persistChapterLoop(range, chapter.id, chapter.id);
};

const loopSelectedRange = async (): Promise<void> => {
  const startIndex = chapterIndexById(loopStartChapterId);
  const endIndex = chapterIndexById(loopEndChapterId);
  const range = createChapterLoopRange(activeChapters, startIndex, endIndex, currentDurationMs());
  if (!range) return setMessage('Seleccioná inicio y fin válidos para el loop.');
  chapterRangePickMode = 'idle';
  await persistChapterLoop(range, activeChapters[Math.min(startIndex, endIndex)]?.id, activeChapters[Math.max(startIndex, endIndex)]?.id);
};

const saveCustomLoop = async (): Promise<void> => {
  const startRaw = loopStartInput?.value.trim() ?? '';
  const endRaw = loopEndInput?.value.trim() ?? '';
  if (!startRaw && !endRaw) {
    startVisualLoopRangePicker();
    return;
  }
  const startMs = parseChapterTimestamp(startRaw);
  const endMs = parseChapterTimestamp(endRaw);
  if (startMs === undefined || endMs === undefined || endMs <= startMs) {
  return setMessage('Completá inicio y fin válidos. Ej: 1:23 a 2:45');
  }
  chapterRangePickMode = 'idle';
  await persistChapterLoop({
    startMs,
    endMs,
    label: `Personalizado ${formatChapterTimestamp(startMs)} → ${formatChapterTimestamp(endMs)}`,
  });
};

const toggleChapterMenu = (chapterId: string): void => {
  if (!activeChapters.some((chapter) => chapter.id === chapterId)) return;
  selectedChapterId = chapterId;
  openChapterMenuId = openChapterMenuId === chapterId ? '' : chapterId;
  renderChapters();
};

const currentReverbSetting = (): ReverbSetting =>
  experienceSettings.fixedAudio.reverbEnabled
    ? { ...experienceSettings.fixedAudio.reverb, enabled: true }
    : currentTrack ? reverbSettings[currentTrack.id] ?? defaultReverbSetting() : defaultReverbSetting();

const renderReverbValues = (setting: ReverbSetting): void => {
  if (reverbMixValue) reverbMixValue.textContent = `${Math.round(setting.mix * 100)}%`;
  if (reverbDecayValue) reverbDecayValue.textContent = `${setting.decay.toFixed(1)}s`;
  if (reverbRoomValue) reverbRoomValue.textContent = `${Math.round(setting.roomSize * 100)}%`;
  if (reverbLowValue) reverbLowValue.textContent = `${Math.round(setting.lowCutHz)}Hz`;
  if (reverbHighValue) reverbHighValue.textContent = `${Math.round(setting.highCutHz)}Hz`;
};

const renderReverbUi = (): void => {
  const setting = currentReverbSetting();
  reverbToggles.forEach((button) => {
    button.textContent = setting.enabled ? 'Reverb activo' : 'Reverb apagado';
    button.classList.toggle('is-active', setting.enabled);
  });
  if (reverbStatus) {
    reverbStatus.textContent = setting.enabled
      ? `${experienceSettings.fixedAudio.reverbEnabled ? 'Fijo global' : 'Activo'} - mix ${Math.round(setting.mix * 100)}%, decay ${setting.decay.toFixed(1)}s`
    : 'Reverb apagado para esta canción.';
  }
  if (reverbMixInput) reverbMixInput.value = String(Math.round(setting.mix * 100));
  if (reverbDecayInput) reverbDecayInput.value = String(setting.decay);
  if (reverbRoomInput) reverbRoomInput.value = String(Math.round(setting.roomSize * 100));
  if (reverbLowInput) reverbLowInput.value = String(setting.lowCutHz);
  if (reverbHighInput) reverbHighInput.value = String(setting.highCutHz);
  renderReverbValues(setting);
  reverbProfileButtons.forEach((button) => {
    button.classList.toggle('is-active', button.dataset.preset === setting.preset);
  });
  setCheckbox('fixedReverbEnabled', experienceSettings.fixedAudio.reverbEnabled);
  renderAudioStateUi();
};

const readReverbForm = (overrides: Partial<ReverbSetting> = {}): ReverbSetting => ({
  ...currentReverbSetting(),
  mix: Number(reverbMixInput?.value ?? 28) / 100,
  decay: Number(reverbDecayInput?.value ?? 2.4),
  roomSize: Number(reverbRoomInput?.value ?? 65) / 100,
  lowCutHz: Number(reverbLowInput?.value ?? 180),
  highCutHz: Number(reverbHighInput?.value ?? 7200),
  preset: 'custom',
  updatedAt: new Date().toISOString(),
  ...overrides,
});

const persistReverbSetting = async (
  setting: ReverbSetting,
  options: { render?: boolean; message?: boolean } = {},
): Promise<void> => {
  if (experienceSettings.fixedAudio.reverbEnabled) {
    await persistExperienceSettings({
      ...experienceSettings,
      fixedAudio: { ...experienceSettings.fixedAudio, reverbEnabled: true, reverb: setting },
    });
    const result = await applyReverbToVideo(findActivePlaybackVideo(), setting);
    renderReverbUi();
    renderAudioStateUi();
    if (options.message ?? true) setMessage(result.ok ? 'Reverb fijo actualizado.' : `Reverb no disponible: ${result.error}`, result.ok);
    return;
  }
  if (!currentTrack) return setMessage('Reproducí una canción antes de configurar reverb.');
  if (experienceSettings.fixedAudio.reverbEnabled) {
    experienceSettings = {
      ...experienceSettings,
      fixedAudio: { ...experienceSettings.fixedAudio, reverb: setting },
    };
  } else {
    reverbSettings = {
      ...reverbSettings,
      [currentTrack.id]: setting,
    };
  }
  await chrome.storage.local.set({ [REVERB_SETTINGS_KEY]: reverbSettings });
  if (options.render ?? true) renderReverbUi();
  const result = await applyReverbToVideo(findActivePlaybackVideo(), setting);
  renderAudioStateUi();
  if (options.message ?? true) {
    setMessage(result.ok ? 'Reverb actualizado.' : `Reverb no disponible: ${result.error}`, result.ok);
  }
};

const applyReverbLive = (setting: ReverbSetting): void => {
  if (!currentTrack) {
  setMessage('Reproducí una canción antes de configurar reverb.');
    return;
  }
  if (experienceSettings.fixedAudio.reverbEnabled) {
    experienceSettings = {
      ...experienceSettings,
      fixedAudio: { ...experienceSettings.fixedAudio, reverb: setting },
    };
  } else {
    reverbSettings = {
      ...reverbSettings,
      [currentTrack.id]: setting,
    };
  }
  renderReverbValues(setting);
  reverbProfileButtons.forEach((button) => button.classList.remove('is-active'));
  if (reverbStatus) {
    reverbStatus.textContent = setting.enabled
      ? `Activo - mix ${Math.round(setting.mix * 100)}%, decay ${setting.decay.toFixed(1)}s`
      : 'Ajustes preparados. Activa Reverb para escucharlos.';
  }
  void applyReverbToVideo(findActivePlaybackVideo(), setting);
  window.clearTimeout(reverbSaveTimer);
  reverbSaveTimer = window.setTimeout(() => {
    void persistReverbSetting(setting, { render: false, message: false });
  }, 220);
};

const readAmbientForm = (overrides: Partial<AmbientSetting> = {}): AmbientSetting => sanitizeAmbientSetting({
  ...ambientSetting,
  preset: (ambientPresetInput?.value ?? ambientSetting.preset) as AmbientPresetId,
  volume: Number(ambientVolumeInput?.value ?? ambientSetting.volume * 100) / 100,
  intensity: Number(ambientIntensityInput?.value ?? ambientSetting.intensity * 100) / 100,
  syncPlayback: ambientSyncPlaybackInput?.checked ?? ambientSetting.syncPlayback,
  updatedAt: new Date().toISOString(),
  ...overrides,
});

const renderAmbientUi = (): void => {
  const video = findActivePlaybackVideo();
  if (ambientStatus) ambientStatus.textContent = ambientStatusLabel(ambientSetting, video?.paused ?? false);
  if (ambientToggle) {
    ambientToggle.textContent = ambientSetting.enabled ? 'Ambiente activo' : 'Ambiente apagado';
    ambientToggle.classList.toggle('is-active', ambientSetting.enabled);
  }
  if (ambientPresetInput) ambientPresetInput.value = ambientSetting.preset;
  if (ambientVolumeInput) ambientVolumeInput.value = String(Math.round(ambientSetting.volume * 100));
  if (ambientIntensityInput) ambientIntensityInput.value = String(Math.round(ambientSetting.intensity * 100));
  if (ambientSyncPlaybackInput) ambientSyncPlaybackInput.checked = ambientSetting.syncPlayback;
  if (ambientVolumeValue) ambientVolumeValue.textContent = `${Math.round(ambientSetting.volume * 100)}%`;
  if (ambientIntensityValue) ambientIntensityValue.textContent = `${Math.round(ambientSetting.intensity * 100)}%`;
  ambientPresetButtons.forEach((button) => {
    button.classList.toggle('is-active', ambientSetting.enabled && button.dataset.preset === ambientSetting.preset);
  });
};

const persistAmbientSetting = async (
  setting: AmbientSetting,
  options: { message?: boolean; publish?: boolean } = {},
): Promise<void> => {
  ambientSetting = sanitizeAmbientSetting(setting);
  await chrome.storage.local.set({ [AMBIENT_SETTING_KEY]: ambientSetting });
  const result = await applyAmbientToVideo(findActivePlaybackVideo(), ambientSetting);
  renderAmbientUi();
  if (options.message ?? true) {
    setMessage(result.ok ? 'Ambiente actualizado.' : `Ambiente no disponible: ${result.error}`, result.ok);
  }
  if (options.publish ?? true) void publishCurrentTrack(true);
};

const applyAmbientLive = (setting: AmbientSetting): void => {
  ambientSetting = sanitizeAmbientSetting(setting);
  renderAmbientUi();
  void applyAmbientToVideo(findActivePlaybackVideo(), ambientSetting);
  window.clearTimeout(ambientSaveTimer);
  ambientSaveTimer = window.setTimeout(() => {
    void persistAmbientSetting(ambientSetting, { message: false });
  }, 220);
};

const toggleAmbient = (): void => {
  const enabling = !ambientSetting.enabled;
  const preset = enabling && ambientSetting.preset === 'off' ? 'rain' : ambientSetting.preset;
  void persistAmbientSetting({
    ...ambientSetting,
    enabled: enabling,
    preset,
    updatedAt: new Date().toISOString(),
  });
};


const spectrumAccent = (): { primary: string; secondary: string } => {
  const computed = getComputedStyle(card);
  const primary = computed.getPropertyValue('--portrait-accent').trim() || computed.color;
  const secondary = computed.getPropertyValue('--portrait-accent-2').trim() || primary;
  return { primary, secondary };
};

const resizeSpectrumCanvas = (): CanvasRenderingContext2D | undefined => {
  if (!spectrumCanvas) return undefined;
  const rect = spectrumCanvas.getBoundingClientRect();
  const renderedSize = Math.min(rect.width || rect.height, rect.height || rect.width);
  const size = Math.max(1, Math.round(renderedSize));
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  const width = Math.round(size * dpr);
  if (spectrumCanvas.width !== width || spectrumCanvas.height !== width) {
    spectrumCanvas.width = width;
    spectrumCanvas.height = width;
  }
  const context = spectrumCanvas.getContext('2d');
  if (!context) return undefined;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  return context;
};

const averageSpectrumEnergy = (data: ArrayLike<number>): number => {
  const length = Math.min(data.length, 96);
  if (length === 0) return 0;
  let total = 0;
  for (let index = 0; index < length; index += 1) {
    total += data[index] ?? 0;
  }
  return total / (length * 255);
};

const drawSpectrum = (analyser: AnalyserNode): void => {
  const context = resizeSpectrumCanvas();
  if (!context || !spectrumCanvas) return;
  const size = spectrumCanvas.getBoundingClientRect().width || 360;
  const center = size / 2;
  const { primary, secondary } = spectrumAccent();
  const mode = spectrumSetting.mode;
  const sensitivity = spectrumSetting.sensitivity;
  const now = performance.now();
  const idlePulse = 0.1 + (Math.sin(now / 420) + 1) * 0.035;
  context.clearRect(0, 0, size, size);
  spectrumCanvas.style.background = 'transparent';
  spectrumCanvas.style.borderRadius = '999px';
  spectrumCanvas.style.clipPath = 'circle(50% at 50% 50%)';
  spectrumData ??= new Uint8Array(analyser.frequencyBinCount) as Uint8Array<ArrayBuffer>;
  spectrumTimeData ??= new Uint8Array(analyser.fftSize) as Uint8Array<ArrayBuffer>;
  analyser.getByteFrequencyData(spectrumData);
  analyser.getByteTimeDomainData(spectrumTimeData);
  const energy = averageSpectrumEnergy(spectrumData) * sensitivity;
  const mood = Math.max(idlePulse, Math.min(1, energy));
  card.style.setProperty('--music-energy', mood.toFixed(3));
  card.style.setProperty('--music-bass', Math.min(1, ((spectrumData[2] ?? 0) / 255) * sensitivity).toFixed(3));
  card.style.setProperty('--music-mid', Math.min(1, ((spectrumData[Math.floor(spectrumData.length * 0.18)] ?? 0) / 255) * sensitivity).toFixed(3));
  card.style.setProperty('--music-high', Math.min(1, ((spectrumData[Math.floor(spectrumData.length * 0.58)] ?? 0) / 255) * sensitivity).toFixed(3));
  context.save();
  context.beginPath();
  context.arc(center, center, center * 0.98, 0, Math.PI * 2);
  context.clip();
  const spectrumBackplate = context.createRadialGradient(center, center, 0, center, center, center);
  spectrumBackplate.addColorStop(0, 'rgba(255,255,255,.08)');
  spectrumBackplate.addColorStop(0.42, 'rgba(0,0,0,.12)');
  spectrumBackplate.addColorStop(1, 'rgba(0,0,0,.48)');
  context.fillStyle = spectrumBackplate;
  context.beginPath();
  context.arc(center, center, center * 0.98, 0, Math.PI * 2);
  context.fill();
  if (mode === 'bars') {
    const bars = 54;
    const barWidth = size / bars;
    for (let index = 0; index < bars; index += 1) {
      const rawValue = ((spectrumData[Math.floor(index * spectrumData.length / bars)] ?? 0) / 255) * sensitivity;
      const idleValue = idlePulse * (0.72 + (Math.sin(now / 260 + index * 0.42) + 1) * 0.24);
      const value = Math.max(rawValue, idleValue);
      const height = Math.max(10, value * size * 0.58);
      const gradient = context.createLinearGradient(0, size - height, 0, size);
      gradient.addColorStop(0, index % 3 === 0 ? secondary : primary);
      gradient.addColorStop(1, 'rgba(255,255,255,.08)');
      context.fillStyle = gradient;
      context.fillRect(index * barWidth + 1, size - height, Math.max(2, barWidth - 2), height);
    }
  } else if (mode === 'waveform') {
    context.lineWidth = 4;
    context.strokeStyle = primary;
    context.beginPath();
    for (let index = 0; index < spectrumTimeData.length; index += 1) {
      const x = (index / (spectrumTimeData.length - 1)) * size;
      const idleWave = Math.sin(now / 240 + index * 0.032) * center * 0.05;
      const y = center + (((spectrumTimeData[index] ?? 128) - 128) / 128) * center * 0.62 * sensitivity + idleWave;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
    context.lineWidth = 1.5;
    context.strokeStyle = secondary;
    context.stroke();
  } else if (mode === 'pulse') {
    const rings = 6;
    for (let index = 0; index < rings; index += 1) {
      const radius = 42 + index * 26 + energy * 42;
      context.beginPath();
      context.arc(center, center, radius, 0, Math.PI * 2);
      context.strokeStyle = index % 2 ? secondary : primary;
      context.globalAlpha = Math.max(0.12, 0.75 - index * 0.1);
      context.lineWidth = 4 + energy * 9;
      context.stroke();
    }
  } else if (mode === 'particles') {
    const particles = 96;
    for (let index = 0; index < particles; index += 1) {
      const rawValue = ((spectrumData[Math.floor(index * spectrumData.length / particles)] ?? 0) / 255) * sensitivity;
      const value = Math.max(rawValue, idlePulse * (0.62 + (Math.sin(now / 310 + index) + 1) * 0.18));
      const angle = (index / particles) * Math.PI * 2;
      const radius = 58 + value * center * 0.82;
      const x = center + Math.cos(angle) * radius;
      const y = center + Math.sin(angle) * radius;
      context.globalAlpha = Math.max(0.22, Math.min(1, value + 0.18));
      context.fillStyle = index % 3 === 0 ? secondary : primary;
      context.beginPath();
      context.arc(x, y, 2 + value * 5, 0, Math.PI * 2);
      context.fill();
    }
  } else {
    const bars = 96;
    const inner = size * 0.18;
    const base = size * 0.31;
    for (let index = 0; index < bars; index += 1) {
      const rawValue = ((spectrumData[Math.floor(index * spectrumData.length / bars)] ?? 0) / 255) * sensitivity;
      const value = Math.max(rawValue, idlePulse * (0.68 + (Math.sin(now / 290 + index * 0.28) + 1) * 0.18));
      const angle = (index / bars) * Math.PI * 2 - Math.PI / 2;
      const start = base;
      const end = base + 16 + value * size * 0.22;
      const x1 = center + Math.cos(angle) * start;
      const y1 = center + Math.sin(angle) * start;
      const x2 = center + Math.cos(angle) * end;
      const y2 = center + Math.sin(angle) * end;
      context.strokeStyle = index % 4 === 0 ? secondary : primary;
      context.globalAlpha = Math.max(0.32, Math.min(1, value + 0.25));
      context.lineWidth = 2.5;
      context.beginPath();
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
      context.stroke();
    }
    context.globalAlpha = 0.28;
    context.lineWidth = 1;
    context.strokeStyle = secondary;
    context.beginPath();
    context.arc(center, center, inner + energy * 24, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();
};

const stopSpectrum = (): void => {
  if (spectrumFrame !== undefined) window.cancelAnimationFrame(spectrumFrame);
  spectrumFrame = undefined;
  spectrumData = undefined;
  spectrumTimeData = undefined;
  if (spectrumCanvas) {
    const context = spectrumCanvas.getContext('2d');
    context?.clearRect(0, 0, spectrumCanvas.width, spectrumCanvas.height);
  }
  card.style.setProperty('--music-energy', '0');
  card.style.setProperty('--music-bass', '0');
  card.style.setProperty('--music-mid', '0');
  card.style.setProperty('--music-high', '0');
};

const startSpectrum = async (): Promise<void> => {
  if (!spectrumSetting.enabled || spectrumSetting.mode === 'off') return stopSpectrum();
  const video = findActivePlaybackVideo();
  const audio = await getAudioAnalyserForVideo(video, {
    fftSize: spectrumSetting.mode === 'waveform' ? 2048 : 1024,
    smoothing: spectrumSetting.smoothing,
  });
  if (!audio) return;
  const tick = (): void => {
    if (!spectrumSetting.enabled || spectrumSetting.mode === 'off') {
      stopSpectrum();
      return;
    }
    drawSpectrum(audio.analyser);
    spectrumFrame = window.requestAnimationFrame(tick);
  };
  if (spectrumFrame === undefined) spectrumFrame = window.requestAnimationFrame(tick);
};

const persistSpectrumSetting = async (setting: SpectrumSetting): Promise<void> => {
  spectrumSetting = setting;
  await chrome.storage.local.set({ [SPECTRUM_SETTINGS_KEY]: spectrumSetting });
  renderSpectrumUi();
  if (spectrumSetting.enabled) void startSpectrum();
  else stopSpectrum();
};

const renderSpectrumUi = (): void => {
  const active = spectrumSetting.enabled && spectrumSetting.mode !== 'off';
  card.classList.toggle('is-spectrum-active', active);
  card.dataset.spectrumMode = active ? spectrumSetting.mode : 'off';
  card.style.setProperty('--spectrum-glow', String(spectrumSetting.glow));
  if (spectrumStatus) spectrumStatus.textContent = active ? spectrumSetting.mode : 'Apagado';
  if (spectrumPillLabel) spectrumPillLabel.textContent = active ? `Spectrum/${spectrumSetting.mode}` : 'Pitch/Reverb';
  if (spectrumTogglePill) spectrumTogglePill.classList.toggle('is-active', active);
  spectrumModeButtons.forEach((button) => button.classList.toggle(
    'is-active',
    active ? button.dataset.mode === spectrumSetting.mode : button.dataset.mode === 'off',
  ));
  if (spectrumSensitivityInput) spectrumSensitivityInput.value = String(Math.round(spectrumSetting.sensitivity * 100));
  if (spectrumSmoothingInput) spectrumSmoothingInput.value = String(Math.round(spectrumSetting.smoothing * 100));
  if (spectrumGlowInput) spectrumGlowInput.value = String(Math.round(spectrumSetting.glow * 100));
  spectrumSensitivityInput?.style.setProperty('--range-progress', `${((spectrumSetting.sensitivity * 100 - 50) / 170) * 100}%`);
  spectrumSmoothingInput?.style.setProperty('--range-progress', `${(spectrumSetting.smoothing / .95) * 100}%`);
  spectrumGlowInput?.style.setProperty('--range-progress', `${(spectrumSetting.glow / 1.4) * 100}%`);
  if (spectrumSensitivityValue) spectrumSensitivityValue.textContent = `${Math.round(spectrumSetting.sensitivity * 100)}%`;
  if (spectrumSmoothingValue) spectrumSmoothingValue.textContent = `${Math.round(spectrumSetting.smoothing * 100)}%`;
  if (spectrumGlowValue) spectrumGlowValue.textContent = `${Math.round(spectrumSetting.glow * 100)}%`;
};

const readSpectrumForm = (overrides: Partial<SpectrumSetting> = {}): SpectrumSetting => ({
  ...spectrumSetting,
  sensitivity: Number(spectrumSensitivityInput?.value ?? 120) / 100,
  smoothing: Number(spectrumSmoothingInput?.value ?? 82) / 100,
  glow: Number(spectrumGlowInput?.value ?? 80) / 100,
  updatedAt: new Date().toISOString(),
  ...overrides,
});

const toggleReverb = async (): Promise<void> => {
  await persistReverbSetting(readReverbForm({ enabled: !currentReverbSetting().enabled }));
};

const resetReverb = async (): Promise<void> => {
  if (experienceSettings.fixedAudio.reverbEnabled) {
    await persistExperienceSettings({
      ...experienceSettings,
      fixedAudio: { ...experienceSettings.fixedAudio, reverbEnabled: false, reverb: defaultReverbSetting() },
    });
    await applyReverbToVideo(findActivePlaybackVideo(), undefined);
    renderReverbUi();
    setMessage('Reverb fijo desactivado.', true);
    return;
  }
  if (!currentTrack) return;
  const { [currentTrack.id]: _removed, ...remaining } = reverbSettings;
  reverbSettings = remaining;
  await chrome.storage.local.set({ [REVERB_SETTINGS_KEY]: reverbSettings });
  await applyReverbToVideo(findActivePlaybackVideo(), undefined);
  renderReverbUi();
  setMessage('Reverb reseteado.', true);
};

const currentLyricsChapterStartMs = (): number | undefined => {
  if (activeChapters.length < 2) return undefined;
  return activeChapters[activeChapterIndex()]?.startMs;
};

const currentLyricsCacheKey = (): string | undefined =>
  currentTrack ? savedLyricsCacheKey(currentTrack.id, currentLyricsChapterStartMs()) : undefined;

const currentRecognitionCacheKey = (): string | undefined =>
  currentTrack ? recognitionAliasCacheKey(currentTrack.id, currentLyricsChapterStartMs()) : undefined;

const currentRecognitionAlias = (): RecognitionAlias | undefined => {
  const key = currentRecognitionCacheKey();
  return key ? recognitionAliases[key] : undefined;
};

const currentSavedLyrics = (): SavedLyrics | undefined => {
  const key = currentLyricsCacheKey();
  return key ? savedLyrics[key] : undefined;
};

const renderRecognition = (): void => {
  if (lyricsRecognizeButton) {
    lyricsRecognizeButton.disabled = recognitionState !== 'idle';
    lyricsRecognizeButton.textContent = recognitionState === 'capturing'
      ? 'Grabando audio...'
      : recognitionState === 'recognizing'
        ? 'Consultando AudD...'
        : 'Reconocer por audio';
  }
  if (!lyricsRecognitionEl) return;
  if (provisionalRecognition) {
    lyricsRecognitionEl.innerHTML = recognitionMatchMarkup(provisionalRecognition.match);
    return;
  }
  const alias = currentRecognitionAlias();
  lyricsRecognitionEl.innerHTML = alias
    ? `<div class="lyrics-recognition-alias"><small>Alias confirmado</small><strong>${escapeText(alias.title)} · ${escapeText(alias.artist)}</strong></div>`
    : '';
};

const renderLyricsResults = (): void => {
  if (!lyricsResultsEl) return;
  if (lyricsSearchState === 'loading') {
    lyricsResultsEl.innerHTML = '<div class="empty empty-state-card empty-state-card--compact"><strong>Buscando fuentes</strong><span>Revisando proveedores configurados para esta canción.</span></div>';
    return;
  }
  if (lyricsResults.length === 0) {
  lyricsResultsEl.innerHTML = '<div class="empty">Sin resultados todavía.</div>';
    return;
  }
  lyricsResultsEl.innerHTML = lyricsResults.map((result, index) => `
    <article class="lyrics-result ${result.provider === 'genius' ? 'is-experimental' : ''}">
      <div>
        <span class="panel-eyebrow">${escapeText(result.providerName)} - ${escapeText(result.kind)}</span>
        <strong>${escapeText(result.title)}</strong>
        <small>${escapeText(result.artist)} - score ${Math.round(result.score * 100)}%</small>
        <p>${escapeText(result.preview)}</p>
      </div>
      <button class="primary-button" type="button" data-action="lyrics-use-result" data-index="${index}" ${result.provider === 'genius' && !result.sourceUrl ? 'disabled' : ''}>
        ${result.provider === 'genius' ? 'Importar Genius' : 'Usar esta'}
      </button>
    </article>
  `).join('');
};

const renderLyricsViewer = (): void => {
  if (!lyricsViewer) return;
  const saved = currentSavedLyrics();
  if (!saved) {
    activeLyricsLines = [];
    lastActiveLyricsLineIndex = -2;
    lyricsViewer.classList.remove('lyrics-viewer--synced', 'lyrics-viewer--plain');
  lyricsViewer.innerHTML = `
      <div class="empty empty-state-card empty-state-card--lyrics">
        <strong>Sin letra guardada</strong>
        <span>Buscá una fuente, importá Genius o pegá LRC/manual para activar el modo karaoke.</span>
      </div>
    `;
    return;
  }
  activeLyricsLines = saved.syncedLyrics ? parseLrc(saved.syncedLyrics) : [];
  if (activeLyricsLines.length > 0) {
    lastActiveLyricsLineIndex = -2;
    lyricsViewer.classList.add('lyrics-viewer--synced');
    lyricsViewer.classList.remove('lyrics-viewer--plain');
    lyricsViewer.innerHTML = activeLyricsLines.map((line, index) => `
      <button class="lyrics-line" type="button" data-action="lyrics-seek-line" data-index="${index}">
        <time>${formatChapterTimestamp(line.startMs)}</time>
        <span>${escapeText(line.text)}</span>
      </button>
    `).join('');
    window.requestAnimationFrame(syncLyricsActiveLine);
    renderPlayerLyricsSatellites();
    return;
  }
  lastActiveLyricsLineIndex = -2;
  lyricsViewer.classList.remove('lyrics-viewer--synced');
  lyricsViewer.classList.add('lyrics-viewer--plain');
  lyricsViewer.innerHTML = saved.plainLyrics
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p class="lyrics-line lyrics-line--plain">${escapeText(line)}</p>`)
    .join('') || '<div class="empty empty-state-card empty-state-card--compact"><strong>Lyrics vacías</strong><span>Guardá texto o LRC para activar esta vista.</span></div>';
  renderPlayerLyricsSatellites();
};

const centerActiveLyricsLine = (line: HTMLElement, index: number): void => {
  if (!lyricsViewer) return;
  const centeredTop = line.offsetTop - (lyricsViewer.clientHeight / 2) + (line.offsetHeight / 2);
  const nextTop = Math.max(0, Math.min(centeredTop, lyricsViewer.scrollHeight - lyricsViewer.clientHeight));
  lyricsViewer.scrollTo({
    top: index <= 1 ? 0 : nextTop,
    behavior: 'smooth',
  });
};

const renderLyricsStudio = (): void => {
  if (lyricsStatus) {
    if (recognitionStatus) {
      lyricsStatus.textContent = recognitionStatus;
    } else {
    const saved = currentSavedLyrics();
    lyricsStatus.textContent = saved
      ? `Usando ${saved.providerName} - ${saved.kind}`
    : 'Buscá y elegí una fuente de lyrics para guardar en esta canción.';
    }
  }
  renderRecognition();
  renderLyricsResults();
  renderLyricsViewer();
};

const searchLyrics = async (requestedTrack?: TrackSnapshot): Promise<void> => {
  if (!currentTrack) return setMessage('Reproducí una canción para buscar lyrics.');
  lyricsSearchState = 'loading';
  const lookupTrack = requestedTrack ?? recognitionLookupTrack(currentTrack, currentRecognitionAlias());
  lyricsLookupTrack = lookupTrack;
  renderLyricsResults();
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'lyrics.search',
      payload: lookupTrack,
    }) as {
      ok?: boolean;
      results?: LyricsResult[];
      diagnostics?: LyricsProviderDiagnostic[];
      error?: string;
    };
    if (!response.ok) throw new Error(response.error ?? 'Busqueda fallida');
    lyricsResults = response.results ?? [];
    lyricsSearchState = 'idle';
    renderLyricsStudio();
    const failures = (response.diagnostics ?? []).filter((diagnostic) => diagnostic.status === 'error');
    const failureDetail = failures
      .map((diagnostic) => `${diagnostic.providerName}: ${diagnostic.message ?? 'error'}`)
      .join(' | ');
    if (lyricsResults.length > 0) {
      setMessage(`Lyrics: ${lyricsResults.length} fuentes encontradas.${failureDetail ? ` ${failureDetail}` : ''}`, true);
    } else if (failureDetail) {
      setMessage(`Sin coincidencias. Algunos proveedores fallaron: ${failureDetail}`);
    } else {
      setMessage('Lyrics: sin coincidencias en los proveedores consultados.', true);
    }
  } catch (error) {
    lyricsSearchState = 'error';
    lyricsResults = [];
    renderLyricsResults();
    setMessage(error instanceof Error ? error.message : 'No se pudieron buscar lyrics.');
  }
};

const saveLyricsResult = async (index: number): Promise<void> => {
  if (!currentTrack) return;
  const cacheKey = currentLyricsCacheKey();
  if (!cacheKey) return;
  const result = lyricsResults[index];
  if (!result) return;
  if (result.provider === 'genius') {
    if (!result.sourceUrl) return setMessage('Genius no devolvio una URL importable.');
    setMessage('Importando lyrics desde Genius...', true);
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'lyrics.genius.import',
        payload: {
          track: lyricsLookupTrack ?? currentTrack,
          url: result.sourceUrl,
        },
      }) as { ok?: boolean; result?: LyricsResult; error?: string };
      if (!response.ok || !response.result) {
        throw new Error(response.error ?? 'No se pudo importar desde Genius.');
      }
      savedLyrics = {
        ...savedLyrics,
        [cacheKey]: savedLyricsFromResult(cacheKey, response.result),
      };
      await chrome.storage.local.set({ [SAVED_LYRICS_KEY]: savedLyrics });
      renderLyricsStudio();
      setMessage('Lyrics importadas desde Genius.', true);
      return;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo importar desde Genius.');
      return;
    }
  }
  savedLyrics = {
    ...savedLyrics,
    [cacheKey]: savedLyricsFromResult(cacheKey, result),
  };
  await chrome.storage.local.set({ [SAVED_LYRICS_KEY]: savedLyrics });
  renderLyricsStudio();
  setMessage('Lyrics guardadas para esta canción.', true);
};

const recognizeLyricsByAudio = async (): Promise<void> => {
  if (!currentTrack) return setMessage('Reproduci una cancion antes de reconocer audio.');
  const video = findActivePlaybackVideo();
  if (!video) return setMessage('No encontre el video activo de YouTube Music.');
  const cacheKey = currentRecognitionCacheKey();
  if (!cacheKey) return;
  const trackId = currentTrack.id;
  provisionalRecognition = undefined;
  recognitionState = 'capturing';
  recognitionStatus = 'Grabando audio seco: faltan 30 s...';
  renderLyricsStudio();
  try {
    const clip = await recordDryAudioClip({
      video,
      onProgress: (elapsedMs, durationMs) => {
        recognitionStatus = `Grabando audio seco: faltan ${Math.max(0, Math.ceil((durationMs - elapsedMs) / 1_000))} s...`;
        if (lyricsStatus) lyricsStatus.textContent = recognitionStatus;
      },
    });
    recognitionState = 'recognizing';
    recognitionStatus = 'Audio capturado. Consultando el proveedor configurado mediante el companion...';
    renderLyricsStudio();
    const response = await chrome.runtime.sendMessage({
      type: 'recognition.audio',
      payload: clip,
    }) as RecognitionResponse;
    if (response.status === 'error') throw new Error(response.message);
    if (response.status === 'no_match') {
      recognitionStatus = 'El proveedor no encontro una coincidencia para este fragmento.';
      setMessage(recognitionStatus);
      return;
    }
    if (currentTrack?.id !== trackId) {
      recognitionStatus = 'La cancion cambio durante el reconocimiento; se descarto el resultado.';
      return;
    }
    provisionalRecognition = { match: response.match, cacheKey, trackId };
    recognitionStatus = 'Coincidencia provisional. Confirmala para buscar letras; la reproduccion no se modificara.';
  } catch (error) {
    recognitionStatus = error instanceof Error ? error.message : 'No se pudo reconocer el audio.';
    setMessage(recognitionStatus);
  } finally {
    recognitionState = 'idle';
    renderLyricsStudio();
  }
};

const confirmRecognitionForLyrics = async (): Promise<void> => {
  const provisional = provisionalRecognition;
  if (!provisional || !currentTrack || provisional.trackId !== currentTrack.id) return;
  recognitionAliases = storeRecognitionDecision(
    recognitionAliases,
    provisional.cacheKey,
    provisional.match,
    true,
  );
  await chrome.storage.local.set({ [RECOGNITION_ALIASES_KEY]: recognitionAliases });
  const alias = recognitionAliases[provisional.cacheKey];
  provisionalRecognition = undefined;
  recognitionStatus = 'Alias confirmado. Buscando letras con la metadata reconocida...';
  renderLyricsStudio();
  await searchLyrics(recognitionLookupTrack(currentTrack, alias));
  recognitionStatus = '';
  renderLyricsStudio();
};

const dismissRecognition = (): void => {
  provisionalRecognition = undefined;
  recognitionStatus = 'Coincidencia descartada. La metadata de reproduccion no cambio.';
  renderLyricsStudio();
};

const saveManualLyrics = async (): Promise<void> => {
  if (!currentTrack) return setMessage('Reproducí una canción para guardar lyrics.');
  const cacheKey = currentLyricsCacheKey();
  if (!cacheKey) return;
  const value = manualLyricsInput?.value.trim() ?? '';
  if (!value) return setMessage('Pega lyrics o un LRC antes de guardar.');
  const isSynced = parseLrc(value).length > 0;
  savedLyrics = {
    ...savedLyrics,
    [cacheKey]: {
      trackId: cacheKey,
      provider: 'manual',
      providerName: 'Manual',
      title: currentTrack.title,
      artist: currentTrack.artist,
      kind: isSynced ? 'synced' : 'plain',
      plainLyrics: isSynced ? value.replace(/\[[^\]]+\]/g, '').trim() : value,
      syncedLyrics: isSynced ? value : undefined,
      offsetMs: 0,
      savedAt: new Date().toISOString(),
    },
  };
  await chrome.storage.local.set({ [SAVED_LYRICS_KEY]: savedLyrics });
  renderLyricsStudio();
  setMessage('Lyrics manual guardada.', true);
};

const clearLyrics = async (): Promise<void> => {
  if (!currentTrack) return;
  const cacheKey = currentLyricsCacheKey();
  if (!cacheKey) return;
  const { [cacheKey]: _removed, ...remaining } = savedLyrics;
  savedLyrics = remaining;
  await chrome.storage.local.set({ [SAVED_LYRICS_KEY]: savedLyrics });
  renderLyricsStudio();
  setMessage('Lyrics limpiadas.', true);
};

const syncLyricsActiveLine = (): void => {
  if (!lyricsViewer || activeLyricsLines.length === 0) return;
  const video = findActivePlaybackVideo();
  const saved = currentSavedLyrics();
  if (!video || !saved) return;
  const index = activeLyricsLineIndex(activeLyricsLines, Math.round(video.currentTime * 1000), saved.offsetMs);
  if (index === lastActiveLyricsLineIndex) return;
  lastActiveLyricsLineIndex = index;
  const lines = [...lyricsViewer.querySelectorAll<HTMLElement>('.lyrics-line')];
  lines.forEach((line, lineIndex) => {
    const isActive = lineIndex === index;
    line.classList.toggle('is-active', isActive);
    if (isActive) line.setAttribute('aria-current', 'true');
    else line.removeAttribute('aria-current');
  });
  const activeLine = index >= 0 ? lines[index] : undefined;
  if (activeLine) centerActiveLyricsLine(activeLine, index);
  renderPlayerLyricsSatellites();
};

const startLyricsTicker = (): void => {
  if (lyricsFrame !== undefined) return;
  const tick = (): void => {
    syncLyricsActiveLine();
    lyricsFrame = window.requestAnimationFrame(tick);
  };
  lyricsFrame = window.requestAnimationFrame(tick);
};

const stopLyricsTicker = (): void => {
  if (lyricsFrame !== undefined) window.cancelAnimationFrame(lyricsFrame);
  lyricsFrame = undefined;
};

const stopChapterLoopTicker = (): void => {
  if (chapterLoopFrame !== undefined) window.cancelAnimationFrame(chapterLoopFrame);
  chapterLoopFrame = undefined;
};

const startChapterLoopTicker = (): void => {
  if (chapterLoopFrame !== undefined) return;
  const tick = (): void => {
    const loop = currentChapterLoop();
    const video = findActivePlaybackVideo();
    if (!loop || !video) {
      chapterLoopFrame = undefined;
      return;
    }
    if (!video.paused && !video.ended) {
      const positionMs = video.currentTime * 1000;
      if (positionMs >= loop.endMs - 40) {
        video.currentTime = loop.startMs / 1000;
        syncChapterProgress(video);
      }
    }
    chapterLoopFrame = window.requestAnimationFrame(tick);
  };
  chapterLoopFrame = window.requestAnimationFrame(tick);
};

const renderPreview = (): void => {
  const track = currentTrack;
  const portrait = currentPortrait();
  const rich = portrait?.richPresence;
  const runtime = track ? trackWithPresenceRuntime(track).runtime : undefined;
  const previewDetails = rich?.showTitle === false
    ? 'YouTube Music'
    : (runtime?.chapterTitle ?? runtime?.title ?? rich?.title ?? track?.title ?? 'Sin canción detectada');
  const previewParts = runtime
    ? [
      rich?.showArtist === false ? undefined : (rich?.artist ?? track?.artist),
      rich?.showStatus === false ? undefined : audioStatusLabel(runtime.pitchPercent ?? 0, runtime.reverbEnabled ?? false),
    ].filter(Boolean)
    : [
      rich?.showStatus === false ? undefined : rich?.status,
      rich?.showArtist === false ? undefined : (rich?.artist ?? track?.artist),
      rich?.showAlbum ? track?.album : undefined,
    ].filter(Boolean);

  if (previewTitle) previewTitle.textContent = previewDetails;
  if (previewState) previewState.textContent = previewParts.join(' - ') || statusLabels[nativeStatus];
  if (richMiniTitle) richMiniTitle.textContent = previewDetails;
  if (richMiniState) richMiniState.textContent = previewParts.join(' - ') || statusLabels[nativeStatus];
};


const queueDurationLabel = (durationMs?: number): string | undefined =>
  durationMs ? `${Math.floor(durationMs / 60000)}:${String(Math.floor((durationMs % 60000) / 1000)).padStart(2, '0')}` : undefined;

type MiniQueueRow = { title: string; artist?: string; duration?: string; artworkUrl?: string };

const renderPlayerQueueSatellites = (rows: MiniQueueRow[]): void => {
  const miniRows = rows.slice(0, 3);
  const fallbackRows: MiniQueueRow[] = currentTrack
    ? [{ title: currentTrack.title, artist: currentTrack.artist, duration: queueDurationLabel(currentTrack.durationMs), artworkUrl: currentTrack.artworkUrl }]
    : [{ title: 'Esperando tema', artist: 'YouTube Music', duration: '--:--' }];
  const source = miniRows.length ? miniRows : fallbackRows;
  const html = source.map((item, index) => `
    <span class="${index === 0 ? 'is-current' : ''}">
      <b>${index + 1}</b>
      ${item.artworkUrl
        ? `<i class="mini-cover" style="background-image:linear-gradient(135deg, rgba(0,0,0,.12), rgba(0,0,0,.24)), url('${escapeAttribute(item.artworkUrl).replace(/'/g, '&#39;')}')"></i>`
        : `<i class="mini-cover mini-cover--${index % 2 ? 'alt' : 'pink'}"></i>`}
      <em>${escapeText(item.title)}</em>
      <small>${escapeText(item.duration ?? '')}</small>
    </span>
  `).join('');
  card.querySelectorAll<HTMLElement>('.showcase-card--queue .showcase-mini-list, .showcase-card--queue-mini .showcase-mini-list')
    .forEach((list) => { list.innerHTML = html; });
  card.querySelectorAll<HTMLElement>('.showcase-card--queue-mini .showcase-card__head small')
    .forEach((label) => { label.textContent = `${rows.length || source.length} canciones`; });
};

const renderPlayerAssetSatellites = (assets: AssetEntry[], activeAssetKey?: string): void => {
  const items = assets.slice(0, 5);
  const html = items.map(({ asset, index, previewUrl }) => `
    <button class="asset-satellite-chip ${asset.key === activeAssetKey ? 'is-selected' : ''}" type="button" data-action="apply-asset" data-index="${index}" title="${escapeAttribute(asset.name ?? asset.key)}">
      <img src="${escapeAttribute(previewUrl)}" alt="">
    </button>
  `).join('');
  const add = '<button class="asset-satellite-chip showcase-add" type="button" data-action="open-asset-modal">+</button>';
  card.querySelectorAll<HTMLElement>('.showcase-asset-grid')
    .forEach((grid) => { grid.innerHTML = html ? `${html}${add}` : add; });
};

const lyricsSatelliteLines = (): string[] => {
  const saved = currentSavedLyrics();
  if (!saved) return ['Sin lyrics guardadas todavía', 'Buscá fuentes en Letras', 'o pegá LRC manual'];
  const synced = saved.syncedLyrics ? parseLrc(saved.syncedLyrics) : [];
  if (synced.length > 0) {
    const video = findActivePlaybackVideo();
    const currentMs = video ? Math.round(video.currentTime * 1000) : currentTrack?.positionMs ?? 0;
    const index = Math.max(0, activeLyricsLineIndex(synced, currentMs, saved.offsetMs));
    return synced.slice(Math.max(0, index - 1), index + 2).map((line) => line.text).filter(Boolean);
  }
  return saved.plainLyrics.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(0, 3);
};

const renderPlayerLyricsSatellites = (): void => {
  const lines = lyricsSatelliteLines();
  const [active = 'Lyrics Studio', ...rest] = lines;
  card.querySelectorAll<HTMLElement>('.showcase-card--lyrics, .showcase-card--lyrics-mini').forEach((panel) => {
    const strong = panel.querySelector<HTMLElement>('.lyrics-live-line');
    const smalls = panel.querySelectorAll<HTMLElement>('small:not(.showcase-card__head small)');
    if (strong) strong.innerHTML = escapeText(active);
    smalls.forEach((small, index) => { small.innerHTML = escapeText(rest[index] ?? ''); });
  });
};

const renderPlayerTimelineTicks = (durationMs?: number): void => {
  if (!timelineTicks) return;
  const duration = durationMs ?? currentDurationMs();
  if (!duration) {
    timelineTicks.innerHTML = '';
    return;
  }
  const chapterMarks = activeChapters
    .filter((chapter) => chapter.startMs > 0 && chapter.startMs < duration)
    .slice(0, 80)
    .map((chapter) => ({
      left: Math.max(0, Math.min(100, (chapter.startMs / duration) * 100)),
      title: chapter.title,
      startMs: chapter.startMs,
    }));
  timelineTicks.innerHTML = chapterMarks.map((mark) => `<button type="button" data-action="seek-chapter" data-start-ms="${mark.startMs}" style="left:${mark.left}%" title="${escapeAttribute(mark.title)}" aria-label="Ir a ${escapeAttribute(mark.title)}"></button>`).join('');
};

const renderAssets = (): void => {
  const assets = orderAssetEntries(visibleDiscordAssetEntries());
  const activeAssetKey = selectedAssetKey();
  renderPlayerAssetSatellites(assets, activeAssetKey);
  const search = assetSearch?.value.trim().toLocaleLowerCase() ?? '';
  const filtered = assets.filter(({ asset }) => {
    const label = `${asset.name ?? ''} ${asset.key}`.toLocaleLowerCase();
    return !search || label.includes(search);
  });

  if (quickAssets) {
    const quickItems = assets.slice(0, 3).map(({ asset, index, previewUrl }) => `
      <button class="asset-quick ${asset.key === activeAssetKey ? 'is-selected' : ''}" type="button" data-action="apply-asset" data-index="${index}" title="${escapeAttribute(asset.name ?? asset.key)}">
        <img src="${escapeAttribute(previewUrl)}" alt="">
        <span>${escapeText(asset.name ?? asset.key)}</span>
      </button>
    `).join('');
    quickAssets.innerHTML = quickItems
      ? `${quickItems}<button class="asset-quick asset-quick--add" type="button" data-action="open-asset-modal"><span class="asset-add-plus">+</span><span>Agregar</span></button>`
      : '<div class="empty empty-state-card empty-state-card--compact asset-empty"><strong>Sin portadas sincronizadas</strong><span>Abrí el selector o sincronizá assets desde Discord para llenar esta zona.</span></div>';
  }

  if (!assetGrid) return;
  if (assetCounter) {
    const recentCount = assets.filter(({ asset }) => recentAssetKeys.includes(asset.key)).length;
    assetCounter.textContent = search
      ? `Mostrando ${filtered.length} de ${assets.length} assets - ${recentCount} recientes`
      : `Mostrando ${assets.length} assets - ${recentCount} recientes primero`;
  }
  if (filtered.length === 0) {
    assetGrid.innerHTML = '<div class="empty empty-state-card asset-empty asset-empty--grid"><strong>Sin portadas disponibles</strong><span>No hay previews cargadas para esta búsqueda. Probá limpiando el filtro o sincronizando assets desde el portal.</span></div>';
    return;
  }

  assetGrid.innerHTML = filtered.map(({ asset, index, previewUrl }) => `
    <button class="asset-chip ${asset.key === activeAssetKey ? 'is-selected' : ''} ${recentAssetKeys.includes(asset.key) ? 'is-recent' : ''}" type="button" data-action="apply-asset" data-index="${index}">
      <img src="${escapeAttribute(previewUrl)}" alt="">
      <span>${escapeText(asset.name ?? asset.key)}</span>
      <small>${escapeText(asset.key)}</small>
    </button>
  `).join('');
};

const fallbackQueue = () => [
  currentTrack ? {
    title: currentTrack.title,
    artist: currentTrack.artist,
    duration: currentTrack.durationMs ? `${Math.floor(currentTrack.durationMs / 60000)}:${String(Math.floor((currentTrack.durationMs % 60000) / 1000)).padStart(2, '0')}` : undefined,
    artworkUrl: currentTrack.artworkUrl,
    sourceIndex: 0,
  } : { title: 'Esperando canción', artist: 'YouTube Music', duration: '--:--' },
  { title: 'Siguiente pista detectada por YouTube Music', artist: 'Se completa cuando la cola esta visible', duration: 'Auto' },
  { title: 'Playlist activa', artist: selectedPlaylist || 'Tu fila', duration: 'Scroll' },
];

const currentTrackQueueRow = () => currentTrack ? {
  title: currentTrack.title,
  artist: currentTrack.artist,
  duration: currentTrack.durationMs ? `${Math.floor(currentTrack.durationMs / 60000)}:${String(Math.floor((currentTrack.durationMs % 60000) / 1000)).padStart(2, '0')}` : undefined,
  artworkUrl: currentTrack.artworkUrl,
  sourceIndex: 0,
} : undefined;

const hasPortraitForQueueItem = (item: { title: string; artist?: string }): boolean => {
  if (currentTrack && item.title === currentTrack.title) return Boolean(resolvePortrait(currentTrack, assignments));
  const titleKey = item.title.toLocaleLowerCase();
  const artistKey = item.artist?.toLocaleLowerCase();
  return assignments.some((assignment) => {
    const key = assignment.key.toLocaleLowerCase();
    return (
      (assignment.scope === 'track' && key === titleKey)
      || (assignment.scope === 'artist' && artistKey === key)
      || assignment.scope === 'fallback'
    );
  });
};

const renderQueueAndPlaylists = (): void => {
  const queue = readYouTubeMusicQueue();
  const currentRow = currentTrackQueueRow();
  const queueWithCurrent = currentRow && !queue.some((item) => item.title === currentRow.title)
    ? [currentRow, ...queue]
    : queue;
  const allRows = queueWithCurrent.length ? queueWithCurrent : fallbackQueue();
  const rows = allRows.filter((item) => {
    if (queueFilter === 'portrait') return hasPortraitForQueueItem(item);
    if (queueFilter === 'unassigned') return !hasPortraitForQueueItem(item);
    return true;
  });
  const playlists = readYouTubeMusicPlaylists();
  renderPlayerQueueSatellites(allRows);

  const playlistRows: Array<{ title: string; subtitle?: string; artworkUrl?: string }> = playlists.length ? playlists : [
    { title: 'Tu fila', subtitle: 'Actual' },
    { title: 'Musica que te gusto', subtitle: 'Playlist' },
    { title: 'Nightcore List ^^', subtitle: 'Playlist' },
    { title: 'Mixy nym', subtitle: 'Playlist' },
  ];

  if (queueHeading) queueHeading.textContent = selectedPlaylist || 'Tu fila actual';
  if (queueCount) queueCount.textContent = `${rows.length} canciones${queueFilter !== 'all' ? ` - ${queueFilter}` : ''}`;
  portraitFilterButton?.classList.toggle('is-active', queueFilter === 'portrait');
  unassignedFilterButton?.classList.toggle('is-active', queueFilter === 'unassigned');
  if (queueList) {
    const previousScrollTop = queueList.scrollTop;
    const markup = rows.map((item, index) => `
      <button class="queue-row ${currentTrack && item.title === currentTrack.title ? 'is-playing' : ''}" type="button" data-action="queue-row" data-index="${item.sourceIndex ?? index}" data-order="${index + 1}">
        ${item.artworkUrl ? `<img src="${escapeAttribute(item.artworkUrl)}" alt="">` : '<span class="queue-placeholder"></span>'}
        <span class="queue-row__copy">
          <strong>${escapeText(item.title)}</strong>
          <span>${escapeText(item.artist ?? 'YouTube Music')}</span>
        </span>
        <time>${escapeText(item.duration ?? '')}</time>
        <span class="queue-menu" aria-hidden="true">⋮</span>
      </button>
    `).join('');
    if (lastQueueMarkup !== markup) {
      queueList.innerHTML = markup;
      lastQueueMarkup = markup;
      queueList.scrollTop = stableScrollTop(previousScrollTop, queueList.scrollHeight, queueList.clientHeight);
    }
  }

  if (playlistStrip) {
    const assetEntries = visibleDiscordAssetEntries();
    playlistStrip.innerHTML = playlistRows.map((playlist, index) => {
      const coverUrl = playlist.artworkUrl ?? assetEntries[index % Math.max(assetEntries.length, 1)]?.previewUrl ?? currentTrack?.artworkUrl;
      return `
      <button class="playlist-pill ${playlist.title === selectedPlaylist ? 'is-active' : ''}" type="button" data-action="select-playlist" data-title="${escapeAttribute(playlist.title)}">
        ${coverUrl
          ? `<img class="playlist-art playlist-art--image" src="${escapeAttribute(coverUrl)}" alt="">`
          : `<span class="playlist-art playlist-art--fallback">${escapeText(playlist.title.slice(0, 1) || String(index + 1))}</span>`}
        <strong>${escapeText(playlist.title)}</strong>
        <span>${escapeText(playlist.subtitle ?? 'Playlist')}</span>
      </button>`;
    }).join('');
  }
};

const renderDrawer = (): void => {
  renderPortraitUi();
  renderAssets();
  renderQueueAndPlaylists();
};

const renderPortraitUi = (): void => {
  const portrait = currentPortrait();
  const imageUrl = portrait?.imageUrl ?? currentTrack?.artworkUrl ?? '';
  if (title) title.textContent = portrait?.richPresence?.title ?? currentTrack?.title ?? 'Esperando reproducción';
  if (artist) artist.textContent = portrait?.richPresence?.artist ?? currentTrack?.artist ?? 'La extensión está lista';
  if (image) {
    image.hidden = !imageUrl;
    if (imageUrl && image.src !== imageUrl) image.src = imageUrl;
  }
  if (nowTitle) nowTitle.textContent = currentTrack?.title ?? 'Sin canción detectada';
  if (nowArtist) nowArtist.textContent = currentTrack
    ? [currentTrack.artist, currentTrack.album].filter(Boolean).join(' - ')
  : 'Reproducí algo en YouTube Music.';
  if (playerNowTitle) playerNowTitle.textContent = currentTrack?.title ?? 'Sin canción detectada';
  if (playerNowArtist) playerNowArtist.textContent = currentTrack
    ? [currentTrack.artist, currentTrack.album].filter(Boolean).join(' ? ')
    : 'Reproducí algo en YouTube Music.';
  if (playerNowCover) {
    playerNowCover.style.backgroundImage = imageUrl
      ? `linear-gradient(135deg, rgba(0,0,0,.08), rgba(0,0,0,.2)), url("${imageUrl.replace(/"/g, '%22')}")`
      : '';
  }
  if (discImage) {
    discImage.hidden = !imageUrl;
    if (imageUrl && discImage.src !== imageUrl) discImage.src = imageUrl;
  }
  [previewDot, richMiniDot].forEach((dot) => {
    if (!dot) return;
    dot.style.backgroundImage = imageUrl
      ? `linear-gradient(135deg, rgba(0,0,0,.08), rgba(0,0,0,.26)), url("${imageUrl.replace(/"/g, '%22')}")`
      : '';
  });
  if (status) status.textContent = statusLabels[nativeStatus];
  renderPreview();
  renderPitchUi();
  renderReverbUi();
  renderAmbientUi();
  renderSpectrumUi();
  if (spectrumSetting.enabled) void startSpectrum();
  if (studioView === 'lyrics') renderLyricsStudio();
  renderChapters();
  updateTheme();
};

const renderTrack = (
  track: TrackSnapshot,
  portrait?: PortraitAssignment,
  nextNativeStatus: NativeStatus = 'disconnected',
): void => {
  const previousTrackId = currentTrack?.id;
  currentTrack = track;
  nativeStatus = nextNativeStatus;
  if (track.id !== previousTrackId) {
    const loop = chapterLoops[track.id];
    selectedChapterId = '';
    openChapterMenuId = '';
    loopStartChapterId = loop?.startChapterId ?? '';
    loopEndChapterId = loop?.endChapterId ?? '';
    chapterRangePickMode = 'idle';
    if (loop) startChapterLoopTicker();
    else stopChapterLoopTicker();
    lyricsResults = [];
    lyricsLookupTrack = undefined;
    provisionalRecognition = undefined;
    recognitionStatus = '';
  }
  applyPitchPercent(currentPitchPercent(), false);
  applyVolumeUi(experienceSettings.volumeUi, false);
  void applyReverbToVideo(findActivePlaybackVideo(), currentReverbSetting());
  void applyAmbientToVideo(findActivePlaybackVideo(), ambientSetting);
  assignments = mergePublishedPortrait(assignments, track, portrait);
  renderPortraitUi();
  renderPlayerTimeline();
  if (track.id !== previousTrackId) void loadChaptersForTrack(track);
};

const refreshState = async (): Promise<void> => {
  const [state, recentStorage] = await Promise.all([
    chrome.runtime.sendMessage({ type: 'state.get' }) as Promise<ExtensionState>,
    chrome.storage.local.get([RECENT_ASSET_KEYS_KEY, PITCH_SETTINGS_KEY, CUSTOM_CHAPTERS_KEY, CHAPTER_LOOPS_KEY, REVERB_SETTINGS_KEY, AMBIENT_SETTING_KEY, SAVED_LYRICS_KEY, RECOGNITION_ALIASES_KEY, SPECTRUM_SETTINGS_KEY, EXPERIENCE_SETTINGS_KEY]),
  ]);
  assignments = state.assignments ?? [];
  discordAssets = state.discordAssets ?? [];
  recentAssetKeys = sanitizeRecentAssetKeys(recentStorage[RECENT_ASSET_KEYS_KEY]);
  pitchSettings = sanitizePitchSettings(recentStorage[PITCH_SETTINGS_KEY]);
  customChapters = sanitizeChapterSets(recentStorage[CUSTOM_CHAPTERS_KEY]);
  chapterLoops = sanitizeChapterLoops(recentStorage[CHAPTER_LOOPS_KEY]);
  reverbSettings = sanitizeReverbSettings(recentStorage[REVERB_SETTINGS_KEY]);
  ambientSetting = sanitizeAmbientSetting(recentStorage[AMBIENT_SETTING_KEY]);
  spectrumSetting = sanitizeSpectrumSetting(recentStorage[SPECTRUM_SETTINGS_KEY]);
  experienceSettings = sanitizeExperienceSettings(recentStorage[EXPERIENCE_SETTINGS_KEY]);
  savedLyrics = sanitizeSavedLyrics(recentStorage[SAVED_LYRICS_KEY]);
  recognitionAliases = sanitizeRecognitionAliases(recentStorage[RECOGNITION_ALIASES_KEY]);
  currentTrack = readYouTubeMusicPlayer() ?? state.currentTrack ?? currentTrack;
  if (currentTrack) currentTrackId = currentTrack.id;
  nativeStatus = state.nativeStatus ?? nativeStatus;
  hydrateExperienceSettingsForm();
  updateTheme();
  applyVolumeUi(experienceSettings.volumeUi, false);
  if (currentTrack) renderTrack(currentTrack, resolvePortrait(currentTrack, assignments), nativeStatus);
  else void loadChaptersForTrack(undefined);
  hydrateRichForm();
  renderDrawer();
  if (currentTrack) void loadChaptersForTrack(currentTrack);
};

const trackWithPresenceRuntime = (track: TrackSnapshot): TrackSnapshot => {
  if (sessionRandomTitleTrackId !== track.id) {
    sessionRandomTitleTrackId = track.id;
    sessionRandomTitle = pickRandomItem(experienceSettings.presence.names) ?? '';
  }
  const chapter = activeChapters[findActiveChapterIndex(activeChapters, track.positionMs ?? 0)];
  const randomPortrait = randomPortraitForCurrentTrack();
  return {
    ...track,
    runtime: {
      linkEnabled: experienceSettings.presence.linkEnabled,
      title: experienceSettings.presence.randomTitleEnabled ? sessionRandomTitle || undefined : undefined,
      chapterTitle: chapter?.title,
      pitchPercent: currentPitchPercent(),
      reverbEnabled: currentReverbSetting().enabled,
      ambient: ambientPresenceLabel(ambientSetting),
      portrait: randomPortrait
        ? {
          imageUrl: randomPortrait.imageUrl,
          assetKey: randomPortrait.discordImage?.kind === 'asset' ? randomPortrait.discordImage.value : undefined,
        }
        : undefined,
    },
  };
};

const publishCurrentTrackOnce = async (force = false): Promise<void> => {
  const requestId = ++publishRequestId;
  const track = readYouTubeMusicPlayer();
  if (!track) {
    if (drawer && !drawer.hidden) renderQueueAndPlaylists();
    return;
  }
  const metadataChanged = track.title !== currentTrack?.title || track.artist !== currentTrack?.artist;
  if (!shouldPublishTrack(currentTrackId, track.id, force) && !metadataChanged) {
    currentTrack = track;
    if (drawer && !drawer.hidden) renderQueueAndPlaylists();
    return;
  }

  currentTrackId = track.id;
  sentStoppedState = false;
  renderTrack(track, undefined, nativeStatus);
  renderQueueAndPlaylists();
  const runtimeTrack = trackWithPresenceRuntime(track);
  const response = await chrome.runtime.sendMessage({
    type: 'track.update',
    payload: runtimeTrack,
  });
  if (requestId !== publishRequestId || currentTrackId !== track.id) return;
  renderTrack(runtimeTrack, response?.portrait, response?.nativeStatus);
  hydrateRichForm();
  renderQueueAndPlaylists();
};

const presencePublishTask = new CoalescedTask(publishCurrentTrackOnce);
const publishCurrentTrack = (force = false): Promise<void> => presencePublishTask.run(force);

const scheduleUiRefresh = (...delays: number[]): void => {
  for (const delay of delays) {
    window.setTimeout(() => {
      void publishCurrentTrack(true);
      renderQueueAndPlaylists();
    }, delay);
  }
};

const scheduleSoftRefresh = (): void => {
  if (softRefreshTimer) window.clearTimeout(softRefreshTimer);
  softRefreshTimer = window.setTimeout(() => {
    void publishCurrentTrack();
    if (drawer && !drawer.hidden) renderQueueAndPlaylists();
  }, 180);
};

const scheduleMediaRefresh = (): void => {
  if (mediaRefreshTimer) window.clearTimeout(mediaRefreshTimer);
  mediaRefreshTimer = window.setTimeout(() => void publishCurrentTrack(), 110);
};

const isPlaybackActive = (): boolean => {
  const video = findActivePlaybackVideo();
  return Boolean(video && !video.paused && !video.ended);
};

const sendPresenceHeartbeat = async (): Promise<void> => {
  if (!isPlaybackActive()) {
    if (sentStoppedState) return;
    sentStoppedState = true;
    await chrome.runtime.sendMessage({ type: 'presence.clear' });
    return;
  }

  const track = readYouTubeMusicPlayer();
  if (!track) return;
  sentStoppedState = false;
  await chrome.runtime.sendMessage({ type: 'presence.heartbeat', payload: trackWithPresenceRuntime(track) });
};

let previousRootOverflow = '';
let previousBodyOverflow = '';

const setPanelOpen = (open: boolean): void => {
  if (!drawer || !toggleButton) return;
  drawer.hidden = !open;
  if (pageBackdrop) pageBackdrop.hidden = !open;
  toggleButton.setAttribute('aria-expanded', String(open));
  if (open) {
    previousRootOverflow = document.documentElement.style.overflow;
    previousBodyOverflow = document.body.style.overflow;
    host.dataset.previousRootOverflow = previousRootOverflow;
    host.dataset.previousBodyOverflow = previousBodyOverflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    void refreshState();
    scheduleUiRefresh(160, 650);
  } else {
    document.documentElement.style.overflow = host.dataset.previousRootOverflow ?? previousRootOverflow;
    document.body.style.overflow = host.dataset.previousBodyOverflow ?? previousBodyOverflow;
    delete host.dataset.previousRootOverflow;
    delete host.dataset.previousBodyOverflow;
  }
};

const clickYouTubeMusicControl = (selectors: string[]): boolean => {
  const button = selectors
    .map((selector) => document.querySelector<HTMLElement>(selector))
    .find(Boolean);
  if (!button) return false;
  button.click();
  return true;
};

const toggleVideoPlayback = (): void => {
  if (clickYouTubeMusicControl([
    '#play-pause-button',
    'ytmusic-player-bar .play-pause-button',
    'ytmusic-player-bar tp-yt-paper-icon-button[title*="Play"]',
    'ytmusic-player-bar tp-yt-paper-icon-button[title*="Pause"]',
  ])) return;
  const video = findActivePlaybackVideo();
  if (!video) return;
  if (video.paused) void video.play();
  else video.pause();
};

const seekToChapter = (chapterId: string): void => {
  const chapter = activeChapters.find((candidate) => candidate.id === chapterId);
  const video = findActivePlaybackVideo();
  if (!chapter || !video) return;
  selectedChapterId = chapter.id;
  openChapterMenuId = '';
  video.currentTime = chapter.startMs / 1000;
  syncChapterProgress(video);
  renderChapters();
  void publishCurrentTrack(true);
};

const editChapter = (chapterId: string): void => {
  const chapter = activeChapters.find((candidate) => candidate.id === chapterId);
  if (!chapter) return;
  selectedChapterId = chapter.id;
  openChapterMenuId = '';
  editingChapterId = chapter.source === 'custom' ? chapter.id : `custom:${Date.now()}`;
  if (chapterTitleInput) chapterTitleInput.value = chapter.title;
  if (chapterStartInput) chapterStartInput.value = formatChapterTimestamp(chapter.startMs);
  renderChapters();
  setMessage('Editando copia personalizada del capítulo.', true);
};

const deleteChapter = async (chapterId: string): Promise<void> => {
  if (!currentTrack) return;
  const next = (customChapters[currentTrack.id] ?? []).filter((chapter) => chapter.id !== chapterId);
  if (selectedChapterId === chapterId) selectedChapterId = '';
  if (openChapterMenuId === chapterId) openChapterMenuId = '';
  await saveCustomChaptersForCurrentTrack(next);
  clearChapterEditor();
  setMessage('Capítulo eliminado.', true);
};

const resetPitch = (): void => {
  if (experienceSettings.fixedAudio.pitchEnabled) {
    void persistExperienceSettings({
      ...experienceSettings,
      fixedAudio: { ...experienceSettings.fixedAudio, pitchPercent: 0 },
    });
    applyPitchPercent(0, false);
    return;
  }
  if (!currentTrack) return applyPitchPercent(0, false);
  const { [currentTrack.id]: _removed, ...remaining } = pitchSettings;
  pitchSettings = remaining;
  applyPitchPercent(0, false);
  void chrome.storage.local.set({ [PITCH_SETTINGS_KEY]: pitchSettings });
};

const saveAssignment = async (overrides: Partial<PortraitAssignment> = {}): Promise<void> => {
  const scope = (scopeInput?.value ?? 'track') as PortraitAssignment['scope'];
  const key = currentKeyForScope(scope);
  if (!key) return setMessage('Esta canción no expone ese dato todavía.');

  const existing = scopedAssignment();
  const imageUrl = overrides.imageUrl ?? existing?.imageUrl ?? currentTrack?.artworkUrl ?? '';
  if (!imageUrl) return setMessage('Necesitas una portada actual o un asset con preview.');

  const assignment: PortraitAssignment = {
    ...existing,
    scope,
    key,
    imageUrl,
    discordImage: overrides.discordImage ?? existing?.discordImage,
    richPresence: richPayloadFromForm(),
    theme: themePayloadFromForm(),
  };
  const currentSave = ++saveVersion;
  ignoreStorageUntil = Date.now() + 1_200;
  assignments = upsertPortrait(assignments, assignment);
  setMessage('Aplicado. Guardando en segundo plano...', true);
  if (currentTrack) renderTrack(currentTrack, resolvePortrait(currentTrack, assignments), nativeStatus);
  renderAssets();

  try {
    const response = await chrome.runtime.sendMessage({
      type: 'portraits.save',
      payload: assignment,
    });
    if (currentSave !== saveVersion) return;
    ignoreStorageUntil = 0;
    assignments = response.assignments ?? assignments;
    nativeStatus = response.nativeStatus ?? nativeStatus;
    setMessage('Configuracion guardada.', true);
    if (currentTrack) renderTrack(currentTrack, resolvePortrait(currentTrack, assignments), nativeStatus);
    renderAssets();
  } catch {
    ignoreStorageUntil = 0;
    if (currentSave === saveVersion) setMessage('No se pudo guardar. Revisá la extensión.', false);
  }
};

const applyAsset = async (index: number): Promise<void> => {
  const asset = discordAssets[index];
  const previewUrl = asset ? previewUrlForDiscordAsset(asset) : '';
  if (!asset || !previewUrl) return setMessage('Ese asset no tiene preview usable.');
  if (assetModal) assetModal.hidden = true;
  void rememberRecentAsset(asset.key);
  void saveAssignment({
    imageUrl: previewUrl,
    discordImage: { kind: 'asset', value: asset.key },
  });
};

const seekTimelineAtRatio = (ratio: number): void => {
  const video = findActivePlaybackVideo();
  if (!video || !Number.isFinite(video.duration)) return;
  video.currentTime = Math.max(0, Math.min(1, ratio)) * video.duration;
  renderPlayerTimeline();
};

timelineInput?.addEventListener('input', () => {
  seekTimelineAtRatio(Number(timelineInput.value) / 100);
});

card.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');
  if (!button) return;
  const action = button.dataset.action;

  if (action === 'toggle-panel') {
    event.preventDefault();
    event.stopPropagation();
    setPanelOpen(toggleButton?.getAttribute('aria-expanded') !== 'true');
    return;
  }
  if (action === 'set-studio-view') {
    const nextView = button.dataset.view;
    setStudioView(['player', 'queue', 'portraits', 'rich', 'chapters', 'lyrics', 'reverb', 'ambient'].includes(nextView ?? '') ? nextView as StudioView : 'player');
    return;
  }
  if (action === 'open-options') {
    void chrome.runtime.sendMessage({ type: 'options.open' });
    return;
  }
  if (action === 'diagnostics') {
    setMessage(`Estado Discord: ${statusLabels[nativeStatus]}`, nativeStatus === 'connected');
    return;
  }
  if (action === 'open-asset-modal') {
    if (assetModal) assetModal.hidden = false;
    renderAssets();
    return;
  }
  if (action === 'close-asset-modal') {
    if (assetModal) assetModal.hidden = true;
    return;
  }
  if (action === 'apply-asset') {
    void applyAsset(Number(button.dataset.index));
    return;
  }
  if (action === 'save-rich') {
    updateExperienceSettingsFromForm();
    void saveAssignment();
    return;
  }
  if (action === 'reset-pitch') {
    resetPitch();
    return;
  }
  if (action === 'refresh-chapters') {
    void loadChaptersForTrack(currentTrack);
    return;
  }
  if (action === 'save-chapter') {
    void saveChapterFromEditor();
    return;
  }
  if (action === 'clear-chapter-editor') {
    clearChapterEditor();
    return;
  }
  if (action === 'seek-timeline') {
    if (!timelineBar) return;
    const bounds = timelineBar.getBoundingClientRect();
    seekTimelineAtRatio(seekRatioFromPointer((event as MouseEvent).clientX, bounds.left, bounds.width));
    return;
  }
  if (action === 'seek-chapter') {
    const startMs = Number(button.dataset.startMs);
    if (Number.isFinite(startMs)) {
      const video = findActivePlaybackVideo();
      if (video) video.currentTime = Math.max(0, startMs / 1000);
      renderPlayerTimeline();
      return;
    }
    if (chapterRangePickMode !== 'idle') {
      void pickVisualLoopRangeChapter(button.dataset.id ?? '');
      return;
    }
    seekToChapter(button.dataset.id ?? '');
    return;
  }
  if (action === 'toggle-chapter-menu') {
    toggleChapterMenu(button.dataset.id ?? '');
    return;
  }
  if (action === 'loop-chapter') {
    void loopChapter(button.dataset.id ?? '');
    return;
  }
  if (action === 'edit-chapter') {
    editChapter(button.dataset.id ?? '');
    return;
  }
  if (action === 'delete-chapter') {
    void deleteChapter(button.dataset.id ?? '');
    return;
  }
  if (action === 'set-loop-start') {
    setLoopEndpoint(button.dataset.id ?? '', 'start');
    return;
  }
  if (action === 'set-loop-end') {
    setLoopEndpoint(button.dataset.id ?? '', 'end');
    return;
  }
  if (action === 'loop-current-chapter') {
    void loopCurrentChapter();
    return;
  }
  if (action === 'loop-selected-range') {
    void loopSelectedRange();
    return;
  }
  if (action === 'save-custom-loop') {
    void saveCustomLoop();
    return;
  }
  if (action === 'clear-chapter-loop') {
    void clearChapterLoop();
    return;
  }
  if (action === 'lyrics-search') {
    void searchLyrics();
    return;
  }
  if (action === 'lyrics-recognize-audio') {
    void recognizeLyricsByAudio();
    return;
  }
  if (action === 'lyrics-confirm-recognition') {
    void confirmRecognitionForLyrics();
    return;
  }
  if (action === 'lyrics-dismiss-recognition') {
    dismissRecognition();
    return;
  }
  if (action === 'lyrics-use-result') {
    void saveLyricsResult(Number(button.dataset.index));
    return;
  }
  if (action === 'lyrics-save-manual') {
    void saveManualLyrics();
    return;
  }
  if (action === 'lyrics-clear') {
    void clearLyrics();
    return;
  }
  if (action === 'lyrics-seek-line') {
    const line = activeLyricsLines[Number(button.dataset.index)];
    const video = findActivePlaybackVideo();
    if (line && video) video.currentTime = Math.max(0, line.startMs / 1000);
    return;
  }
  if (action === 'spectrum-toggle') {
    const enabled = !(spectrumSetting.enabled && spectrumSetting.mode !== 'off');
    void persistSpectrumSetting(readSpectrumForm({ enabled, mode: enabled ? (spectrumSetting.mode === 'off' ? 'radial' : spectrumSetting.mode) : 'off' }));
    return;
  }
  if (action === 'spectrum-mode') {
    const mode = button.dataset.mode as SpectrumMode | undefined;
    if (!mode || !['off', 'radial', 'bars', 'waveform', 'pulse', 'particles'].includes(mode)) return;
    void persistSpectrumSetting(readSpectrumForm({ enabled: mode !== 'off', mode }));
    return;
  }
  if (action === 'reverb-toggle') {
    void toggleReverb();
    return;
  }
  if (action === 'reverb-save') {
    void persistReverbSetting(readReverbForm({ enabled: currentReverbSetting().enabled }));
    return;
  }
  if (action === 'reverb-preset') {
    const presetId = button.dataset.preset as ReverbPresetId | undefined;
    const preset = reverbPresets.find((candidate) => candidate.id === presetId);
    const setting = presetId ? reverbPresetSetting(presetId) : undefined;
    if (!setting || !preset) {
      setMessage('Perfil de reverb no disponible.');
      return;
    }
    void persistReverbSetting(setting);
    if (typeof preset.pitchPercent === 'number') applyPitchPercent(preset.pitchPercent, true);
    return;
  }
  if (action === 'reverb-reset') {
    void resetReverb();
    return;
  }
  if (action === 'ambient-toggle') {
    toggleAmbient();
    return;
  }
  if (action === 'ambient-preset') {
    const preset = button.dataset.preset as AmbientPresetId | undefined;
    if (!preset || !ambientPresets.some((candidate) => candidate.id === preset)) return;
    void persistAmbientSetting({
      ...ambientSetting,
      enabled: true,
      preset,
      updatedAt: new Date().toISOString(),
    });
    return;
  }
  if (action === 'seek-selected-chapter') {
    const chapter = selectedChapter();
    if (chapter) seekToChapter(chapter.id);
    return;
  }
  if (action === 'loop-selected-chapter') {
    const chapter = selectedChapter();
    if (chapter) void loopChapter(chapter.id);
    return;
  }
  if (action === 'set-selected-loop-start') {
    const chapter = selectedChapter();
    if (chapter) setLoopEndpoint(chapter.id, 'start');
    return;
  }
  if (action === 'set-selected-loop-end') {
    const chapter = selectedChapter();
    if (chapter) setLoopEndpoint(chapter.id, 'end');
    return;
  }
  if (action === 'edit-selected-chapter') {
    const chapter = selectedChapter();
    if (chapter) editChapter(chapter.id);
    return;
  }
  if (action === 'delete-selected-chapter') {
    const chapter = selectedChapter();
    if (chapter) void deleteChapter(chapter.id);
    return;
  }
  if (action === 'queue-help') {
    setMessage('Usá la rueda del ratón sobre la cola o playlists para navegar sin mover YouTube Music.', true);
    return;
  }
  if (action === 'force-sync') {
    if (currentTrack) void chrome.runtime.sendMessage({ type: 'track.update', payload: trackWithPresenceRuntime(currentTrack) });
    setMessage('Sincronizando Rich Presence...', true);
    return;
  }
  if (action === 'reset-rich') {
    if (richTitleInput) richTitleInput.value = '';
    if (richArtistInput) richArtistInput.value = '';
    if (richStatusInput) richStatusInput.value = '';
    setCheckbox('showTitle', true);
    setCheckbox('showArtist', true);
    setCheckbox('showAlbum', false);
    setCheckbox('showTime', true);
    setCheckbox('showStatus', true);
    setMessage('Metadata preparada para reset. Guarda para aplicar.', true);
    renderPreview();
    return;
  }
  if (action === 'select-playlist') {
    selectedPlaylist = button.dataset.title ?? '';
    const opened = openYouTubeMusicPlaylist(selectedPlaylist);
    renderQueueAndPlaylists();
    scheduleUiRefresh(opened ? 450 : 120, opened ? 1_200 : 350, opened ? 2_000 : 700);
    return;
  }
  if (action === 'return-current') {
    selectedPlaylist = '';
    queueFilter = 'all';
    renderQueueAndPlaylists();
    return;
  }
  if (action === 'queue-row') {
    const played = playYouTubeMusicQueueItem(Number(button.dataset.index));
  setMessage(played ? 'Reproduciendo selección de la cola.' : 'No pude accionar esa fila de YouTube Music.', played);
    scheduleUiRefresh(120, 450, 900, 1_600);
    return;
  }
  if (action === 'filter-portrait') {
    queueFilter = queueFilter === 'portrait' ? 'all' : 'portrait';
    renderQueueAndPlaylists();
    return;
  }
  if (action === 'filter-unassigned') {
    queueFilter = queueFilter === 'unassigned' ? 'all' : 'unassigned';
    renderQueueAndPlaylists();
    return;
  }
  if (action === 'clear-unassigned') {
    queueFilter = 'unassigned';
    renderQueueAndPlaylists();
    setMessage('Mostrando canciones sin portada.', true);
    return;
  }
  if (action === 'batch-assign') {
    if (assetModal) assetModal.hidden = false;
    setMessage('Elegí una portada para asignar.', true);
    return;
  }
  if (action === 'export-metadata') {
    const payload = JSON.stringify({ currentTrack, portrait: currentPortrait(), exportedAt: new Date().toISOString() }, null, 2);
    void navigator.clipboard?.writeText(payload);
    setMessage('Metadata copiada al portapapeles.', true);
    return;
  }
  if (action === 'reset-original') {
    if (richTitleInput) richTitleInput.value = '';
    if (richArtistInput) richArtistInput.value = '';
    if (richStatusInput) richStatusInput.value = '';
    setCheckbox('showTitle', true);
    setCheckbox('showArtist', true);
    setCheckbox('showAlbum', false);
    setCheckbox('showTime', true);
    setCheckbox('showStatus', true);
    void saveAssignment({ imageUrl: currentTrack?.artworkUrl ?? currentPortrait()?.imageUrl });
    return;
  }
  if (action === 'shuffle') {
    clickYouTubeMusicControl(['.shuffle', '[aria-label*="Shuffle"]', '[title*="Shuffle"]']);
    return;
  }
  if (action === 'repeat') {
    clickYouTubeMusicControl(['.repeat', '[aria-label*="Repeat"]', '[title*="Repeat"]']);
    return;
  }
  if (action === 'previous') {
    clickYouTubeMusicControl(['.previous-button', 'ytmusic-player-bar .previous-button', '[aria-label="Previous"]']);
    return;
  }
  if (action === 'next') {
    clickYouTubeMusicControl(['.next-button', 'ytmusic-player-bar .next-button', '[aria-label="Next"]']);
    return;
  }
  if (action === 'play-pause') toggleVideoPlayback();
});

card.addEventListener('input', (event) => {
  const target = event.target as HTMLInputElement;
  if (target === assetSearch) renderAssets();
  if (target === pitchSlider) applyPitchPercent(Number(target.value), true);
  if (target === volumeSlider) {
    applyVolumeUi(Number(target.value), false);
    experienceSettings = { ...experienceSettings, volumeUi: Number(target.value) };
    scheduleExperienceSettingsSave();
  }
  if (target.name?.startsWith('reverb')) {
    applyReverbLive(readReverbForm({ enabled: currentReverbSetting().enabled }));
  }
  if (target.name === 'ambientVolume' || target.name === 'ambientIntensity') {
    applyAmbientLive(readAmbientForm());
  }
  if (target.name?.startsWith('spectrum')) {
    void persistSpectrumSetting(readSpectrumForm());
  }
  if (target.name?.startsWith('rich') || target.name?.startsWith('show')) renderPreview();
  if ([
    'themePreset',
    'backgroundMode',
    'randomPortraitEnabled',
    'randomPortraitOverride',
    'presenceLinkEnabled',
    'presenceRandomTitle',
    'presenceNames',
    'fixedPitchEnabled',
    'fixedReverbEnabled',
  ].includes(target.name)) scheduleExperienceSettingsSave();
  if (target.name === 'ambientPreset') {
    const preset = target.value as AmbientPresetId;
    void persistAmbientSetting(readAmbientForm({ enabled: preset !== 'off', preset }));
  }
  if (target.name === 'ambientSyncPlayback') {
    void persistAmbientSetting(readAmbientForm());
  }
});

card.addEventListener('change', (event) => {
  const target = event.target as HTMLInputElement | HTMLSelectElement;
  if ([
    'themePreset',
    'backgroundMode',
    'randomPortraitEnabled',
    'randomPortraitOverride',
    'presenceLinkEnabled',
    'presenceRandomTitle',
    'fixedPitchEnabled',
    'fixedReverbEnabled',
  ].includes(target.name)) scheduleExperienceSettingsSave();
});

scopeInput?.addEventListener('change', () => {
  hydrateRichForm();
  renderDrawer();
});

for (const scrollable of [queueList, playlistStrip]) {
  scrollable?.addEventListener('wheel', (event) => {
    if (!event.deltaY) return;
    event.preventDefault();
    scrollable.scrollBy({ top: event.deltaY, left: event.deltaY, behavior: 'smooth' });
  }, { passive: false });
}

const applyCurrentAudioSettings = (video: HTMLVideoElement): void => {
  applyVinylPitchToVideo(video, currentPitchPercent());
  video.volume = uiVolumeToMediaVolume(experienceSettings.volumeUi);
  void applyReverbToVideo(video, currentReverbSetting());
  void applyAmbientToVideo(video, ambientSetting).then(() => renderAmbientUi());
  if (spectrumSetting.enabled) void startSpectrum();
};

const attachVideoListeners = (): void => {
  const video = findActivePlaybackVideo();
  if (!video || video.dataset.portraitListenersAttached === 'true') return;
  video.dataset.portraitListenersAttached = 'true';
  applyCurrentAudioSettings(video);
  for (const eventName of ['play', 'loadedmetadata', 'durationchange', 'emptied']) {
    video.addEventListener(eventName, () => {
      sentStoppedState = false;
      applyCurrentAudioSettings(video);
      scheduleMediaRefresh();
    }, true);
  }
  video.addEventListener('timeupdate', () => {
    if (drawer && !drawer.hidden) syncChapterProgress(video);
  }, true);
};

document.addEventListener('play', (event) => {
  if (!isPlaybackVideoEvent(event)) return;
  sentStoppedState = false;
  applyCurrentAudioSettings(event.target);
  void publishCurrentTrack(true);
}, true);

document.addEventListener('seeked', (event) => {
  if (!isPlaybackVideoEvent(event)) return;
  void publishCurrentTrack(true);
}, true);

document.addEventListener('pause', (event) => {
  if (!isPlaybackVideoEvent(event)) return;
  void applyAmbientToVideo(event.target, ambientSetting).then(() => renderAmbientUi());
  window.setTimeout(() => {
    if (isPlaybackActive()) return;
    sentStoppedState = true;
    void chrome.runtime.sendMessage({ type: 'presence.clear' });
  }, 150);
}, true);

const observer = new MutationObserver(() => {
  attachVideoListeners();
  scheduleSoftRefresh();
});
observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
  characterData: true,
});

window.addEventListener('pagehide', () => stopAmbient(), { once: true });

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'local') return;
  if (Date.now() < ignoreStorageUntil && changes.portraitAssignments) return;
  if (changes.portraitAssignments) {
    assignments = (changes.portraitAssignments.newValue as PortraitAssignment[] | undefined) ?? assignments;
    renderPortraitUi();
    renderAssets();
  }
  if (changes.discordAssets) {
    discordAssets = (changes.discordAssets.newValue as DiscordAsset[] | undefined) ?? discordAssets;
    renderAssets();
  }
  if (changes[RECENT_ASSET_KEYS_KEY]) {
    recentAssetKeys = sanitizeRecentAssetKeys(changes[RECENT_ASSET_KEYS_KEY].newValue);
    renderAssets();
  }
  if (changes[PITCH_SETTINGS_KEY]) {
    pitchSettings = sanitizePitchSettings(changes[PITCH_SETTINGS_KEY].newValue);
    renderPitchUi();
  }
  if (changes[CUSTOM_CHAPTERS_KEY]) {
    customChapters = sanitizeChapterSets(changes[CUSTOM_CHAPTERS_KEY].newValue);
    void loadChaptersForTrack(currentTrack);
  }
  if (changes[CHAPTER_LOOPS_KEY]) {
    chapterLoops = sanitizeChapterLoops(changes[CHAPTER_LOOPS_KEY].newValue);
    const loop = currentChapterLoop();
    loopStartChapterId = loop?.startChapterId ?? '';
    loopEndChapterId = loop?.endChapterId ?? '';
    chapterRangePickMode = 'idle';
    if (loop) startChapterLoopTicker();
    else stopChapterLoopTicker();
    renderChapterExtras();
  }
  if (changes[REVERB_SETTINGS_KEY]) {
    reverbSettings = sanitizeReverbSettings(changes[REVERB_SETTINGS_KEY].newValue);
    renderReverbUi();
    void applyReverbToVideo(findActivePlaybackVideo(), currentTrack ? reverbSettings[currentTrack.id] : undefined);
  }
  if (changes[AMBIENT_SETTING_KEY]) {
    ambientSetting = sanitizeAmbientSetting(changes[AMBIENT_SETTING_KEY].newValue);
    renderAmbientUi();
    void applyAmbientToVideo(findActivePlaybackVideo(), ambientSetting);
    void publishCurrentTrack(true);
  }
  if (changes[SPECTRUM_SETTINGS_KEY]) {
    spectrumSetting = sanitizeSpectrumSetting(changes[SPECTRUM_SETTINGS_KEY].newValue);
    renderSpectrumUi();
    if (spectrumSetting.enabled) void startSpectrum();
    else stopSpectrum();
  }
  if (changes[EXPERIENCE_SETTINGS_KEY]) {
    const nextExperienceSettings = sanitizeExperienceSettings(changes[EXPERIENCE_SETTINGS_KEY].newValue);
    if (shouldResetRandomPortrait(experienceSettings, nextExperienceSettings)) {
      sessionRandomPortrait = emptyRandomPortraitSession();
    }
    experienceSettings = nextExperienceSettings;
    hydrateExperienceSettingsForm();
    updateTheme();
    renderPitchUi();
    renderReverbUi();
    applyVolumeUi(experienceSettings.volumeUi, false);
    void applyReverbToVideo(findActivePlaybackVideo(), currentReverbSetting());
    renderPortraitUi();
  }
  if (changes[SAVED_LYRICS_KEY]) {
    savedLyrics = sanitizeSavedLyrics(changes[SAVED_LYRICS_KEY].newValue);
    renderLyricsStudio();
  }
  if (changes[RECOGNITION_ALIASES_KEY]) {
    recognitionAliases = sanitizeRecognitionAliases(changes[RECOGNITION_ALIASES_KEY].newValue);
    renderLyricsStudio();
  }
  if (changes.currentTrack) {
    currentTrack = (changes.currentTrack.newValue as TrackSnapshot | undefined) ?? currentTrack;
    if (currentTrack) currentTrackId = currentTrack.id;
    renderPortraitUi();
    renderQueueAndPlaylists();
  }
});

const initializeContent = async (): Promise<void> => {
  setPanelOpen(false);
  await refreshState();
  setStudioView('player');
  attachVideoListeners();
  const video = findActivePlaybackVideo();
  if (video) applyCurrentAudioSettings(video);
  await publishCurrentTrack(true);
};

void initializeContent();
window.setInterval(renderPlayerTimeline, 500);
window.setInterval(() => void sendPresenceHeartbeat(), HEARTBEAT_INTERVAL_MS);

