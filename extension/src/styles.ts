export const portraitStyles = `
  :host {
    --portrait-accent: #ff2f6d;
    --portrait-accent-soft: rgba(255, 47, 109, 0.24);
    --portrait-bg: #050206;
    --portrait-surface: rgba(17, 17, 18, 0.96);
    --portrait-surface-2: rgba(28, 26, 29, 0.92);
    --portrait-surface-3: rgba(255, 255, 255, 0.055);
    --portrait-border: rgba(255, 255, 255, 0.12);
    --portrait-muted: rgba(255, 255, 255, 0.68);
    --portrait-subtle: rgba(255, 255, 255, 0.46);
    color: #fff;
    font-family: Inter, Roboto, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }

  *, *::before, *::after { box-sizing: border-box; }
  button, input, select { font: inherit; }
  h2, h3, p { margin: 0; }
  button { color: inherit; }
  [hidden] { display: none !important; }

  .portrait-shell {
    position: fixed;
    z-index: 2147483647;
    left: 18px;
    bottom: 92px;
    display: grid;
    gap: 12px;
    width: min(410px, calc(100vw - 36px));
    pointer-events: none;
  }

  .portrait-shell > * { pointer-events: auto; }

  .portrait-page-backdrop {
    position: fixed;
    inset: 0 0 82px;
    z-index: 1;
    background:
      radial-gradient(circle at 25% 20%, var(--portrait-accent-soft), transparent 34%),
      rgba(0, 0, 0, 0.42);
    backdrop-filter: blur(4px) saturate(0.78);
  }

  .portrait-card {
    display: grid;
    grid-template-columns: 64px minmax(0, 1fr) auto;
    width: 100%;
    gap: 12px;
    align-items: center;
    padding: 14px 16px;
    text-align: left;
    background: linear-gradient(145deg, rgba(22, 20, 23, 0.98), rgba(8, 8, 10, 0.96));
    border: 1px solid var(--portrait-border);
    border-radius: 18px;
    box-shadow: 0 18px 50px rgba(0, 0, 0, 0.42), 0 0 44px var(--portrait-accent-soft);
    backdrop-filter: blur(16px);
    cursor: pointer;
  }

  .portrait-card:hover { border-color: var(--portrait-accent); }

  .portrait-card__image,
  .disc-image,
  .asset-chip img,
  .asset-quick img,
  .queue-row img,
  .queue-placeholder {
    object-fit: cover;
    background: linear-gradient(135deg, var(--portrait-accent-soft), rgba(255,255,255,.08));
  }

  .portrait-card__image {
    width: 64px;
    height: 64px;
    border-radius: 14px;
  }

  .portrait-card__copy,
  .track-copy,
  .queue-row__copy {
    display: grid;
    min-width: 0;
    gap: 3px;
  }

  .portrait-card__eyebrow,
  .drawer-eyebrow,
  .panel-eyebrow {
    color: var(--portrait-accent);
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  strong, span, time, small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .portrait-card__title { font-size: 14px; }

  .portrait-card__artist,
  .portrait-card__status,
  .portrait-card__chevron,
  .asset-note,
  .form-message,
  .now-artist,
  .preview-state,
  .queue-row span,
  .playlist-pill span {
    color: var(--portrait-muted);
    font-size: 12px;
  }

  .portrait-card__status { font-size: 10px; }
  .portrait-card__chevron { font-weight: 900; }

  .portrait-drawer {
    position: fixed;
    z-index: 2;
    left: 50%;
    top: 18px;
    bottom: 88px;
    transform: translateX(-50%);
    width: min(84vw, 1480px);
    height: auto;
    min-height: 0;
    overflow: hidden;
    background:
      radial-gradient(circle at 18% 18%, var(--portrait-accent-soft), transparent 32%),
      radial-gradient(circle at 72% 10%, color-mix(in srgb, var(--portrait-accent2) 14%, transparent), transparent 28%),
      radial-gradient(circle at 80% 12%, rgba(255, 255, 255, 0.07), transparent 28%),
      rgba(10, 8, 12, 0.96);
    border: 1px solid var(--portrait-border);
    border-radius: 16px;
    box-shadow: 0 28px 100px rgba(0, 0, 0, 0.66), 0 0 70px var(--portrait-accent-soft);
    backdrop-filter: blur(22px);
  }

  .drawer-header,
  .brand-row,
  .drawer-header__actions,
  .panel-heading,
  .queue-tools,
  .asset-card-heading,
  .action-strip,
  .transport-row,
  .discord-preview,
  .rich-mini-preview,
  .theme-card > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .drawer-header {
    padding: 10px 22px;
    border-bottom: 1px solid var(--portrait-border);
    background: linear-gradient(90deg,
      color-mix(in srgb, var(--portrait-accent) 12%, rgba(5, 8, 16, .96)),
      rgba(5, 8, 16, .92));
  }

  .brand-row { justify-content: flex-start; }

  .brand-icon {
    display: inline-grid;
    width: 28px;
    height: 28px;
    place-items: center;
    color: #fff;
    background: linear-gradient(135deg, var(--portrait-accent), var(--portrait-accent2));
    border-radius: 50%;
    box-shadow: 0 0 18px var(--portrait-accent-soft);
    font-size: 12px;
  }

  .drawer-pill {
    display: inline-flex;
    width: max-content;
    margin-left: 8px;
    padding: 3px 8px;
    color: #fff;
    background: color-mix(in srgb, var(--portrait-accent) 45%, transparent);
    border: 1px solid var(--portrait-accent-soft);
    border-radius: 7px;
    font-size: 11px;
    font-weight: 900;
  }

  h2 { margin-top: 3px; font-size: 20px; line-height: 1.2; }
  h3 { margin-top: 3px; font-size: 16px; line-height: 1.2; }

  .studio-grid {
    display: grid;
    grid-template-columns: minmax(330px, 360px) minmax(520px, 1fr) minmax(300px, 350px);
    gap: 12px;
    height: calc(100% - 53px);
    padding: 12px;
  }

  .studio-panel {
    min-height: 0;
    display: grid;
    gap: 11px;
    padding: 12px;
    background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.035));
    border: 1px solid var(--portrait-border);
    border-radius: 20px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.08);
  }

  .studio-panel--player { grid-template-rows: auto minmax(250px, 1fr) auto auto auto; }
  .studio-panel--queue { grid-template-rows: auto auto minmax(0, 1fr) auto auto; }
  .studio-panel--rich { grid-template-rows: auto auto auto auto auto auto; align-content: start; }

  .queue-tabs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--portrait-border);
  }

  .queue-tabs button {
    padding: 9px 6px;
    color: var(--portrait-muted);
    background: transparent;
    border: 0;
    border-bottom: 2px solid transparent;
    font-size: 12px;
    font-weight: 900;
    cursor: pointer;
  }

  .queue-tabs button.is-active {
    color: #fff;
    border-color: var(--portrait-accent);
  }

  .discord-preview {
    justify-content: flex-start;
    padding: 12px;
    background: rgba(0, 0, 0, 0.38);
    border: 1px solid var(--portrait-border);
    border-radius: 16px;
  }

  .preview-dot {
    width: 42px;
    height: 42px;
    flex: 0 0 auto;
    border-radius: 12px;
    background: linear-gradient(135deg, var(--portrait-accent), rgba(255,255,255,.08));
    box-shadow: 0 0 24px var(--portrait-accent-soft);
  }

  .preview-title { display: block; max-width: 210px; font-size: 13px; }
  .preview-state { display: block; max-width: 210px; margin-top: 2px; }

  .disc-wrap {
    position: relative;
    --spectrum-canvas-inset: 9%;
    --spectrum-halo-inset: 7%;
    --spectrum-halo-near-blur: 5px;
    --spectrum-halo-far-blur: 15px;
    align-self: center;
    justify-self: center;
    width: min(300px, 92%);
    aspect-ratio: 1;
    border-radius: 999px;
    padding: 8px;
    background: radial-gradient(circle, rgba(255,255,255,.2), transparent 30%), conic-gradient(from 90deg, rgba(255,255,255,.08), var(--portrait-accent-soft), rgba(0,0,0,.42), rgba(255,255,255,.08));
    box-shadow: 0 24px 70px rgba(0,0,0,.45), 0 0 0 6px var(--portrait-accent-soft), 0 0 70px var(--portrait-accent-soft);
  }

  .disc-image {
    width: 100%;
    height: 100%;
    border-radius: 999px;
    animation: portrait-spin 18s linear infinite;
  }

  .disc-hole {
    position: absolute;
    inset: 50% auto auto 50%;
    width: 42px;
    height: 42px;
    translate: -50% -50%;
    border-radius: 50%;
    background: rgba(5,5,7,.88);
    border: 7px solid rgba(255,255,255,.12);
  }

  @keyframes portrait-spin { to { transform: rotate(360deg); } }

  .now-title { font-size: 18px; }
  .now-artist { margin-top: -2px; }

  .transport-row button,
  .icon-button,
  .ghost-button,
  .primary-button,
  .asset-quick,
  .asset-chip,
  .queue-row,
  .playlist-pill {
    border: 1px solid var(--portrait-border);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    cursor: pointer;
    font-size: 12px;
    font-weight: 850;
  }

  .transport-row button,
  .icon-button,
  .ghost-button,
  .primary-button { padding: 10px 13px; }
  .transport-row button { flex: 1; }
  .transport-row--icons {
    justify-content: center;
    gap: 14px;
  }

  .transport-row--icons button {
    flex: 0 0 auto;
    min-width: 48px;
    height: 42px;
  }

  .transport-row--icons .play-button {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: var(--portrait-accent);
    border-color: transparent;
    box-shadow: 0 0 28px var(--portrait-accent-soft);
  }

  .transport-row button:nth-child(3) {
    background: var(--portrait-accent);
    border-color: transparent;
    box-shadow: 0 0 26px var(--portrait-accent-soft);
  }
  .primary-button { width: 100%; background: var(--portrait-accent); border-color: transparent; }
  .primary-button--compact { width: auto; }
  .ghost-button { background: rgba(255,255,255,.06); color: var(--portrait-muted); }
  .link-button {
    padding: 0;
    color: var(--portrait-muted);
    background: transparent;
    border: 0;
    cursor: pointer;
    font-size: 12px;
    font-weight: 800;
  }

  button:hover { background: rgba(255, 255, 255, 0.14); }
  .primary-button:hover { filter: brightness(1.08); background: var(--portrait-accent); }

  button:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible,
  .queue-list:focus-visible {
    outline: 2px solid var(--portrait-accent);
    outline-offset: 3px;
    box-shadow: 0 0 0 4px var(--portrait-accent-soft);
  }

  .assignment-card,
  .theme-card,
  .field-stack,
  .toggle-grid {
    display: grid;
    gap: 10px;
    padding: 12px;
    background: rgba(0,0,0,.28);
    border: 1px solid var(--portrait-border);
    border-radius: 16px;
  }

  label {
    display: grid;
    gap: 6px;
    color: var(--portrait-muted);
    font-size: 12px;
    font-weight: 800;
  }

  select,
  input {
    width: 100%;
    min-width: 0;
    padding: 10px 11px;
    color: #fff;
    background: rgba(0, 0, 0, 0.34);
    border: 1px solid var(--portrait-border);
    border-radius: 12px;
    outline: 0;
  }

  input[type="checkbox"],
  input[type="radio"] { width: auto; accent-color: var(--portrait-accent); }
  input[type="color"] { height: 42px; padding: 4px; }

  select:focus,
  input:focus,
  button:focus-visible {
    border-color: var(--portrait-accent);
    outline: 2px solid var(--portrait-accent-soft);
    outline-offset: 2px;
  }

  .quick-assets {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
  }

  .asset-quick {
    display: grid;
    gap: 5px;
    min-width: 0;
    padding: 6px;
    border-radius: 14px;
    text-align: center;
  }

  .asset-quick img {
    width: 100%;
    aspect-ratio: 1;
    border-radius: 11px;
  }

  .asset-quick span { font-size: 10px; }

  .asset-quick.is-selected,
  .asset-chip.is-selected {
    border-color: var(--portrait-accent);
    background: var(--portrait-accent-soft);
    box-shadow: 0 0 0 2px var(--portrait-accent-soft);
  }

  .form-message {
    min-height: 16px;
    margin: 0;
  }
  .form-message[data-success="true"] { color: #7ee787; }

  .queue-list {
    display: grid;
    gap: 8px;
    min-height: 0;
    overflow: auto;
    padding-right: 4px;
    scrollbar-color: var(--portrait-accent) rgba(255,255,255,.08);
  }

  .queue-row {
    display: grid;
    grid-template-columns: 28px 48px minmax(0, 1fr) auto;
    gap: 10px;
    align-items: center;
    padding: 8px;
    border-radius: 14px;
    text-align: left;
  }

  .queue-row::before {
    content: attr(data-order);
    color: var(--portrait-muted);
    text-align: center;
  }

  .queue-row.is-playing::before {
    content: '▮▮';
    color: var(--portrait-accent);
    letter-spacing: -2px;
  }

  .queue-row:hover, .queue-row.is-playing, .playlist-pill.is-active { border-color: var(--portrait-accent); background: var(--portrait-accent-soft); }
  .queue-row img, .queue-placeholder { width: 48px; height: 48px; border-radius: 10px; }
  .queue-row time { color: var(--portrait-muted); font-size: 12px; }

  .queue-tools { justify-content: flex-end; flex-wrap: wrap; }
  .queue-tools .ghost-button { padding: 8px 12px; }
  .queue-tools .ghost-button.is-active {
    color: #fff;
    border-color: var(--portrait-accent);
    background: var(--portrait-accent-soft);
    box-shadow: 0 0 18px var(--portrait-accent-soft);
  }

  .playlist-strip {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(150px, 1fr);
    gap: 10px;
    overflow: auto hidden;
    padding-bottom: 4px;
    scrollbar-color: var(--portrait-accent) rgba(255,255,255,.08);
  }

  .playlist-pill {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr);
    grid-template-rows: auto auto;
    gap: 3px 9px;
    min-width: 0;
    padding: 12px;
    border-radius: 16px;
    text-align: left;
  }

  .playlist-art {
    grid-row: 1 / span 2;
    display: grid;
    width: 44px;
    height: 44px;
    place-items: center;
    color: #fff;
    background: linear-gradient(135deg, var(--portrait-accent), rgba(255,255,255,.1));
    border-radius: 12px;
    font-weight: 900;
  }

  .action-strip {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    align-items: stretch;
    justify-content: stretch;
    gap: 8px;
  }

  .action-strip button {
    min-width: 0;
    padding: 10px;
    line-height: 1.15;
    color: var(--portrait-muted);
    background: rgba(255,255,255,.06);
    border: 1px solid var(--portrait-border);
    border-radius: 10px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 850;
  }

  .toggle-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .rich-mini-preview {
    justify-content: flex-start;
    padding: 10px;
    background: rgba(255,255,255,.06);
    border: 1px solid var(--portrait-border);
    border-radius: 14px;
  }

  .preview-dot--small {
    width: 44px;
    height: 44px;
    border-radius: 10px;
  }

  .rich-mini-title,
  .rich-mini-state {
    display: block;
    max-width: 230px;
  }

  .toggle-grid label,
  .radio-line {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .toggle-grid label {
    justify-content: space-between;
  }

  .toggle-grid input[type="checkbox"] {
    appearance: none;
    position: relative;
    width: 38px;
    height: 22px;
    border-radius: 999px;
    background: rgba(255,255,255,.14);
    border: 1px solid var(--portrait-border);
    transition: background .16s ease, border-color .16s ease;
  }

  .toggle-grid input[type="checkbox"]::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #cfd3dc;
    transition: transform .16s ease, background .16s ease;
  }

  .toggle-grid input[type="checkbox"]:checked {
    background: var(--portrait-accent);
    border-color: transparent;
  }

  .toggle-grid input[type="checkbox"]:checked::after {
    transform: translateX(16px);
    background: #fff;
  }

  .asset-modal {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 22px;
    background: rgba(0,0,0,.58);
    backdrop-filter: blur(10px);
  }

  .asset-modal__panel {
    width: min(920px, 96%);
    max-height: 92%;
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr) auto;
    gap: 12px;
    padding: 16px;
    background: rgba(13, 12, 15, .98);
    border: 1px solid var(--portrait-border);
    border-radius: 22px;
    box-shadow: 0 30px 100px rgba(0,0,0,.62);
  }

  .asset-modal__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .asset-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 10px;
    overflow: auto;
    padding-right: 4px;
  }

  .asset-chip {
    display: grid;
    grid-template-rows: auto auto auto;
    gap: 7px;
    min-width: 0;
    padding: 8px;
    border-radius: 16px;
    text-align: left;
  }

  .asset-chip img { width: 100%; aspect-ratio: 1; border-radius: 13px; }
  .asset-chip small { color: var(--portrait-subtle); font-size: 10px; }

  .empty {
    grid-column: 1 / -1;
    padding: 16px;
    color: var(--portrait-subtle);
    background: rgba(255, 255, 255, 0.04);
    border-radius: 14px;
    font-size: 12px;
    text-align: center;
  }



  /* Premium Playlist DJ visual pass: closer to generated mockup. */
  .discord-preview {
    position: relative;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 16px 36px rgba(0,0,0,.24);
  }

  .preview-menu,
  .rich-mini-menu {
    margin-left: auto;
    color: var(--portrait-subtle);
    font-size: 18px;
    line-height: 1;
  }

  .disc-wrap {
    padding: 13px;
    background:
      repeating-conic-gradient(from -18deg, var(--portrait-accent) 0 2deg, transparent 2deg 7deg),
      radial-gradient(circle, rgba(255,255,255,.2), transparent 30%),
      conic-gradient(from 90deg, rgba(255,255,255,.08), var(--portrait-accent-soft), rgba(0,0,0,.42), rgba(255,255,255,.08));
  }

  .disc-orbit,
  .disc-progress {
    position: absolute;
    border-radius: 999px;
    pointer-events: none;
  }

  .disc-orbit {
    inset: -10px;
    border: 1px dashed color-mix(in srgb, var(--portrait-accent) 48%, transparent);
    opacity: .42;
    animation: portrait-spin 28s linear infinite reverse;
  }

  .disc-progress {
    inset: 15px;
    border: 4px solid transparent;
    border-top-color: var(--portrait-accent);
    border-right-color: color-mix(in srgb, var(--portrait-accent) 70%, transparent);
    filter: drop-shadow(0 0 16px var(--portrait-accent));
  }

  .transport-row--icons { gap: 12px; }

  .transport-row--icons button {
    display: inline-grid;
    grid-template-rows: auto auto;
    place-items: center;
    gap: 2px;
    min-width: 52px;
    height: 46px;
    padding: 6px 10px;
    color: rgba(255,255,255,.88);
    background: rgba(255,255,255,.07);
    border-color: rgba(255,255,255,.16);
  }

  .transport-row--icons .play-button {
    width: 62px;
    height: 62px;
  }

  .transport-icon { font-size: 17px; line-height: 1; }

  .asset-quick { position: relative; }

  .asset-quick.is-selected::after,
  .asset-chip.is-selected::after {
    content: '\\2713';
    position: absolute;
    right: 7px;
    bottom: 7px;
    display: grid;
    width: 20px;
    height: 20px;
    place-items: center;
    color: #fff;
    background: var(--portrait-accent);
    border-radius: 999px;
    box-shadow: 0 0 14px var(--portrait-accent-soft);
    font-size: 12px;
    font-weight: 900;
  }

  .asset-quick--add {
    place-content: center;
    min-height: 78px;
    color: var(--portrait-muted);
  }

  .asset-add-plus {
    display: grid;
    width: 42px;
    height: 42px;
    place-items: center;
    margin: 0 auto;
    color: var(--portrait-muted);
    background: rgba(255,255,255,.08);
    border: 1px solid var(--portrait-border);
    border-radius: 13px;
    font-size: 26px;
    font-weight: 500;
  }

  .queue-row {
    grid-template-columns: 28px 48px minmax(0, 1fr) auto 18px;
    transition: transform .14s ease, background .14s ease, border-color .14s ease;
  }

  .queue-row:hover { transform: translateX(2px); }
  .queue-menu { color: var(--portrait-subtle); font-size: 16px; }

  .button-icon,
  .action-icon {
    display: inline-grid;
    place-items: center;
    width: 18px;
    height: 18px;
    color: #fff;
  }

  .playlist-pill {
    position: relative;
    overflow: hidden;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.05);
  }

  .playlist-art--image { object-fit: cover; }

  .action-strip button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .toggle-grid {
    grid-template-columns: 1fr;
    gap: 0;
    padding: 8px;
  }

  .toggle-grid label {
    padding: 9px 6px;
    border-bottom: 1px solid rgba(255,255,255,.07);
  }

  .toggle-grid label:last-child { border-bottom: 0; }

  .toggle-copy {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    color: rgba(255,255,255,.82);
  }

  .toggle-icon {
    display: inline-grid;
    width: 22px;
    height: 22px;
    place-items: center;
    color: var(--portrait-muted);
    background: rgba(255,255,255,.07);
    border-radius: 7px;
    font-size: 12px;
    font-weight: 900;
  }

  .rich-mini-preview {
    position: relative;
    padding: 10px 12px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.06);
  }

  .rich-mini-discord {
    display: inline-flex;
    width: max-content;
    margin-top: 3px;
    color: #82e596;
    font-size: 11px;
    font-weight: 800;
  }



  /* Equality polish against generated mockup: calmer, denser, more icon-first. */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .ghost-button--icon {
    width: 38px;
    height: 38px;
    padding: 0;
    display: inline-grid;
    place-items: center;
    font-size: 16px;
  }

  .studio-panel--queue {
    grid-template-rows: auto auto minmax(0, 1fr) auto auto auto;
  }

  .disc-wrap {
    width: min(276px, 88%);
    padding: 10px;
    background:
      repeating-conic-gradient(from -18deg, color-mix(in srgb, var(--portrait-accent) 70%, transparent) 0 1deg, transparent 1deg 5.5deg),
      radial-gradient(circle, rgba(255,255,255,.16), transparent 32%),
      conic-gradient(from 90deg, transparent, var(--portrait-accent-soft), rgba(0,0,0,.34), transparent);
    box-shadow: 0 22px 64px rgba(0,0,0,.42), 0 0 0 4px color-mix(in srgb, var(--portrait-accent) 22%, transparent), 0 0 58px var(--portrait-accent-soft);
  }

  .disc-orbit { opacity: .24; }
  .disc-progress { border-width: 3px; opacity: .9; }

  .transport-row--icons button {
    min-width: 44px;
    width: 44px;
    height: 44px;
    padding: 0;
    grid-template-rows: 1fr;
    border-radius: 50%;
  }

  .transport-row--icons .play-button {
    width: 60px;
    height: 60px;
  }

  .transport-icon { font-size: 20px; }
  .play-button .transport-icon { font-size: 22px; }

  .queue-list { gap: 6px; }

  .queue-row {
    grid-template-columns: 24px 42px minmax(0, 1fr) auto 16px;
    min-height: 58px;
    padding: 7px 9px;
    border-radius: 11px;
    background: rgba(255,255,255,.052);
  }

  .queue-row img,
  .queue-placeholder {
    width: 42px;
    height: 42px;
    border-radius: 8px;
  }

  .queue-row strong { font-size: 12px; }
  .queue-row span { font-size: 11px; }

  .playlist-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    color: var(--portrait-accent);
    font-size: 12px;
    font-weight: 950;
    letter-spacing: .07em;
    text-transform: uppercase;
  }

  .playlist-heading > span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .heading-dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--portrait-accent);
    box-shadow: 0 0 12px var(--portrait-accent-soft);
  }

  .ghost-button--compact {
    width: auto;
    padding: 7px 11px;
    font-size: 11px;
    text-transform: none;
    letter-spacing: 0;
  }

  .playlist-strip {
    grid-auto-columns: minmax(134px, 1fr);
  }

  .playlist-pill {
    min-height: 78px;
    padding: 8px;
    align-content: end;
    background: linear-gradient(180deg, rgba(255,255,255,.075), rgba(255,255,255,.04));
  }

  .playlist-art {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.1), 0 10px 22px rgba(0,0,0,.24);
  }

  .playlist-pill strong { font-size: 12px; }

  .action-strip button {
    min-height: 42px;
    border-radius: 12px;
  }

  .sync-state {
    display: block;
    margin-left: 2px;
    color: #82e596;
    font-size: 10px;
    font-weight: 900;
  }

  .field-stack label { color: rgba(255,255,255,.76); }

  .rich-mini-preview {
    display: grid;
    grid-template-columns: 52px minmax(0, 1fr) auto;
    min-height: 68px;
  }

  .preview-dot,
  .preview-dot--small {
    background-size: cover;
    background-position: center;
  }

  .preview-dot--small {
    width: 52px;
    height: 52px;
    border-radius: 12px;
  }



  /* Final cleanup pass: softer disc, real playlist covers, unclipped Discord action. */
  .disc-wrap {
    width: min(260px, 84%);
    padding: 8px;
    background:
      repeating-conic-gradient(from -18deg, color-mix(in srgb, var(--portrait-accent) 48%, transparent) 0 .8deg, transparent .8deg 7deg),
      radial-gradient(circle, rgba(255,255,255,.12), transparent 34%),
      conic-gradient(from 90deg, transparent, color-mix(in srgb, var(--portrait-accent) 26%, transparent), rgba(0,0,0,.26), transparent);
    box-shadow: 0 18px 54px rgba(0,0,0,.40), 0 0 0 3px color-mix(in srgb, var(--portrait-accent) 18%, transparent), 0 0 48px color-mix(in srgb, var(--portrait-accent) 28%, transparent);
  }

  .disc-image {
    filter: saturate(1.08) brightness(1.12) contrast(1.02);
  }

  .disc-orbit { opacity: .16; }
  .disc-progress {
    inset: 12px;
    border-width: 2px;
    opacity: .7;
  }

  .disc-hole {
    width: 38px;
    height: 38px;
    border-width: 6px;
  }

  .studio-panel--player {
    grid-template-rows: auto minmax(224px, .9fr) auto auto auto;
  }

  .playlist-strip {
    grid-auto-columns: minmax(142px, 1fr);
  }

  .playlist-pill {
    grid-template-columns: 54px minmax(0, 1fr);
    min-height: 82px;
    padding: 9px;
    background:
      linear-gradient(90deg, rgba(255,255,255,.09), rgba(255,255,255,.035)),
      radial-gradient(circle at 18% 18%, var(--portrait-accent-soft), transparent 54%);
  }

  .playlist-art {
    width: 54px;
    height: 54px;
    border-radius: 14px;
  }

  .playlist-art--image {
    object-fit: cover;
  }

  .playlist-art--fallback {
    font-size: 20px;
    text-transform: uppercase;
  }

  .playlist-pill strong {
    max-width: 100%;
    font-size: 12px;
  }

  .playlist-pill span:not(.playlist-art) {
    max-width: 100%;
    font-size: 11px;
  }

  .discord-sync-button {
    display: grid !important;
    grid-template-columns: 20px minmax(0, 1fr);
    justify-items: center;
    align-items: center;
    gap: 7px;
    padding-inline: 8px !important;
  }

  .sync-copy {
    display: grid;
    min-width: 0;
    line-height: 1.05;
  }

  .sync-copy strong,
  .sync-copy small {
    max-width: 100%;
    text-align: left;
  }

  .sync-copy small {
    color: #82e596;
    font-size: 10px;
    font-weight: 900;
  }

  .sync-state { display: none; }

  .action-strip {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .action-strip button {
    min-height: 40px;
    padding: 8px 9px;
  }



  .asset-counter {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 22px;
    color: var(--portrait-muted);
    font-size: 12px;
    font-weight: 800;
  }

  .asset-chip.is-recent::before {
    content: 'Reciente';
    position: absolute;
    top: 8px;
    left: 8px;
    z-index: 1;
    padding: 3px 7px;
    color: #fff;
    background: color-mix(in srgb, var(--portrait-accent) 86%, #000 14%);
    border-radius: 999px;
    box-shadow: 0 8px 20px rgba(0,0,0,.28);
    font-size: 10px;
    font-weight: 900;
  }

  .asset-chip {
    position: relative;
  }



  /* Asset modal layout fix: keep header/search/counter fixed and scroll only the grid at 100% zoom. */
  .asset-modal {
    place-items: center;
    padding: clamp(12px, 2vh, 22px);
    overflow: hidden;
  }

  .asset-modal__panel {
    width: min(980px, calc(100vw - 96px));
    height: min(760px, calc(100vh - 150px));
    max-height: none;
    min-height: 0;
    grid-template-rows: auto auto auto minmax(0, 1fr) auto;
    gap: 10px;
    overflow: hidden;
  }

  .asset-search {
    min-height: 38px;
  }

  .asset-counter {
    min-height: 20px;
    line-height: 1.2;
  }

  .asset-grid {
    min-height: 0;
    align-content: start;
    grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
    gap: 9px;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 2px 8px 8px 0;
    overscroll-behavior: contain;
  }

  .asset-chip {
    grid-template-rows: minmax(0, auto) auto auto;
    padding: 7px;
    border-radius: 14px;
  }

  .asset-chip img {
    width: 100%;
    aspect-ratio: 1;
    max-height: 132px;
    border-radius: 11px;
  }

  .asset-note {
    min-height: 16px;
    line-height: 1.25;
  }

  @media (max-height: 820px) {
    .asset-modal__panel {
      height: calc(100vh - 124px);
    }
    .asset-grid {
      grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
    }
    .asset-chip img {
      max-height: 118px;
    }
  }



  /* Vinyl pitch + chapters rail. */
  .portrait-drawer {
    width: min(94vw, 1740px);
  }

  .studio-grid {
    grid-template-columns: minmax(310px, 340px) minmax(500px, 1fr) minmax(280px, 330px) minmax(260px, 310px);
  }

  .studio-panel--player {
    grid-template-rows: auto minmax(190px, .8fr) auto auto auto auto;
  }

  .pitch-card,
  .chapter-loop-card,
  .chapter-editor,
  .lyrics-manual-card,
  .reverb-controls {
    display: grid;
    gap: 8px;
    padding: 11px;
    background: rgba(0,0,0,.28);
    border: 1px solid var(--portrait-border);
    border-radius: 16px;
  }

  .pitch-card__header,
  .pitch-card__footer,
  .chapter-loop-card__header,
  .chapter-editor__actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .pitch-value {
    color: var(--portrait-accent);
    font-size: 13px;
  }

  .pitch-slider {
    padding: 0;
    accent-color: var(--portrait-accent);
  }

  .pitch-card__footer span {
    color: var(--portrait-subtle);
    font-size: 11px;
  }

  .studio-panel--chapters {
    grid-template-rows: auto auto auto auto minmax(0, 1fr) auto;
  }

  .portrait-shell:not([data-studio-view="chapters"]) .chapter-inspector {
    display: none;
  }

  .studio-panel--lyrics,
  .studio-panel--reverb,
  .studio-panel--ambient {
    display: none;
  }

  .portrait-shell[data-studio-view="chapters"] .studio-panel--queue,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--rich,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--ambient,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--queue,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--rich,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--chapters,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--ambient,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--queue,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--rich,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--chapters,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--ambient,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--queue,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--rich,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--chapters,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--lyrics,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--reverb {
    display: none;
  }

  .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--ambient {
    display: grid;
    grid-column: 2 / -1;
    min-width: min(900px, calc(100vw - 430px));
  }

  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters {
    grid-column: 2 / -1;
    grid-template-columns: minmax(0, 1fr) minmax(270px, 350px);
    grid-template-rows: auto auto auto auto auto minmax(0, 1fr);
    column-gap: 14px;
    row-gap: 12px;
    min-width: min(1040px, calc(100vw - 430px));
  }

  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .panel-heading,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-status,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-timeline {
    grid-column: 1 / -1;
  }

  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-inspector,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-loop-card,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-editor {
    grid-column: 2;
    align-self: start;
  }

  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-inspector {
    grid-row: 4;
  }

  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-loop-card {
    grid-row: 5;
  }

  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-editor {
    grid-row: 6;
  }

  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-list {
    grid-column: 1;
    grid-row: 4 / -1;
  }

  .chapter-heading-actions {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: flex-end;
  }

  .chapter-status {
    color: var(--portrait-muted);
    font-size: 12px;
    line-height: 1.35;
  }

  .chapter-timeline {
    min-height: 34px;
    padding: 10px 8px;
    background: rgba(0,0,0,.22);
    border: 1px solid var(--portrait-border);
    border-radius: 14px;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline {
    min-height: 74px;
    padding: 18px 16px;
  }

  .chapter-timeline__track {
    position: relative;
    height: 12px;
    overflow: hidden;
    background: linear-gradient(90deg, rgba(255,255,255,.14), rgba(255,255,255,.06));
    border-radius: 999px;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline__track {
    height: 30px;
    border-radius: 18px;
  }

  .chapter-timeline__loop {
    position: absolute;
    inset-block: 0;
    background: linear-gradient(90deg, var(--portrait-accent), rgba(255,255,255,.42));
    opacity: .72;
  }

  .chapter-timeline__mark {
    position: absolute;
    top: 50%;
    width: 4px;
    height: 18px;
    padding: 0;
    background: rgba(255,255,255,.72);
    border: 0;
    border-radius: 999px;
    transform: translate(-50%, -50%);
    cursor: pointer;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline__mark {
    width: 5px;
    height: 34px;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline__mark.is-active {
    width: 12px;
  }

  .chapter-timeline__mark.is-active {
    width: 8px;
    background: var(--portrait-accent);
    box-shadow: 0 0 14px var(--portrait-accent);
  }

  .chapter-timeline__empty {
    color: var(--portrait-subtle);
    font-size: 11px;
    font-weight: 800;
  }

  .chapter-inspector,
  .chapter-inspector__empty {
    display: grid;
    gap: 10px;
    padding: 13px;
    background: linear-gradient(145deg, rgba(255,255,255,.075), rgba(0,0,0,.26));
    border: 1px solid var(--portrait-border);
    border-radius: 18px;
  }

  .chapter-inspector__header {
    display: grid;
    gap: 4px;
  }

  .chapter-inspector__header strong,
  .chapter-inspector__empty strong {
    color: var(--portrait-text);
    font-size: 14px;
    line-height: 1.25;
  }

  .chapter-inspector__header small,
  .chapter-inspector__empty p {
    margin: 0;
    color: var(--portrait-muted);
    font-size: 11px;
    line-height: 1.35;
  }

  .chapter-inspector__meta {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .chapter-inspector__meta span {
    display: grid;
    gap: 3px;
    padding: 8px;
    color: var(--portrait-accent);
    background: rgba(0,0,0,.24);
    border: 1px solid var(--portrait-border);
    border-radius: 12px;
    font-size: 12px;
    font-weight: 900;
  }

  .chapter-inspector__meta b {
    color: var(--portrait-subtle);
    font-size: 9px;
    text-transform: uppercase;
    letter-spacing: .08em;
  }

  .chapter-inspector__actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px;
  }

  .chapter-inspector__actions .primary-button,
  .chapter-inspector__actions .ghost-button {
    width: auto;
    padding: 8px 9px;
    font-size: 10px;
  }

  .ghost-button--danger {
    border-color: rgba(255,82,112,.42);
    color: #ff8aa2;
  }

  .chapter-loop-card__header strong {
    color: var(--portrait-accent);
    font-size: 11px;
    text-align: right;
  }

  .chapter-loop-actions,
  .chapter-loop-custom {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 7px;
  }

  .chapter-loop-actions .ghost-button,
  .chapter-loop-custom .primary-button {
    width: auto;
    padding: 8px 9px;
    font-size: 10px;
  }

  .chapter-loop-custom input {
    min-width: 0;
    width: 100%;
    padding: 8px 9px;
    color: var(--portrait-text);
    background: rgba(0,0,0,.4);
    border: 1px solid var(--portrait-border);
    border-radius: 12px;
    outline: none;
  }

  .chapter-loop-picks {
    margin: 0;
    color: var(--portrait-muted);
    font-size: 11px;
    line-height: 1.3;
  }

  .chapter-loop-picks.is-picking {
    color: var(--portrait-text);
    font-weight: 850;
  }

  .chapter-list {
    display: grid;
    align-content: start;
    gap: 8px;
    min-height: 0;
    overflow: auto;
    padding-right: 4px;
    scrollbar-color: var(--portrait-accent) rgba(255,255,255,.08);
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-list {
    grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
    gap: 10px;
    padding-right: 8px;
  }

  .chapter-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
    align-items: center;
    padding: 8px;
    background: rgba(255,255,255,.055);
    border: 1px solid var(--portrait-border);
    border-radius: 13px;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-row {
    padding: 11px;
  }

  .chapter-row.is-active {
    border-color: var(--portrait-accent);
    background: var(--portrait-accent-soft);
  }

  .chapter-row.is-selected {
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.12), 0 0 0 1px var(--portrait-accent);
  }

  .chapter-row.is-loop-range {
    border-color: color-mix(in srgb, var(--portrait-accent) 58%, rgba(255,255,255,.18));
    background:
      linear-gradient(90deg, color-mix(in srgb, var(--portrait-accent) 24%, transparent), rgba(255,255,255,.055));
  }

  .chapter-row.is-loop-start,
  .chapter-row.is-loop-end {
    box-shadow:
      inset 3px 0 0 var(--portrait-accent),
      inset 0 0 0 1px color-mix(in srgb, var(--portrait-accent) 72%, rgba(255,255,255,.16)),
      0 0 18px color-mix(in srgb, var(--portrait-accent) 18%, transparent);
  }

  .chapter-row.is-range-picking {
    cursor: crosshair;
  }

  .chapter-row.is-range-picking .chapter-row__main:hover {
    color: var(--portrait-text);
  }

  .chapter-row__main {
    display: grid;
    grid-template-columns: 46px minmax(0, 1fr);
    gap: 8px;
    align-items: center;
    min-width: 0;
    padding: 0;
    color: inherit;
    background: transparent;
    border: 0;
    text-align: left;
    cursor: pointer;
  }

  .chapter-row time {
    color: var(--portrait-accent);
    font-size: 11px;
    font-weight: 900;
  }

  .chapter-row strong,
  .chapter-row small {
    display: block;
    max-width: 100%;
  }

  .chapter-row small {
    color: var(--portrait-subtle);
    font-size: 10px;
    text-transform: uppercase;
  }

  .chapter-row__actions {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-row__actions {
    max-width: none;
  }

  .chapter-menu-button,
  .chapter-menu button {
    padding: 5px 7px;
    color: var(--portrait-muted);
    background: rgba(255,255,255,.06);
    border: 1px solid var(--portrait-border);
    border-radius: 999px;
    cursor: pointer;
    font-size: 10px;
    font-weight: 850;
  }

  .chapter-menu-button {
    min-width: 28px;
    height: 28px;
    color: var(--portrait-text);
    font-size: 15px;
    line-height: 1;
  }

  .chapter-menu {
    position: absolute;
    z-index: 3;
    top: 32px;
    right: 0;
    display: grid;
    min-width: 132px;
    gap: 5px;
    padding: 7px;
    background: rgba(10,10,14,.96);
    border: 1px solid var(--portrait-border);
    border-radius: 14px;
    box-shadow: 0 18px 32px rgba(0,0,0,.45);
  }

  .chapter-menu button {
    width: 100%;
    text-align: left;
  }

  .chapter-menu button:hover,
  .chapter-menu-button:hover {
    color: var(--portrait-text);
    border-color: var(--portrait-accent);
    background: var(--portrait-accent-soft);
  }

  .chapter-editor__actions .primary-button,
  .chapter-editor__actions .ghost-button {
    width: auto;
    flex: 1;
    padding: 9px 10px;
  }

  .player-reverb-toggle.is-active,
  .reverb-toggle.is-active {
    color: #071014;
    border-color: transparent;
    background: var(--portrait-accent);
    box-shadow: 0 0 22px var(--portrait-accent-soft);
  }

  .lyrics-source-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .lyrics-source-row span {
    padding: 7px 10px;
    color: var(--portrait-text);
    background: rgba(255,255,255,.07);
    border: 1px solid var(--portrait-border);
    border-radius: 999px;
    font-size: 11px;
    font-weight: 850;
  }

  .lyrics-results {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 10px;
  }

  .lyrics-result {
    display: grid;
    gap: 10px;
    padding: 12px;
    background: rgba(255,255,255,.055);
    border: 1px solid var(--portrait-border);
    border-radius: 16px;
  }

  .lyrics-result strong,
  .lyrics-result small {
    display: block;
  }

  .lyrics-result p {
    margin: 8px 0 0;
    color: var(--portrait-muted);
    font-size: 12px;
    line-height: 1.45;
  }

  .lyrics-result.is-experimental {
    opacity: .72;
  }

  .lyrics-viewer {
    display: grid;
    align-content: start;
    gap: 12px;
    min-height: 320px;
    max-height: min(58vh, 620px);
    overflow: auto;
    padding: clamp(18px, 2.8vw, 42px);
    background:
      linear-gradient(180deg, rgba(0,0,0,.10), rgba(0,0,0,.36)),
      color-mix(in srgb, var(--portrait-accent) 20%, rgba(0,0,0,.42));
    border: 1px solid var(--portrait-border);
    border-radius: 22px;
    scroll-behavior: smooth;
    scrollbar-width: thin;
    scrollbar-color: var(--portrait-accent) rgba(255,255,255,.08);
  }

  .lyrics-line {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    align-items: center;
    width: 100%;
    min-height: 58px;
    padding: 8px 4px;
    color: color-mix(in srgb, var(--portrait-accent) 72%, var(--portrait-text));
    background: transparent;
    border: 0;
    border-radius: 12px;
    text-align: left;
    opacity: .74;
    cursor: pointer;
    transform-origin: left center;
    transition:
      color .22s ease,
      opacity .22s ease,
      transform .22s ease,
      text-shadow .22s ease;
  }

  .lyrics-line time {
    color: color-mix(in srgb, var(--portrait-accent) 62%, white);
    font-size: 10px;
    font-weight: 900;
    letter-spacing: .08em;
    opacity: .55;
  }

  .lyrics-line span {
    font-size: clamp(22px, 2.55vw, 44px);
    line-height: 1.16;
    font-weight: 950;
    letter-spacing: -.055em;
  }

  .lyrics-line:hover {
    opacity: .92;
    color: var(--portrait-text);
    transform: translateX(4px);
  }

  .lyrics-line.is-active {
    color: var(--portrait-text);
    background: transparent;
    box-shadow: none;
    opacity: 1;
    transform: scale(1.012);
    text-shadow: 0 0 24px color-mix(in srgb, var(--portrait-accent) 54%, transparent);
  }

  .lyrics-line.is-active time {
    opacity: .95;
  }

  .lyrics-line.is-active span {
    color: #fff;
  }

  .lyrics-line--plain {
    display: block;
    margin: 0;
    min-height: auto;
    color: color-mix(in srgb, var(--portrait-accent) 72%, var(--portrait-text));
    font-size: clamp(20px, 2vw, 34px);
    line-height: 1.34;
    font-weight: 850;
  }

  .lyrics-manual-card textarea {
    min-height: 110px;
    resize: vertical;
    color: var(--portrait-text);
    background: rgba(0,0,0,.4);
    border: 1px solid var(--portrait-border);
    border-radius: 14px;
    padding: 10px;
  }

    .reverb-controls {
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    }

    .reverb-presets {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 10px;
    }

    .reverb-presets button {
      display: grid;
      gap: 5px;
      min-height: 84px;
      padding: 12px;
      text-align: left;
      border-radius: 16px;
      border: 1px solid var(--portrait-border);
      background:
        radial-gradient(circle at 12% 10%, var(--portrait-accent-soft), transparent 34%),
        rgba(255,255,255,.055);
      color: var(--portrait-text);
      cursor: pointer;
    }

    .reverb-presets button:hover,
    .reverb-presets button.is-active {
      border-color: var(--portrait-accent);
      box-shadow: 0 0 22px var(--portrait-accent-soft);
      transform: translateY(-1px);
    }

    .reverb-presets strong {
      color: var(--portrait-accent);
      font-size: 12px;
      letter-spacing: .04em;
      text-transform: uppercase;
    }

    .reverb-presets span {
      color: var(--portrait-muted);
      font-size: 11px;
      line-height: 1.35;
    }
  
    .reverb-controls label {
      display: grid;
    gap: 8px;
    color: var(--portrait-muted);
    font-size: 12px;
    font-weight: 800;
  }

  .reverb-controls strong {
    color: var(--portrait-accent);
  }

  .reverb-controls input {
    accent-color: var(--portrait-accent);
  }

  .action-strip--reverb {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  /* Player-first studio shell: casillas + focused sections. */
  .studio-casillas {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 8px;
    padding: 10px 22px 0;
  }

  .studio-casillas button {
    min-height: 38px;
    padding: 8px 10px;
    color: var(--portrait-muted);
    background: rgba(255,255,255,.055);
    border: 1px solid var(--portrait-border);
    border-radius: 999px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.06);
    cursor: pointer;
    font-size: 11px;
    font-weight: 950;
    letter-spacing: .08em;
  }

  .studio-casillas button.is-active {
    color: #fff;
    background: linear-gradient(135deg, var(--portrait-accent), color-mix(in srgb, var(--portrait-accent) 58%, #ffffff));
    border-color: transparent;
    box-shadow: 0 0 26px var(--portrait-accent-soft);
  }

  .studio-grid {
    height: calc(100% - 102px);
  }

  .player-timeline {
    display: grid;
    grid-template-columns: auto minmax(180px, 1fr) auto;
    align-items: center;
    width: 100%;
    gap: 12px;
    color: var(--portrait-muted);
    font-size: 12px;
    font-weight: 850;
  }

  .player-timeline__bar {
    position: relative;
    height: 7px;
    overflow: hidden;
    background: rgba(255,255,255,.13);
    border-radius: 999px;
    box-shadow: inset 0 1px 2px rgba(0,0,0,.45);
  }

  .player-timeline__fill {
    position: absolute;
    inset: 0 auto 0 0;
    width: 0%;
    background: linear-gradient(90deg, var(--portrait-accent), color-mix(in srgb, var(--portrait-accent) 55%, #ffffff));
    border-radius: inherit;
    box-shadow: 0 0 20px var(--portrait-accent-soft);
  }

  .portrait-shell[data-studio-view="player"] .studio-grid {
    grid-template-columns: minmax(360px, 780px);
    justify-content: center;
    overflow: hidden;
  }

  .portrait-shell[data-studio-view="player"] .studio-panel:not(.studio-panel--player),
  .portrait-shell[data-studio-view="player"] .discord-preview,
  .portrait-shell[data-studio-view="player"] .pitch-card,
  .portrait-shell[data-studio-view="player"] .assignment-card {
    display: none !important;
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player {
    grid-template-rows: minmax(330px, 1fr) auto auto;
    justify-items: center;
    align-content: center;
    gap: 20px;
    max-width: 780px;
    padding: 28px 44px;
    background:
      radial-gradient(circle at 50% 32%, var(--portrait-accent-soft), transparent 44%),
      linear-gradient(180deg, rgba(255,255,255,.08), rgba(255,255,255,.025));
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap {
    width: min(440px, 54vh, 82vw);
  }

  .portrait-shell[data-studio-view="player"] .track-copy {
    display: grid;
    justify-items: center;
    max-width: 620px;
    text-align: center;
  }

  .portrait-shell[data-studio-view="player"] .now-title {
    max-width: 100%;
    font-size: clamp(22px, 2.4vw, 34px);
    line-height: 1.08;
  }

  .portrait-shell[data-studio-view="player"] .now-artist {
    font-size: 15px;
  }

  .portrait-shell[data-studio-view="player"] .player-timeline {
    max-width: 680px;
  }

  .portrait-shell[data-studio-view="player"] .transport-row--icons button {
    width: 54px;
    height: 54px;
  }

  .portrait-shell[data-studio-view="player"] .transport-row--icons .play-button {
    width: 70px;
    height: 70px;
  }

  .portrait-shell[data-studio-view="queue"] .studio-grid,
  .portrait-shell[data-studio-view="rich"] .studio-grid,
  .portrait-shell[data-studio-view="chapters"] .studio-grid,
  .portrait-shell[data-studio-view="lyrics"] .studio-grid,
  .portrait-shell[data-studio-view="reverb"] .studio-grid,
  .portrait-shell[data-studio-view="ambient"] .studio-grid {
    grid-template-columns: minmax(320px, 380px) minmax(0, 1fr);
  }

  .portrait-shell[data-studio-view="portraits"] .studio-grid {
    grid-template-columns: minmax(360px, 680px);
    justify-content: center;
  }

  .portrait-shell[data-studio-view="queue"] .studio-panel--rich,
  .portrait-shell[data-studio-view="queue"] .studio-panel--chapters,
  .portrait-shell[data-studio-view="queue"] .studio-panel--lyrics,
  .portrait-shell[data-studio-view="queue"] .studio-panel--reverb,
  .portrait-shell[data-studio-view="queue"] .studio-panel--ambient,
  .portrait-shell[data-studio-view="portraits"] .studio-panel--queue,
  .portrait-shell[data-studio-view="portraits"] .studio-panel--rich,
  .portrait-shell[data-studio-view="portraits"] .studio-panel--chapters,
  .portrait-shell[data-studio-view="portraits"] .studio-panel--lyrics,
  .portrait-shell[data-studio-view="portraits"] .studio-panel--reverb,
  .portrait-shell[data-studio-view="portraits"] .studio-panel--ambient,
  .portrait-shell[data-studio-view="rich"] .studio-panel--queue,
  .portrait-shell[data-studio-view="rich"] .studio-panel--chapters,
  .portrait-shell[data-studio-view="rich"] .studio-panel--lyrics,
  .portrait-shell[data-studio-view="rich"] .studio-panel--reverb,
  .portrait-shell[data-studio-view="rich"] .studio-panel--ambient,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--queue,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--rich,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--lyrics,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--reverb,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--ambient,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--queue,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--rich,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--chapters,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--reverb,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--ambient,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--queue,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--rich,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--chapters,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--lyrics,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--ambient,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--queue,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--rich,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--chapters,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--lyrics,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--reverb {
    display: none !important;
  }

  .portrait-shell[data-studio-view="queue"] .studio-panel--queue,
  .portrait-shell[data-studio-view="rich"] .studio-panel--rich,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--ambient {
    display: grid !important;
    grid-column: 2;
    min-width: 0;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
    max-width: 680px;
  }

  /* Bloque 2: Portadas y Rich como vistas propias, no como formulario mezclado. */
  .portrait-shell:not([data-studio-view="player"]) .studio-panel--player {
    grid-template-rows: auto minmax(190px, .75fr) auto auto;
    align-content: start;
  }

  .portrait-shell:not([data-studio-view="player"]) .disc-wrap {
    width: min(250px, 78%);
  }

  .portrait-shell:not([data-studio-view="player"]) .now-title {
    display: block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .portrait-shell[data-studio-view="queue"] .assignment-card,
  .portrait-shell[data-studio-view="rich"] .assignment-card,
  .portrait-shell[data-studio-view="chapters"] .assignment-card,
  .portrait-shell[data-studio-view="lyrics"] .assignment-card,
  .portrait-shell[data-studio-view="reverb"] .assignment-card,
  .portrait-shell[data-studio-view="ambient"] .assignment-card,
  .portrait-shell[data-studio-view="queue"] .pitch-card,
  .portrait-shell[data-studio-view="rich"] .pitch-card,
  .portrait-shell[data-studio-view="chapters"] .pitch-card,
  .portrait-shell[data-studio-view="lyrics"] .pitch-card,
  .portrait-shell[data-studio-view="ambient"] .pitch-card {
    display: none !important;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
    grid-template-columns: minmax(260px, 310px) minmax(280px, 1fr);
    grid-template-areas:
      "preview preview"
      "disc assign"
      "meta assign"
      "timeline assign"
      "controls assign";
    align-items: center;
    gap: 16px;
    max-width: 760px;
    padding: 18px;
  }

  .portrait-shell[data-studio-view="portraits"] .discord-preview { grid-area: preview; }
  .portrait-shell[data-studio-view="portraits"] .disc-wrap { grid-area: disc; width: min(300px, 100%); }
  .portrait-shell[data-studio-view="portraits"] .track-copy { grid-area: meta; }
  .portrait-shell[data-studio-view="portraits"] .player-timeline { grid-area: timeline; }
  .portrait-shell[data-studio-view="portraits"] .transport-row { grid-area: controls; }
  .portrait-shell[data-studio-view="portraits"] .assignment-card {
    grid-area: assign;
    align-self: stretch;
    align-content: start;
    padding: 16px;
    background:
      radial-gradient(circle at 18% 0%, var(--portrait-accent-soft), transparent 42%),
      rgba(0,0,0,.32);
    border-color: color-mix(in srgb, var(--portrait-accent) 38%, rgba(255,255,255,.16));
  }

  .portrait-shell[data-studio-view="portraits"] .pitch-card {
    display: none !important;
  }

  .portrait-shell[data-studio-view="portraits"] .quick-assets {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .portrait-shell[data-studio-view="portraits"] .asset-quick {
    padding: 8px;
  }

  .portrait-shell[data-studio-view="portraits"] .asset-quick img {
    border-radius: 14px;
  }

  .portrait-shell[data-studio-view="rich"] .studio-panel--rich {
    grid-template-columns: minmax(280px, .9fr) minmax(260px, .8fr);
    grid-template-rows: auto auto auto auto;
    align-content: start;
    gap: 14px;
  }

  .portrait-shell[data-studio-view="rich"] .studio-panel--rich > .panel-heading,
  .portrait-shell[data-studio-view="rich"] .studio-panel--rich > .rich-mini-preview,
  .portrait-shell[data-studio-view="rich"] .studio-panel--rich > .primary-button,
  .portrait-shell[data-studio-view="rich"] .studio-panel--rich > .ghost-button {
    grid-column: 1 / -1;
  }

  .portrait-shell[data-studio-view="rich"] .field-stack,
  .portrait-shell[data-studio-view="rich"] .toggle-grid,
  .portrait-shell[data-studio-view="rich"] .theme-card {
    padding: 16px;
    background:
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(0,0,0,.22));
  }

  .portrait-shell[data-studio-view="rich"] .toggle-grid {
    grid-template-columns: 1fr;
    gap: 0;
    overflow: hidden;
    padding-block: 8px;
  }

  .portrait-shell[data-studio-view="rich"] .toggle-grid label {
    display: flex;
    min-height: 46px;
    align-items: center;
    justify-content: space-between;
    padding: 0 8px;
    border-bottom: 1px solid rgba(255,255,255,.08);
  }

  .portrait-shell[data-studio-view="rich"] .toggle-grid label:last-child {
    border-bottom: 0;
  }

  .portrait-shell[data-studio-view="rich"] .rich-mini-preview {
    min-height: 82px;
    padding: 14px;
    border-color: color-mix(in srgb, var(--portrait-accent) 34%, rgba(255,255,255,.16));
  }

  .portrait-shell[data-studio-view="rich"] .rich-mini-title {
    font-size: 13px;
  }

  /* Bloque 3: Chapters/Lyrics como estudios dedicados. */
  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters {
    grid-template-columns: minmax(420px, 1fr) minmax(300px, 380px);
    grid-template-rows: auto auto auto auto auto minmax(0, 1fr);
    gap: 14px;
    background:
      radial-gradient(circle at 20% 0%, var(--portrait-accent-soft), transparent 36%),
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(255,255,255,.028));
  }

  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .panel-heading {
    grid-column: 1 / -1;
  }

  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-status,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-timeline {
    grid-column: 1 / -1;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-status {
    display: inline-flex;
    width: max-content;
    max-width: 100%;
    padding: 8px 11px;
    background: rgba(0,0,0,.24);
    border: 1px solid var(--portrait-border);
    border-radius: 999px;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline {
    min-height: 92px;
    padding: 22px 20px;
    background:
      linear-gradient(180deg, rgba(255,255,255,.08), rgba(0,0,0,.26)),
      repeating-linear-gradient(90deg, rgba(255,255,255,.045) 0 1px, transparent 1px 28px);
    border-color: color-mix(in srgb, var(--portrait-accent) 34%, rgba(255,255,255,.16));
    box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 0 28px color-mix(in srgb, var(--portrait-accent) 16%, transparent);
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline__track {
    height: 34px;
    background: linear-gradient(90deg, rgba(255,255,255,.18), rgba(255,255,255,.07));
    box-shadow: inset 0 1px 2px rgba(0,0,0,.44);
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline__mark {
    width: 5px;
    height: 38px;
    background: rgba(255,255,255,.66);
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline__mark.is-active {
    width: 14px;
    background: var(--portrait-accent);
    box-shadow: 0 0 18px var(--portrait-accent);
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-list {
    grid-column: 1;
    grid-row: 4 / -1;
    grid-template-columns: 1fr;
    gap: 10px;
    padding-right: 8px;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-inspector,
  .portrait-shell[data-studio-view="chapters"] .chapter-loop-card,
  .portrait-shell[data-studio-view="chapters"] .chapter-editor {
    grid-column: 2;
    align-self: start;
    background:
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(0,0,0,.24));
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-inspector { grid-row: 4; }
  .portrait-shell[data-studio-view="chapters"] .chapter-loop-card { grid-row: 5; }
  .portrait-shell[data-studio-view="chapters"] .chapter-editor { grid-row: 6; }

  .portrait-shell[data-studio-view="chapters"] .chapter-row {
    min-height: 62px;
    padding: 12px;
    border-radius: 16px;
    background: linear-gradient(90deg, rgba(255,255,255,.07), rgba(255,255,255,.035));
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-row.is-active {
    background:
      linear-gradient(90deg, color-mix(in srgb, var(--portrait-accent) 34%, transparent), rgba(255,255,255,.05));
    box-shadow: 0 0 24px color-mix(in srgb, var(--portrait-accent) 18%, transparent);
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-row__main {
    grid-template-columns: 58px minmax(0, 1fr);
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-row time {
    display: inline-grid;
    min-height: 34px;
    place-items: center;
    color: #fff;
    background: var(--portrait-accent-soft);
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 45%, rgba(255,255,255,.16));
    border-radius: 999px;
  }

  .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics {
    grid-template-columns: minmax(0, 1fr) minmax(280px, 360px);
    grid-template-rows: auto auto minmax(0, 1fr);
    gap: 14px;
    background:
      radial-gradient(circle at 16% 8%, var(--portrait-accent-soft), transparent 38%),
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(255,255,255,.025));
  }

  .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics > .panel-heading {
    grid-column: 1 / -1;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-status,
  .portrait-shell[data-studio-view="lyrics"] .lyrics-source-row,
  .portrait-shell[data-studio-view="lyrics"] .lyrics-results,
  .portrait-shell[data-studio-view="lyrics"] .lyrics-manual-card {
    grid-column: 2;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-status {
    align-self: start;
    padding: 10px 12px;
    background: rgba(0,0,0,.24);
    border: 1px solid var(--portrait-border);
    border-radius: 14px;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer {
    grid-column: 1;
    grid-row: 2 / 5;
    min-height: min(62vh, 660px);
    max-height: none;
    padding: clamp(28px, 4vw, 58px);
    background:
      linear-gradient(180deg, rgba(0,0,0,.08), rgba(0,0,0,.34)),
      color-mix(in srgb, var(--portrait-accent) 25%, rgba(1,10,12,.72));
    border-color: color-mix(in srgb, var(--portrait-accent) 32%, rgba(255,255,255,.16));
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-results {
    grid-template-columns: 1fr;
    max-height: 220px;
    overflow: auto;
    padding-right: 4px;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-source-row span {
    flex: 1 1 auto;
    text-align: center;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-manual-card {
    align-self: end;
    background: rgba(0,0,0,.28);
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-line {
    min-height: 68px;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-line span {
    font-size: clamp(28px, 3.3vw, 54px);
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-line.is-active {
    transform: scale(1.018) translateX(6px);
  }

  /* Bloque 4: Audio studio para Vinyl Pitch + Reverb. */
  .portrait-shell[data-studio-view="reverb"] .studio-panel--player {
    grid-template-rows: auto minmax(180px, .7fr) auto auto auto;
    background:
      radial-gradient(circle at 50% 28%, color-mix(in srgb, var(--portrait-accent) 28%, transparent), transparent 44%),
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(255,255,255,.028));
  }

  .portrait-shell[data-studio-view="reverb"] .pitch-card {
    display: grid !important;
    gap: 12px;
    padding: 16px;
    background:
      linear-gradient(135deg, color-mix(in srgb, var(--portrait-accent) 18%, transparent), rgba(0,0,0,.32)),
      rgba(0,0,0,.28);
    border-color: color-mix(in srgb, var(--portrait-accent) 38%, rgba(255,255,255,.16));
    box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 0 24px color-mix(in srgb, var(--portrait-accent) 14%, transparent);
  }

  .portrait-shell[data-studio-view="reverb"] .pitch-card__header {
    align-items: baseline;
  }

  .portrait-shell[data-studio-view="reverb"] .pitch-value {
    font-size: 22px;
    line-height: 1;
    text-shadow: 0 0 18px var(--portrait-accent-soft);
  }

  .portrait-shell[data-studio-view="reverb"] .pitch-slider,
  .portrait-shell[data-studio-view="reverb"] .reverb-controls input[type="range"] {
    height: 8px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--portrait-accent), rgba(255,255,255,.18));
    accent-color: var(--portrait-accent);
    cursor: pointer;
  }

  .portrait-shell[data-studio-view="reverb"] .player-reverb-toggle {
    justify-self: stretch;
    width: 100%;
    min-height: 40px;
    border-radius: 13px;
  }

  .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb {
    grid-template-columns: minmax(280px, .8fr) minmax(360px, 1.2fr);
    grid-template-rows: auto auto minmax(0, 1fr) auto;
    gap: 14px;
    background:
      radial-gradient(circle at 84% 4%, var(--portrait-accent-soft), transparent 36%),
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(255,255,255,.026));
  }

  .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb > .panel-heading,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb > .reverb-status,
  .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb > .action-strip--reverb {
    grid-column: 1 / -1;
  }

  .portrait-shell[data-studio-view="reverb"] .reverb-status {
    width: max-content;
    max-width: 100%;
    padding: 8px 11px;
    color: var(--portrait-muted);
    background: rgba(0,0,0,.24);
    border: 1px solid var(--portrait-border);
    border-radius: 999px;
  }

  .portrait-shell[data-studio-view="reverb"] .reverb-presets {
    grid-column: 1;
    grid-template-columns: 1fr;
    align-content: start;
    max-height: 100%;
    overflow: auto;
    padding-right: 4px;
  }

  .portrait-shell[data-studio-view="reverb"] .reverb-presets button {
    min-height: 86px;
    border-radius: 18px;
    background:
      radial-gradient(circle at 10% 12%, var(--portrait-accent-soft), transparent 36%),
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(255,255,255,.035));
  }

  .portrait-shell[data-studio-view="reverb"] .reverb-presets button.is-active::after {
    content: "ACTIVO";
    justify-self: start;
    width: max-content;
    padding: 3px 7px;
    color: #071014;
    background: var(--portrait-accent);
    border-radius: 999px;
    font-size: 9px;
    font-weight: 950;
    letter-spacing: .08em;
  }

  .portrait-shell[data-studio-view="reverb"] .reverb-controls {
    grid-column: 2;
    grid-template-columns: 1fr;
    align-content: start;
    gap: 14px;
    padding: 18px;
    background:
      linear-gradient(180deg, rgba(255,255,255,.08), rgba(0,0,0,.26));
    border-color: color-mix(in srgb, var(--portrait-accent) 34%, rgba(255,255,255,.16));
  }

  .portrait-shell[data-studio-view="reverb"] .reverb-controls label {
    grid-template-columns: minmax(100px, 140px) 68px minmax(160px, 1fr);
    align-items: center;
    gap: 12px;
  }

  .portrait-shell[data-studio-view="reverb"] .reverb-controls strong {
    justify-self: end;
    min-width: 58px;
    padding: 5px 8px;
    text-align: center;
    background: var(--portrait-accent-soft);
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 34%, rgba(255,255,255,.16));
    border-radius: 999px;
  }

  .portrait-shell[data-studio-view="reverb"] .action-strip--reverb {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .portrait-shell[data-studio-view="reverb"] .action-strip--reverb button {
    min-height: 46px;
    border-radius: 14px;
  }

  /* Bloque 5: Queue/Playlists como DJ queue, no tabla técnica. */
  .portrait-shell[data-studio-view="queue"] .studio-panel--queue {
    grid-template-rows: auto auto minmax(0, 1fr) auto auto;
    gap: 14px;
    background:
      radial-gradient(circle at 72% 0%, var(--portrait-accent-soft), transparent 36%),
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(255,255,255,.025));
  }

  .portrait-shell[data-studio-view="queue"] .queue-tabs {
    padding: 6px;
    background: rgba(0,0,0,.22);
    border: 1px solid var(--portrait-border);
    border-radius: 999px;
  }

  .portrait-shell[data-studio-view="queue"] .queue-tabs button {
    min-height: 34px;
    border: 0;
    border-radius: 999px;
  }

  .portrait-shell[data-studio-view="queue"] .queue-tabs button.is-active {
    color: #fff;
    background: var(--portrait-accent);
    box-shadow: 0 0 20px var(--portrait-accent-soft);
  }

  .portrait-shell[data-studio-view="queue"] .panel-heading {
    align-items: flex-start;
    padding: 12px;
    background: rgba(0,0,0,.2);
    border: 1px solid var(--portrait-border);
    border-radius: 18px;
  }

  .portrait-shell[data-studio-view="queue"] .queue-heading {
    font-size: 20px;
  }

  .portrait-shell[data-studio-view="queue"] .queue-tools {
    display: grid;
    grid-template-columns: repeat(4, max-content);
    gap: 8px;
  }

  .portrait-shell[data-studio-view="queue"] .queue-tools .ghost-button,
  .portrait-shell[data-studio-view="queue"] .queue-tools .primary-button {
    min-height: 34px;
    padding: 8px 11px;
    border-radius: 999px;
    white-space: nowrap;
  }

  .portrait-shell[data-studio-view="queue"] .queue-list {
    gap: 9px;
    padding: 2px 8px 2px 0;
    mask-image: linear-gradient(to bottom, transparent 0, black 16px, black calc(100% - 18px), transparent 100%);
  }

  .portrait-shell[data-studio-view="queue"] .queue-row {
    grid-template-columns: 34px 54px minmax(0, 1fr) auto 24px;
    min-height: 70px;
    padding: 10px 12px;
    border-radius: 18px;
    background:
      linear-gradient(90deg, rgba(255,255,255,.075), rgba(255,255,255,.035));
    border-color: rgba(255,255,255,.10);
    box-shadow: inset 0 1px 0 rgba(255,255,255,.055);
  }

  .portrait-shell[data-studio-view="queue"] .queue-row::before {
    display: inline-grid;
    width: 28px;
    height: 28px;
    place-items: center;
    justify-self: center;
    background: rgba(0,0,0,.24);
    border: 1px solid var(--portrait-border);
    border-radius: 999px;
    font-size: 11px;
    font-weight: 950;
  }

  .portrait-shell[data-studio-view="queue"] .queue-row.is-playing {
    background:
      linear-gradient(90deg, color-mix(in srgb, var(--portrait-accent) 32%, transparent), rgba(255,255,255,.045));
    box-shadow: 0 0 26px color-mix(in srgb, var(--portrait-accent) 18%, transparent);
  }

  .portrait-shell[data-studio-view="queue"] .queue-row.is-playing::before {
    background: var(--portrait-accent);
    color: #071014;
    letter-spacing: -3px;
  }

  .portrait-shell[data-studio-view="queue"] .queue-row img,
  .portrait-shell[data-studio-view="queue"] .queue-placeholder {
    width: 54px;
    height: 54px;
    border-radius: 14px;
    box-shadow: 0 10px 20px rgba(0,0,0,.24);
  }

  .portrait-shell[data-studio-view="queue"] .queue-row strong {
    font-size: 13px;
    line-height: 1.22;
  }

  .portrait-shell[data-studio-view="queue"] .queue-row span {
    margin-top: 2px;
    font-size: 11px;
  }

  .portrait-shell[data-studio-view="queue"] .queue-row time {
    padding: 5px 8px;
    background: rgba(0,0,0,.24);
    border: 1px solid rgba(255,255,255,.08);
    border-radius: 999px;
  }

  .portrait-shell[data-studio-view="queue"] .playlist-heading {
    padding-top: 2px;
  }

  .portrait-shell[data-studio-view="queue"] .playlist-strip {
    grid-auto-columns: minmax(170px, 210px);
    gap: 12px;
    padding: 2px 2px 8px;
  }

  .portrait-shell[data-studio-view="queue"] .playlist-pill {
    min-height: 86px;
    grid-template-columns: 56px minmax(0, 1fr);
    padding: 10px;
    border-radius: 18px;
    background:
      radial-gradient(circle at 0% 0%, var(--portrait-accent-soft), transparent 40%),
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(255,255,255,.035));
  }

  .portrait-shell[data-studio-view="queue"] .playlist-pill.is-active {
    box-shadow: 0 0 24px color-mix(in srgb, var(--portrait-accent) 18%, transparent);
  }

  .portrait-shell[data-studio-view="queue"] .playlist-art {
    width: 56px;
    height: 56px;
    border-radius: 16px;
  }

  .portrait-shell[data-studio-view="queue"] .action-strip {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    padding-top: 2px;
  }

  .portrait-shell[data-studio-view="queue"] .action-strip button {
    min-height: 46px;
    border-radius: 14px;
    background: rgba(0,0,0,.22);
  }

  @media (max-width: 1500px) {
    .portrait-drawer {
      width: calc(100vw - 44px);
      top: 14px;
      bottom: 82px;
    }

    .studio-casillas {
      gap: 6px;
      padding-inline: 14px;
    }

    .studio-casillas button {
      min-height: 34px;
      padding-inline: 8px;
      font-size: 10px;
      letter-spacing: .055em;
    }

    .studio-grid {
      grid-template-columns: minmax(290px, 330px) minmax(460px, 1fr) minmax(260px, 320px);
      overflow: auto;
    }

    .portrait-shell[data-studio-view="player"] .studio-grid,
    .portrait-shell[data-studio-view="portraits"] .studio-grid {
      grid-template-columns: minmax(320px, 720px);
      justify-content: center;
    }

    .portrait-shell[data-studio-view="queue"] .studio-grid,
    .portrait-shell[data-studio-view="rich"] .studio-grid,
    .portrait-shell[data-studio-view="chapters"] .studio-grid,
    .portrait-shell[data-studio-view="lyrics"] .studio-grid,
    .portrait-shell[data-studio-view="reverb"] .studio-grid,
    .portrait-shell[data-studio-view="ambient"] .studio-grid {
      grid-template-columns: minmax(290px, 330px) minmax(0, 1fr);
    }

    .portrait-shell[data-studio-view="queue"] .studio-panel--queue,
    .portrait-shell[data-studio-view="rich"] .studio-panel--rich,
    .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters,
    .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics,
    .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb,
    .portrait-shell[data-studio-view="ambient"] .studio-panel--ambient {
      grid-column: 2;
    }

    .portrait-shell:not([data-studio-view="player"]) .disc-wrap {
      width: min(220px, 72%);
    }

    .portrait-shell[data-studio-view="player"] .disc-wrap {
      width: min(380px, 50vh, 76vw);
    }

    .portrait-shell[data-studio-view="queue"] .queue-tools {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .portrait-shell[data-studio-view="queue"] .queue-tools .ghost-button,
    .portrait-shell[data-studio-view="queue"] .queue-tools .primary-button {
      width: 100%;
      white-space: normal;
    }

    .studio-panel--chapters {
      grid-column: 2;
      min-height: 360px;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-line span {
      font-size: clamp(24px, 3vw, 42px);
    }
  }

  @media (max-height: 820px) {
    .portrait-drawer {
      top: 10px;
      bottom: 70px;
    }

    .drawer-header {
      padding-block: 7px;
    }

    .studio-casillas {
      padding-top: 7px;
    }

    .studio-grid {
      gap: 10px;
      padding: 10px;
    }

    .studio-panel {
      gap: 9px;
      padding: 10px;
      border-radius: 18px;
    }

    .portrait-shell[data-studio-view="player"] .studio-panel--player {
      gap: 14px;
      padding-block: 18px;
    }

    .portrait-shell[data-studio-view="player"] .disc-wrap {
      width: min(340px, 46vh, 72vw);
    }

    .portrait-shell:not([data-studio-view="player"]) .disc-wrap {
      width: min(190px, 66%);
    }

    .discord-preview,
    .panel-heading,
    .assignment-card,
    .field-stack,
    .toggle-grid,
    .theme-card,
    .pitch-card,
    .chapter-loop-card,
    .chapter-editor,
    .lyrics-manual-card,
    .reverb-controls {
      padding: 10px;
    }

    .portrait-shell[data-studio-view="queue"] .queue-row {
      min-height: 60px;
      padding-block: 8px;
    }

    .portrait-shell[data-studio-view="queue"] .queue-row img,
    .portrait-shell[data-studio-view="queue"] .queue-placeholder {
      width: 46px;
      height: 46px;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-timeline {
      min-height: 70px;
      padding-block: 16px;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer {
      min-height: min(54vh, 520px);
      padding-block: 28px;
    }
  }

  @media (max-width: 1180px) {
    .portrait-drawer {
      width: calc(100vw - 24px);
      left: 50%;
      top: 12px;
      bottom: 78px;
      min-height: 0;
    }
    .studio-grid { grid-template-columns: 280px minmax(320px, 1fr); overflow: auto; }
    .studio-panel--rich { grid-column: 1 / -1; }
  }

  @media (max-width: 760px) {
    .portrait-shell { left: 12px; bottom: 78px; width: calc(100vw - 24px); }
    .portrait-drawer { left: 50%; top: 12px; width: calc(100vw - 24px); }
    .studio-grid { grid-template-columns: 1fr; }
    .quick-assets { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @media (max-width: 1180px) {
    .studio-casillas {
      grid-template-columns: none;
      grid-auto-flow: column;
      grid-auto-columns: max-content;
      overflow-x: auto;
      padding-inline: 14px;
      scrollbar-width: thin;
    }

    .portrait-shell[data-studio-view] .studio-grid {
      grid-template-columns: minmax(280px, 360px) minmax(520px, 1fr);
      overflow: auto;
    }

    .portrait-shell[data-studio-view="player"] .studio-grid,
    .portrait-shell[data-studio-view="portraits"] .studio-grid {
      grid-template-columns: minmax(320px, 720px);
    }

    .portrait-shell[data-studio-view="queue"] .studio-panel--queue,
    .portrait-shell[data-studio-view="rich"] .studio-panel--rich,
    .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters,
    .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics,
    .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb,
    .portrait-shell[data-studio-view="ambient"] .studio-panel--ambient {
      grid-column: 2;
    }
  }

  @media (max-width: 760px) {
    .studio-casillas {
      padding-inline: 10px;
    }

    .portrait-shell[data-studio-view] .studio-grid,
    .portrait-shell[data-studio-view="player"] .studio-grid,
    .portrait-shell[data-studio-view="portraits"] .studio-grid {
      grid-template-columns: 1fr;
    }

    .portrait-shell[data-studio-view="queue"] .studio-panel--queue,
    .portrait-shell[data-studio-view="rich"] .studio-panel--rich,
    .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters,
    .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics,
    .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb,
    .portrait-shell[data-studio-view="ambient"] .studio-panel--ambient {
      grid-column: 1;
    }

    .portrait-shell[data-studio-view="player"] .studio-panel--player {
      padding-inline: 18px;
    }

    .portrait-shell[data-studio-view="player"] .disc-wrap {
      width: min(340px, 78vw);
    }

    .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
      grid-template-columns: 1fr;
      grid-template-areas:
        "preview"
        "disc"
        "meta"
        "timeline"
        "controls"
        "assign";
    }

    .portrait-shell[data-studio-view="portraits"] .quick-assets {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    .portrait-shell[data-studio-view="rich"] .studio-panel--rich {
      grid-template-columns: 1fr;
    }

    .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters,
    .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics {
      grid-template-columns: 1fr;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-list,
    .portrait-shell[data-studio-view="chapters"] .chapter-inspector,
    .portrait-shell[data-studio-view="chapters"] .chapter-loop-card,
    .portrait-shell[data-studio-view="chapters"] .chapter-editor,
    .portrait-shell[data-studio-view="lyrics"] .lyrics-status,
    .portrait-shell[data-studio-view="lyrics"] .lyrics-source-row,
    .portrait-shell[data-studio-view="lyrics"] .lyrics-results,
    .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer,
    .portrait-shell[data-studio-view="lyrics"] .lyrics-manual-card {
      grid-column: 1;
      grid-row: auto;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-list {
      grid-row: auto;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer {
      min-height: 420px;
    }

    .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb {
      grid-template-columns: 1fr;
    }

    .portrait-shell[data-studio-view="reverb"] .reverb-presets,
    .portrait-shell[data-studio-view="reverb"] .reverb-controls {
      grid-column: 1;
    }

    .portrait-shell[data-studio-view="reverb"] .reverb-controls label {
      grid-template-columns: 1fr;
    }

    .portrait-shell[data-studio-view="queue"] .queue-tools,
    .portrait-shell[data-studio-view="queue"] .action-strip {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .portrait-shell[data-studio-view="queue"] .queue-tools .ghost-button,
    .portrait-shell[data-studio-view="queue"] .queue-tools .primary-button {
      width: 100%;
      white-space: normal;
    }

    .portrait-shell[data-studio-view="queue"] .queue-row {
      grid-template-columns: 28px 46px minmax(0, 1fr) auto;
    }

    .portrait-shell[data-studio-view="queue"] .queue-row img,
    .portrait-shell[data-studio-view="queue"] .queue-placeholder {
      width: 46px;
      height: 46px;
    }
  }

  /* Screenshot correction: player view must be a full stage, not a narrow center card. */
  .portrait-shell[data-studio-view="player"] .studio-grid {
    grid-template-columns: minmax(0, 1fr);
    justify-content: stretch;
    overflow: hidden;
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player {
    position: relative;
    width: 100%;
    max-width: none;
    overflow: hidden;
    grid-template-rows: minmax(300px, 1fr) auto auto;
    padding: clamp(22px, 3vw, 42px);
    border-radius: 24px;
    background:
      radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--portrait-accent) 32%, transparent), transparent 34%),
      radial-gradient(circle at 22% 18%, color-mix(in srgb, var(--portrait-accent) 18%, transparent), transparent 28%),
      radial-gradient(circle at 78% 24%, rgba(255,255,255,.06), transparent 30%),
      linear-gradient(180deg, rgba(255,255,255,.07), rgba(0,0,0,.18));
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player::before {
    content: "";
    position: absolute;
    inset: 12px;
    pointer-events: none;
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 18%, transparent);
    border-radius: 20px;
    opacity: .65;
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(rgba(255,255,255,.018) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.018) 1px, transparent 1px),
      radial-gradient(circle at 50% 42%, rgba(255,255,255,.06), transparent 18%);
    background-size: 72px 72px, 72px 72px, auto;
    mask-image: radial-gradient(circle at 50% 42%, black, transparent 74%);
    opacity: .52;
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap,
  .portrait-shell[data-studio-view="player"] .track-copy,
  .portrait-shell[data-studio-view="player"] .player-timeline,
  .portrait-shell[data-studio-view="player"] .transport-row {
    position: relative;
    z-index: 1;
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap {
    width: min(430px, 48vh, 46vw);
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap::before,
  .portrait-shell[data-studio-view="player"] .disc-wrap::after {
    content: "";
    position: absolute;
    z-index: 3;
    pointer-events: none;
    border-radius: 999px;
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap::before {
    width: 28px;
    height: 28px;
    right: 14%;
    top: 9%;
    background: radial-gradient(circle, rgba(255,255,255,.95), rgba(255,255,255,.36) 34%, var(--portrait-accent-soft) 58%, transparent 72%);
    box-shadow: 0 0 22px rgba(255,255,255,.42), 0 0 52px var(--portrait-accent-soft);
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap::after {
    width: 18px;
    height: 18px;
    left: 12%;
    bottom: 11%;
    background: radial-gradient(circle, rgba(255,255,255,.78), rgba(255,255,255,.22) 46%, transparent 72%);
    box-shadow: 0 0 18px rgba(255,255,255,.28), 0 0 42px var(--portrait-accent-soft);
  }

  .portrait-shell[data-studio-view="player"] .disc-orbit {
    inset: -16px;
    border-style: dashed;
    opacity: .36;
  }

  .portrait-shell[data-studio-view="player"] .track-copy {
    margin-top: -6px;
  }

  .portrait-shell[data-studio-view="player"] .player-timeline {
    width: min(720px, 68vw);
  }

  @media (max-width: 1500px) {
    .portrait-shell[data-studio-view="player"] .studio-grid {
      grid-template-columns: minmax(0, 1fr);
      justify-content: stretch;
    }

    .portrait-shell[data-studio-view="player"] .disc-wrap {
      width: min(390px, 47vh, 52vw);
    }
  }

  @media (max-height: 820px) {
    .portrait-shell[data-studio-view="player"] .studio-panel--player {
      grid-template-rows: minmax(240px, 1fr) auto auto;
      padding-block: 18px;
    }

    .portrait-shell[data-studio-view="player"] .disc-wrap {
      width: min(330px, 44vh, 48vw);
    }
  }

  /* Ported from the external fixed UI mockup: ambient side cards + feature rail. */
  .player-showcase,
  .player-open-panels,
  .player-feature-rail,
  .player-now-bar {
    display: none;
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player {
    grid-template-rows: minmax(280px, 1fr) auto auto auto auto;
  }

  .portrait-shell[data-studio-view="player"] .discord-preview {
    position: absolute;
    z-index: 2;
    top: clamp(80px, 12vh, 128px);
    right: clamp(18px, 2.6vw, 42px);
    display: grid !important;
    grid-template-columns: 54px minmax(0, 1fr) auto;
    width: min(310px, 24vw);
    min-height: 98px;
    padding: 14px;
    background:
      linear-gradient(180deg, rgba(12, 18, 34, .72), rgba(6, 11, 24, .54));
    backdrop-filter: blur(24px) saturate(125%);
    border-color: rgba(255,255,255,.11);
    box-shadow: 0 24px 70px rgba(0,0,0,.42), inset 0 1px 0 rgba(255,255,255,.06);
  }

  .portrait-shell[data-studio-view="player"] .discord-preview::before,
  .portrait-shell[data-studio-view="player"] .player-feature-rail::before,
  .portrait-shell[data-studio-view="player"] .showcase-card::before {
    content: "";
    position: absolute;
    inset: -1px;
    pointer-events: none;
    border-radius: inherit;
    padding: 1px;
    background: linear-gradient(135deg, rgba(255,255,255,.12), var(--portrait-accent-soft), rgba(100,255,246,.14));
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
  }

  .portrait-shell[data-studio-view="player"] .discord-preview .preview-dot {
    width: 54px;
    height: 54px;
    border-radius: 16px;
  }

  .portrait-shell[data-studio-view="player"] .preview-title,
  .portrait-shell[data-studio-view="player"] .preview-state {
    max-width: 190px;
  }

  .portrait-shell[data-studio-view="player"] .player-showcase {
    position: absolute;
    z-index: 2;
    left: clamp(18px, 2.6vw, 42px);
    top: clamp(80px, 12vh, 128px);
    display: grid;
    width: min(260px, 22vw);
    gap: 12px;
  }

  .portrait-shell[data-studio-view="player"] .player-showcase::before,
  .portrait-shell[data-studio-view="player"] .player-open-panels::before {
    content: "";
    position: absolute;
    top: 36px;
    width: clamp(90px, 12vw, 210px);
    height: 1px;
    pointer-events: none;
    background: linear-gradient(90deg, var(--portrait-accent), var(--portrait-accent-soft), transparent);
    box-shadow: 0 0 16px var(--portrait-accent-soft);
  }

  .portrait-shell[data-studio-view="player"] .player-showcase::before {
    left: 82%;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels::before {
    right: 82%;
    transform: scaleX(-1);
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels {
    position: absolute;
    z-index: 2;
    right: clamp(18px, 2.6vw, 42px);
    top: clamp(230px, 32vh, 300px);
    display: grid;
    width: min(280px, 24vw);
    gap: 10px;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels > .showcase-kicker {
    padding-left: 6px;
    letter-spacing: .2em;
  }

  .showcase-card--compact {
    min-height: 76px;
    padding: 12px 13px;
  }

  .showcase-card--compact strong {
    font-size: 13px;
  }

  .showcase-card--compact small {
    font-size: 10px;
  }

  .showcase-card {
    position: relative;
    display: grid;
    gap: 5px;
    min-height: 94px;
    padding: 14px;
    background:
      radial-gradient(circle at 10% 0%, var(--portrait-accent-soft), transparent 40%),
      linear-gradient(180deg, rgba(16, 22, 39, .66), rgba(6, 11, 24, .48));
    border: 1px solid rgba(255,255,255,.10);
    border-radius: 16px;
    box-shadow: 0 18px 54px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,255,255,.06);
    backdrop-filter: blur(22px) saturate(125%);
  }

  .showcase-kicker {
    color: var(--portrait-accent);
    font-size: 10px;
    font-weight: 950;
    letter-spacing: .16em;
    text-transform: uppercase;
  }

  .showcase-card strong {
    color: #fff;
    font-size: 14px;
    line-height: 1.18;
  }

  .showcase-card small {
    color: var(--portrait-muted);
    font-size: 11px;
    line-height: 1.35;
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    width: min(920px, 72vw);
    gap: 0;
    margin-top: 8px;
    overflow: hidden;
    background:
      linear-gradient(180deg, rgba(16, 22, 39, .62), rgba(6, 11, 24, .44));
    border: 1px solid rgba(255,255,255,.10);
    border-radius: 18px;
    box-shadow: 0 22px 70px rgba(0,0,0,.36), inset 0 1px 0 rgba(255,255,255,.06);
    backdrop-filter: blur(22px) saturate(120%);
  }

  .portrait-shell[data-studio-view="player"] .player-now-bar {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: 54px minmax(0, 1fr) repeat(3, minmax(110px, 140px));
    align-items: center;
    width: min(960px, 76vw);
    min-height: 72px;
    gap: 12px;
    margin-top: -2px;
    padding: 10px 14px;
    background:
      linear-gradient(180deg, rgba(16, 22, 39, .66), rgba(6, 11, 24, .48));
    border: 1px solid rgba(255,255,255,.10);
    border-radius: 18px;
    box-shadow: 0 22px 70px rgba(0,0,0,.36), inset 0 1px 0 rgba(255,255,255,.06);
    backdrop-filter: blur(22px) saturate(120%);
  }

  .player-now-cover {
    width: 54px;
    height: 54px;
    border-radius: 14px;
    background:
      radial-gradient(circle at 35% 25%, rgba(255,255,255,.24), transparent 28%),
      linear-gradient(135deg, var(--portrait-accent), rgba(255,255,255,.12));
    background-size: cover;
    background-position: center;
    box-shadow: 0 12px 26px rgba(0,0,0,.34), 0 0 20px var(--portrait-accent-soft);
  }

  .player-now-copy {
    display: grid;
    gap: 3px;
    min-width: 0;
  }

  .player-now-copy b,
  .player-now-copy small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .player-now-copy b {
    color: #fff;
    font-size: 13px;
  }

  .player-now-copy small {
    color: var(--portrait-muted);
    font-size: 11px;
  }

  .player-now-pill {
    display: grid;
    min-height: 48px;
    align-content: center;
    padding: 8px 12px;
    color: var(--portrait-muted);
    background: rgba(255,255,255,.045);
    border: 1px solid rgba(255,255,255,.08);
    border-radius: 14px;
    font-size: 10px;
    line-height: 1.1;
  }

  .player-now-pill b {
    color: #fff;
    font-size: 11px;
  }

  .player-now-pill--accent {
    color: color-mix(in srgb, var(--portrait-accent) 70%, #fff);
    background: var(--portrait-accent-soft);
    border-color: color-mix(in srgb, var(--portrait-accent) 35%, rgba(255,255,255,.12));
  }

  .player-feature-rail span {
    display: grid;
    gap: 2px;
    min-height: 62px;
    align-content: center;
    padding: 10px 16px;
    border-right: 1px solid rgba(255,255,255,.08);
  }

  .player-feature-rail span:last-child {
    border-right: 0;
  }

  .player-feature-rail b {
    color: color-mix(in srgb, var(--portrait-accent) 72%, #fff);
    font-size: 12px;
  }

  .player-feature-rail small {
    color: var(--portrait-muted);
    font-size: 11px;
  }

  @media (max-width: 1500px), (max-height: 820px) {
    .portrait-shell[data-studio-view="player"] .player-showcase,
    .portrait-shell[data-studio-view="player"] .player-open-panels,
    .portrait-shell[data-studio-view="player"] .discord-preview {
      display: none !important;
    }

    .portrait-shell[data-studio-view="player"] .player-feature-rail,
    .portrait-shell[data-studio-view="player"] .player-now-bar {
      width: min(760px, 82vw);
    }

    .portrait-shell[data-studio-view="player"] .player-now-bar {
      grid-template-columns: 48px minmax(0, 1fr);
    }

    .portrait-shell[data-studio-view="player"] .player-now-pill {
      display: none;
    }
  }

  @media (max-width: 900px) {
    .portrait-shell[data-studio-view="player"] .player-feature-rail {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .player-feature-rail span:nth-child(2) {
      border-right: 0;
    }
  }

  /* Full preview_inlined.html fidelity pass: 6-feature rail, equalizer, heart, volume. */
  .portrait-shell[data-studio-view="player"] .player-feature-rail {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    width: min(1180px, 84vw);
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail article {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr);
    gap: 10px;
    align-items: center;
    min-height: 76px;
    padding: 10px 12px;
    border-right: 1px solid rgba(255,255,255,.08);
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail article:last-child {
    border-right: 0;
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail article > span {
    min-height: 0;
    padding: 0;
    border-right: 0;
  }

  .feature-icon {
    display: grid !important;
    width: 42px;
    height: 42px;
    place-items: center;
    color: var(--portrait-accent);
    background: rgba(255,255,255,.055);
    border: 1px solid rgba(255,255,255,.08);
    border-radius: 14px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.05), 0 0 22px var(--portrait-accent-soft);
    font-size: 20px;
  }

  .player-equalizer {
    grid-column: 1 / -1;
    display: flex;
    align-items: end;
    gap: 2px;
    height: 34px;
    margin-top: 6px;
    opacity: .85;
  }

  .player-equalizer span {
    width: 3px;
    height: var(--h);
    min-height: 0;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: linear-gradient(180deg, var(--portrait-accent), color-mix(in srgb, var(--portrait-accent) 35%, #7ff));
    box-shadow: 0 0 8px var(--portrait-accent-soft);
  }

  .presence-button {
    grid-column: 1 / -1;
    min-height: 34px;
    margin-top: 6px;
    padding: 8px 10px;
    color: #fff;
    background: rgba(255,255,255,.055);
    border: 1px solid var(--portrait-border);
    border-radius: 12px;
    font-size: 11px;
    font-weight: 900;
  }

  .player-now-heart {
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    color: color-mix(in srgb, var(--portrait-accent) 75%, #fff);
    background: rgba(255,255,255,.045);
    border: 1px solid rgba(255,255,255,.08);
    border-radius: 999px;
    font-size: 18px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.04);
  }

  .player-now-volume {
    display: grid;
    grid-template-columns: 24px minmax(70px, 1fr);
    align-items: center;
    gap: 8px;
    min-width: 110px;
    color: var(--portrait-muted);
  }

  .player-now-volume i {
    position: relative;
    display: block;
    height: 5px;
    overflow: hidden;
    background: rgba(255,255,255,.16);
    border-radius: 999px;
  }

  .player-now-volume em {
    position: absolute;
    inset: 0 auto 0 0;
    width: 58%;
    background: var(--portrait-accent);
    border-radius: inherit;
    box-shadow: 0 0 14px var(--portrait-accent-soft);
  }

  @media (max-width: 1500px), (max-height: 820px) {
    .portrait-shell[data-studio-view="player"] .player-feature-rail {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      width: min(860px, 82vw);
    }

    .portrait-shell[data-studio-view="player"] .player-now-heart,
    .portrait-shell[data-studio-view="player"] .player-now-volume {
      display: none;
    }
  }



  /* Player shell fidelity pass v2: closer to supplied HTML mockup. */
  .portrait-shell[data-studio-view="player"] .portrait-drawer,
  .portrait-shell[data-studio-view="player"] .studio-grid {
    isolation: isolate;
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player {
    grid-template-rows: minmax(430px, 1fr) auto auto auto;
    min-height: min(820px, calc(100vh - 180px));
    padding: clamp(28px, 4.6vh, 58px) clamp(18px, 3vw, 40px) clamp(24px, 3.6vh, 44px);
    background:
      radial-gradient(circle at 50% 16%, color-mix(in srgb, var(--portrait-accent) 26%, transparent), transparent 24%),
      radial-gradient(circle at 26% 28%, rgba(255, 44, 139, .18), transparent 30%),
      radial-gradient(circle at 70% 30%, rgba(51, 214, 255, .16), transparent 32%),
      linear-gradient(180deg, rgba(16, 12, 22, .78), rgba(3, 6, 14, .9));
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player::before {
    inset: 18px;
    border-radius: 24px;
    background:
      linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px),
      linear-gradient(180deg, rgba(255,255,255,.025) 1px, transparent 1px);
    background-size: 74px 74px;
    opacity: .2;
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player::after {
    background:
      radial-gradient(circle at 50% 52%, transparent 0 210px, rgba(0,0,0,.24) 390px, rgba(0,0,0,.72) 78%),
      linear-gradient(180deg, transparent 0 58%, rgba(0,0,0,.34));
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap:not(.portrait-player-disc--compact) {
    --spectrum-canvas-inset-main: 6%;
    --spectrum-halo-inset-main: 3.5%;
    --spectrum-artwork-size-main: 40%;
    --spectrum-canvas-inset: var(--spectrum-canvas-inset-main);
    --spectrum-halo-inset: var(--spectrum-halo-inset-main);
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap {
    z-index: 4;
    width: min(430px, 44vh, 34vw);
    aspect-ratio: 1;
    padding: 18px;
    overflow: visible;
    background:
      radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--portrait-accent) 12%, transparent), transparent 58%),
      radial-gradient(circle at 50% 50%, rgba(255,255,255,.09), rgba(0,0,0,.18) 42%, rgba(0,0,0,.72) 100%);
    border-radius: 999px;
    box-shadow:
      0 0 0 1px rgba(255,255,255,.12),
      0 0 34px color-mix(in srgb, var(--portrait-accent) 58%, transparent),
      0 0 120px color-mix(in srgb, var(--portrait-accent) 20%, transparent),
      0 34px 95px rgba(0,0,0,.62);
  }

  .portrait-shell[data-studio-view="player"] .disc-vinyl {
    position: absolute;
    inset: 26px;
    z-index: 0;
    border-radius: inherit;
    background:
      radial-gradient(circle at center, rgba(255,255,255,.28) 0 8%, transparent 8.5% 18%, rgba(255,255,255,.05) 18.4% 19%, transparent 19.4%),
      repeating-radial-gradient(circle, #090b12 0 5px, #111520 5px 7px, #05070b 7px 12px);
    box-shadow: inset 0 0 38px rgba(255,255,255,.05), inset 0 0 90px rgba(0,0,0,.86);
  }

  .portrait-shell[data-studio-view="player"] .disc-image {
    position: absolute;
    inset: 35%;
    z-index: 3;
    width: 30%;
    height: 30%;
    object-fit: cover;
    border-radius: 999px;
    border: 4px solid rgba(255,255,255,.18);
    box-shadow: 0 0 26px color-mix(in srgb, var(--portrait-accent) 42%, transparent);
  }

  .portrait-shell[data-studio-view="player"] .disc-hole {
    z-index: 5;
    width: 38px;
    height: 38px;
    background: radial-gradient(circle, #05060a 0 42%, #242632 43% 74%, #030407 75%);
    box-shadow: inset 0 2px 10px rgba(255,255,255,.14), 0 0 24px rgba(0,0,0,.7);
  }

  .disc-glint {
    position: absolute;
    z-index: 6;
    width: 16px;
    height: 16px;
    border-radius: 999px;
    background: #fff;
    box-shadow: 0 0 16px #fff, 0 0 28px var(--portrait-accent);
    opacity: .55;
  }

  .disc-glint--top { right: 16%; top: 9%; }
  .disc-glint--bottom { left: 16%; bottom: 13%; width: 10px; height: 10px; opacity: .38; }

  .portrait-shell[data-studio-view="player"] .track-copy {
    z-index: 4;
    margin-top: -8px;
  }

  .portrait-shell[data-studio-view="player"] .now-title {
    max-width: min(620px, 54vw);
    font-size: clamp(22px, 2vw, 34px);
    letter-spacing: -.04em;
  }

  .portrait-shell[data-studio-view="player"] .player-timeline {
    z-index: 4;
    width: min(620px, 48vw);
    margin-top: 6px;
  }

  .portrait-shell[data-studio-view="player"] .transport-row {
    z-index: 5;
    margin-top: 8px;
  }

  .portrait-shell[data-studio-view="player"] .transport-row--icons button {
    width: 50px;
    height: 50px;
    border-color: rgba(255,255,255,.16);
    background: rgba(255,255,255,.055);
    box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 18px 40px rgba(0,0,0,.28);
  }

  .portrait-shell[data-studio-view="player"] .transport-row--icons .play-button {
    width: 68px;
    height: 68px;
    background: linear-gradient(135deg, var(--portrait-accent), color-mix(in srgb, var(--portrait-accent) 70%, #fff));
    box-shadow: 0 0 34px color-mix(in srgb, var(--portrait-accent) 52%, transparent), 0 20px 54px rgba(0,0,0,.42);
  }

  .showcase-card__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .showcase-card__head button,
  .showcase-card__head small {
    flex: 0 0 auto;
    padding: 4px 8px;
    color: var(--portrait-muted);
    background: rgba(255,255,255,.055);
    border: 1px solid rgba(255,255,255,.08);
    border-radius: 999px;
    font-size: 9px;
    font-weight: 900;
  }

  .showcase-mini-list {
    display: grid;
    gap: 7px;
  }

  .showcase-mini-list span {
    display: grid;
    grid-template-columns: 18px 28px minmax(0, 1fr) auto;
    align-items: center;
    gap: 7px;
    min-height: 28px;
    color: var(--portrait-muted);
    font-size: 10px;
  }

  .showcase-mini-list b {
    color: color-mix(in srgb, var(--portrait-accent) 75%, #fff);
  }

  .showcase-mini-list em {
    overflow: hidden;
    color: #fff;
    font-style: normal;
    font-weight: 850;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .mini-cover {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: linear-gradient(135deg, var(--portrait-accent), rgba(255,255,255,.22));
    box-shadow: 0 0 14px var(--portrait-accent-soft);
  }

  .mini-cover--alt { background: linear-gradient(135deg, #48d7ff, #2a2c70); }
  .mini-cover--pink { background: linear-gradient(135deg, #ff4fa3, #85e8ff); }

  .showcase-asset-grid {
    display: grid;
    grid-template-columns: repeat(3, 44px);
    gap: 8px;
  }

  .showcase-asset-grid span {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background:
      radial-gradient(circle at 35% 25%, rgba(255,255,255,.55), transparent 25%),
      linear-gradient(135deg, var(--portrait-accent), #68dbff);
    box-shadow: inset 0 1px 0 rgba(255,255,255,.2), 0 0 18px var(--portrait-accent-soft);
  }

  .showcase-asset-grid span:nth-child(2n) { background: linear-gradient(135deg, #ff60ac, #80d7ff); }
  .showcase-asset-grid span:nth-child(3n) { background: linear-gradient(135deg, #f7f8ff, #d8a7ff); }
  .showcase-asset-grid .showcase-add {
    display: grid;
    place-items: center;
    color: #fff;
    background: rgba(255,255,255,.075);
    border: 1px dashed rgba(255,255,255,.2);
  }

  .lyrics-live-line {
    color: color-mix(in srgb, var(--portrait-accent) 68%, #fff) !important;
    font-size: 12px !important;
  }

  .portrait-shell[data-studio-view="player"] .player-showcase {
    left: clamp(24px, 3vw, 54px);
    top: clamp(92px, 14vh, 170px);
    width: min(300px, 22vw);
    gap: 12px;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels {
    right: clamp(24px, 3vw, 54px);
    top: clamp(150px, 23vh, 250px);
    width: min(300px, 22vw);
  }

  .portrait-shell[data-studio-view="player"] .discord-preview {
    right: clamp(30px, 4vw, 74px);
    top: clamp(90px, 14vh, 150px);
    width: min(330px, 23vw);
    min-height: 150px;
    grid-template-columns: 66px minmax(0, 1fr) 18px;
  }

  .portrait-shell[data-studio-view="player"] .discord-preview .preview-dot {
    width: 66px;
    height: 66px;
    border-radius: 18px;
  }

  .portrait-shell[data-studio-view="player"] .player-equalizer {
    height: 46px;
    padding-inline: 4px;
  }

  .portrait-shell[data-studio-view="player"] .presence-button {
    min-height: 38px;
    border-radius: 14px;
  }

  .portrait-shell[data-studio-view="player"] .player-now-bar {
    grid-template-columns: 58px minmax(220px, 1fr) 48px repeat(3, minmax(110px, 150px)) minmax(120px, 160px);
    width: min(1040px, 65vw);
    margin-top: 22px;
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail {
    width: min(1320px, 90vw);
    margin-top: 18px;
  }

  @media (max-width: 1600px), (max-height: 860px) {
    .portrait-shell[data-studio-view="player"] .studio-panel--player {
      grid-template-rows: minmax(330px, 1fr) auto auto auto;
    }

    .portrait-shell[data-studio-view="player"] .disc-wrap {
      width: min(340px, 42vh, 34vw);
    }

    .portrait-shell[data-studio-view="player"] .player-showcase,
    .portrait-shell[data-studio-view="player"] .player-open-panels {
      width: min(250px, 21vw);
    }

    .portrait-shell[data-studio-view="player"] .discord-preview {
      width: min(280px, 22vw);
      min-height: 118px;
    }

    .portrait-shell[data-studio-view="player"] .showcase-card--queue {
      display: none;
    }

    .portrait-shell[data-studio-view="player"] .player-feature-rail {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      width: min(880px, 82vw);
    }

    .portrait-shell[data-studio-view="player"] .player-now-bar {
      grid-template-columns: 54px minmax(0, 1fr) 46px repeat(2, minmax(100px, 130px));
      width: min(860px, 78vw);
    }

    .portrait-shell[data-studio-view="player"] .player-now-volume,
    .portrait-shell[data-studio-view="player"] .player-now-pill--accent {
      display: none;
    }
  }

  /* Final player polish: floating satellite cards, stronger console, softer stage. */
  .portrait-shell[data-studio-view="player"] .studio-panel--player {
    overflow: hidden;
    border-color: rgba(255,255,255,.09);
    box-shadow:
      inset 0 1px 0 rgba(255,255,255,.06),
      inset 0 0 0 1px rgba(255,255,255,.035),
      0 36px 120px rgba(0,0,0,.48);
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player::before {
    inset: 26px;
    border-radius: 28px;
    opacity: .16;
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player::after {
    opacity: .9;
    background:
      radial-gradient(circle at 50% 41%, color-mix(in srgb, var(--portrait-accent) 12%, transparent) 0 170px, transparent 330px),
      radial-gradient(circle at 50% 48%, transparent 0 250px, rgba(0,0,0,.24) 470px, rgba(0,0,0,.74) 82%),
      linear-gradient(180deg, rgba(255,255,255,.02), rgba(0,0,0,.38) 62%, rgba(0,0,0,.72));
  }

  .portrait-shell[data-studio-view="player"] .player-showcase,
  .portrait-shell[data-studio-view="player"] .player-open-panels,
  .portrait-shell[data-studio-view="player"] .discord-preview {
    filter: drop-shadow(0 28px 44px rgba(0,0,0,.42));
  }

  .portrait-shell[data-studio-view="player"] .player-showcase {
    left: clamp(24px, 3.6vw, 66px);
    top: clamp(120px, 18vh, 220px);
    width: min(292px, 21vw);
    gap: 14px;
  }

  .portrait-shell[data-studio-view="player"] .player-showcase::before {
    left: 94%;
    top: 52px;
    width: clamp(120px, 14vw, 260px);
    opacity: .55;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels {
    right: clamp(24px, 3.2vw, 60px);
    top: clamp(268px, 38vh, 390px);
    width: min(306px, 22vw);
    gap: 12px;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels::before {
    right: 96%;
    top: 50px;
    width: clamp(86px, 9vw, 180px);
    opacity: .34;
  }

  .portrait-shell[data-studio-view="player"] .discord-preview {
    right: clamp(34px, 4vw, 76px);
    top: clamp(118px, 19vh, 205px);
    width: min(330px, 22vw);
    min-height: 164px;
    padding: 16px;
    background:
      radial-gradient(circle at 16% 20%, color-mix(in srgb, var(--portrait-accent) 22%, transparent), transparent 34%),
      linear-gradient(180deg, rgba(13, 21, 39, .82), rgba(5, 9, 22, .66));
    border-color: color-mix(in srgb, var(--portrait-accent) 20%, rgba(255,255,255,.10));
  }

  .portrait-shell[data-studio-view="player"] .discord-preview .panel-eyebrow,
  .portrait-shell[data-studio-view="player"] .showcase-kicker {
    color: color-mix(in srgb, var(--portrait-accent) 78%, #8dfff0);
    text-shadow: 0 0 18px color-mix(in srgb, var(--portrait-accent) 36%, transparent);
  }

  .portrait-shell[data-studio-view="player"] .showcase-card {
    min-height: unset;
    padding: 14px 15px;
    background:
      radial-gradient(circle at 0% 0%, color-mix(in srgb, var(--portrait-accent) 18%, transparent), transparent 42%),
      linear-gradient(180deg, rgba(18, 24, 42, .78), rgba(6, 10, 22, .64));
    border-color: color-mix(in srgb, var(--portrait-accent) 22%, rgba(255,255,255,.10));
    box-shadow:
      inset 0 1px 0 rgba(255,255,255,.08),
      0 20px 54px rgba(0,0,0,.36);
  }

  .portrait-shell[data-studio-view="player"] .showcase-card:hover {
    transform: translateY(-1px);
    border-color: color-mix(in srgb, var(--portrait-accent) 42%, rgba(255,255,255,.14));
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap {
    width: min(410px, 42vh, 31vw);
    margin-top: clamp(2px, 1.4vh, 18px);
    transform: translateY(-4px);
  }

  .portrait-shell[data-studio-view="player"] .track-copy {
    margin-top: -2px;
  }

  .portrait-shell[data-studio-view="player"] .player-timeline {
    width: min(660px, 48vw);
    filter: drop-shadow(0 0 16px color-mix(in srgb, var(--portrait-accent) 22%, transparent));
  }

  .portrait-shell[data-studio-view="player"] .player-timeline__bar {
    height: 8px;
    background: rgba(255,255,255,.13);
  }

  .portrait-shell[data-studio-view="player"] .player-timeline__fill {
    box-shadow: 0 0 18px color-mix(in srgb, var(--portrait-accent) 42%, transparent);
  }

  .portrait-shell[data-studio-view="player"] .player-now-bar {
    width: min(1040px, 67vw);
    min-height: 78px;
    padding: 12px 16px;
    margin-top: 20px;
    background:
      radial-gradient(circle at 8% 40%, color-mix(in srgb, var(--portrait-accent) 18%, transparent), transparent 24%),
      linear-gradient(180deg, rgba(16, 22, 42, .82), rgba(5, 8, 20, .72));
    border-color: color-mix(in srgb, var(--portrait-accent) 24%, rgba(255,255,255,.12));
    box-shadow:
      inset 0 1px 0 rgba(255,255,255,.09),
      0 24px 80px rgba(0,0,0,.42),
      0 0 44px color-mix(in srgb, var(--portrait-accent) 12%, transparent);
  }

  .portrait-shell[data-studio-view="player"] .player-now-cover {
    width: 58px;
    height: 58px;
    border-radius: 16px;
  }

  .portrait-shell[data-studio-view="player"] .player-now-heart {
    color: var(--portrait-accent);
    border-color: color-mix(in srgb, var(--portrait-accent) 30%, rgba(255,255,255,.12));
  }

  .portrait-shell[data-studio-view="player"] .player-now-pill {
    background: rgba(255,255,255,.055);
    border-color: rgba(255,255,255,.1);
  }

  .portrait-shell[data-studio-view="player"] .player-now-pill--accent {
    background: linear-gradient(135deg, color-mix(in srgb, var(--portrait-accent) 28%, rgba(255,255,255,.03)), rgba(255,255,255,.035));
    border-color: color-mix(in srgb, var(--portrait-accent) 44%, rgba(255,255,255,.12));
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail {
    width: min(1280px, 86vw);
    gap: 10px;
    padding: 0;
    overflow: visible;
    background: transparent;
    border: 0;
    box-shadow: none;
    backdrop-filter: none;
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail::before {
    display: none;
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail article {
    min-height: 74px;
    padding: 12px 14px;
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 18%, rgba(255,255,255,.10));
    border-radius: 18px;
    background:
      radial-gradient(circle at 12% 20%, color-mix(in srgb, var(--portrait-accent) 18%, transparent), transparent 38%),
      linear-gradient(180deg, rgba(16, 22, 39, .7), rgba(5, 9, 20, .58));
    box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 18px 46px rgba(0,0,0,.32);
  }

  .portrait-shell[data-studio-view="player"] .feature-icon {
    width: 44px;
    height: 44px;
    border-radius: 16px;
    background:
      radial-gradient(circle at 30% 24%, rgba(255,255,255,.18), transparent 24%),
      color-mix(in srgb, var(--portrait-accent) 16%, rgba(255,255,255,.045));
    border-color: color-mix(in srgb, var(--portrait-accent) 26%, rgba(255,255,255,.10));
  }

  @media (max-width: 1600px), (max-height: 860px) {
    .portrait-shell[data-studio-view="player"] .player-showcase {
      left: clamp(18px, 2.6vw, 44px);
      top: clamp(110px, 16vh, 168px);
    }

    .portrait-shell[data-studio-view="player"] .discord-preview {
      right: clamp(18px, 2.8vw, 46px);
      top: clamp(112px, 17vh, 170px);
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels {
      right: clamp(18px, 2.8vw, 46px);
      top: clamp(254px, 37vh, 330px);
    }

    .portrait-shell[data-studio-view="player"] .disc-wrap {
      width: min(350px, 40vh, 30vw);
    }

    .portrait-shell[data-studio-view="player"] .player-now-bar {
      width: min(880px, 72vw);
    }
  }

  @media (max-width: 1380px), (max-height: 760px) {
    .portrait-shell[data-studio-view="player"] .player-showcase,
    .portrait-shell[data-studio-view="player"] .player-open-panels,
    .portrait-shell[data-studio-view="player"] .discord-preview {
      display: none !important;
    }

    .portrait-shell[data-studio-view="player"] .player-now-bar,
    .portrait-shell[data-studio-view="player"] .player-feature-rail {
      width: min(860px, 84vw);
    }
  }


  /* Player fidelity pass v3: fix right-stack collision and match HTML satellite rhythm. */
  .portrait-shell[data-studio-view="player"] .player-open-panels {
    top: clamp(360px, 43vh, 465px);
    gap: 14px;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels > .showcase-kicker {
    position: absolute;
    left: 6px;
    top: -26px;
    z-index: 3;
    padding: 0;
    letter-spacing: .22em;
    white-space: nowrap;
  }

  .portrait-shell[data-studio-view="player"] .discord-preview {
    min-height: 178px;
    padding-bottom: 14px;
  }

  .portrait-shell[data-studio-view="player"] .presence-button {
    margin-top: 10px;
    background:
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(255,255,255,.035));
    box-shadow: inset 0 1px 0 rgba(255,255,255,.08);
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card {
    min-height: 92px;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--queue-mini {
    min-height: 128px;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--assets-mini {
    min-height: 120px;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--lyrics-mini {
    min-height: 98px;
  }

  .portrait-shell[data-studio-view="player"] .player-showcase .showcase-card,
  .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card,
  .portrait-shell[data-studio-view="player"] .discord-preview {
    backdrop-filter: blur(26px) saturate(132%);
  }

  .portrait-shell[data-studio-view="player"] .player-showcase .showcase-card::after,
  .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card::after {
    content: "";
    position: absolute;
    inset: 1px;
    pointer-events: none;
    border-radius: inherit;
    background: linear-gradient(135deg, rgba(255,255,255,.09), transparent 34%, color-mix(in srgb, var(--portrait-accent) 10%, transparent));
    opacity: .72;
  }

  .portrait-shell[data-studio-view="player"] .player-showcase::after {
    content: "";
    position: absolute;
    left: calc(100% + 2px);
    top: 118px;
    width: clamp(90px, 10vw, 190px);
    height: 1px;
    pointer-events: none;
    background: linear-gradient(90deg, color-mix(in srgb, var(--portrait-accent) 50%, transparent), transparent);
    box-shadow: 0 0 20px color-mix(in srgb, var(--portrait-accent) 28%, transparent);
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail {
    margin-top: 24px;
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail article {
    min-width: 0;
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail b,
  .portrait-shell[data-studio-view="player"] .player-feature-rail small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (max-width: 1600px), (max-height: 860px) {
    .portrait-shell[data-studio-view="player"] .player-open-panels {
      top: clamp(340px, 43vh, 420px);
      width: min(292px, 22vw);
    }

    .portrait-shell[data-studio-view="player"] .discord-preview {
      min-height: 158px;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--queue-mini,
    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--assets-mini,
    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--lyrics-mini {
      min-height: 88px;
    }
  }

  @media (max-height: 900px) and (min-width: 1381px) {
    .portrait-shell[data-studio-view="player"] .player-open-panels {
      top: clamp(316px, 42vh, 390px);
      gap: 10px;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--queue-mini {
      min-height: 112px;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--assets-mini,
    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--lyrics-mini {
      min-height: 94px;
    }
  }


  /* Six requested parity fixes: external feel, stronger Discord, ticked timeline, wider console, neon identity, real data chips. */
  .portrait-shell[data-studio-view="player"] .studio-panel--player {
    background:
      radial-gradient(circle at 18% 28%, var(--portrait-accent-soft), transparent 31%),
      radial-gradient(circle at 78% 30%, color-mix(in srgb, var(--portrait-accent2) 20%, transparent), transparent 34%),
      radial-gradient(circle at 50% 18%, color-mix(in srgb, var(--portrait-accent) 20%, transparent), transparent 25%),
      linear-gradient(180deg, rgba(16, 12, 24, .82), rgba(3, 6, 14, .92));
  }

  .portrait-shell[data-studio-view="player"] .player-showcase {
    left: clamp(-10px, 1.4vw, 26px);
    top: clamp(128px, 19vh, 222px);
  }

  .portrait-shell[data-studio-view="player"] .player-showcase .showcase-card {
    transform: translateX(-6px);
  }

  .portrait-shell[data-studio-view="player"] .player-showcase .showcase-card:nth-child(2) {
    transform: translateX(8px);
  }

  .portrait-shell[data-studio-view="player"] .player-showcase .showcase-card:nth-child(3) {
    transform: translateX(-2px);
  }

  .portrait-shell[data-studio-view="player"] .discord-preview {
    width: min(370px, 25vw);
    min-height: 206px;
    grid-template-columns: 76px minmax(0, 1fr) 18px;
    background:
      radial-gradient(circle at 22% 16%, var(--portrait-accent-soft), transparent 34%),
      radial-gradient(circle at 82% 24%, color-mix(in srgb, var(--portrait-accent2) 18%, transparent), transparent 38%),
      linear-gradient(180deg, rgba(10, 20, 40, .88), rgba(5, 8, 22, .74));
  }

  .portrait-shell[data-studio-view="player"] .discord-preview .preview-dot {
    width: 76px;
    height: 76px;
    border-radius: 22px;
  }

  .portrait-shell[data-studio-view="player"] .preview-title {
    font-size: 14px;
    max-width: 210px;
  }

  .portrait-shell[data-studio-view="player"] .preview-state {
    color: color-mix(in srgb, var(--portrait-accent) 64%, #7fffea);
  }

  .portrait-shell[data-studio-view="player"] .player-equalizer {
    height: 54px;
    gap: 3px;
  }

  .portrait-shell[data-studio-view="player"] .player-equalizer span:nth-child(3n) {
    background: linear-gradient(180deg, var(--portrait-accent2), var(--portrait-accent));
  }

  .portrait-shell[data-studio-view="player"] .player-timeline {
    width: min(740px, 54vw);
  }

  .player-timeline__bar {
    position: relative;
    overflow: visible;
  }

  .player-timeline__ticks {
    position: absolute;
    inset: -8px 0 -8px 0;
    pointer-events: none;
  }

  .player-timeline__ticks i {
    position: absolute;
    top: 50%;
    width: 2px;
    height: 18px;
    border-radius: 999px;
    transform: translate(-50%, -50%);
    background: linear-gradient(180deg, rgba(255,255,255,.9), rgba(255,255,255,.15));
    box-shadow: 0 0 12px rgba(255,255,255,.28), 0 0 18px color-mix(in srgb, var(--portrait-accent) 26%, transparent);
    opacity: .5;
  }

  .player-timeline__ticks i:nth-child(3n) {
    height: 26px;
    background: linear-gradient(180deg, var(--portrait-accent), var(--portrait-accent2));
    opacity: .82;
  }

  .portrait-shell[data-studio-view="player"] .player-now-bar {
    width: min(1180px, 74vw);
    grid-template-columns: 62px minmax(280px, 1fr) 52px repeat(3, minmax(126px, 170px)) minmax(140px, 180px);
  }

  .portrait-shell[data-studio-view="player"] .player-now-copy b {
    font-size: 14px;
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail {
    width: min(1360px, 89vw);
  }

  .asset-satellite-chip {
    display: grid;
    width: 48px;
    height: 48px;
    place-items: center;
    overflow: hidden;
    padding: 0;
    color: #fff;
    background: rgba(255,255,255,.06);
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 18%, rgba(255,255,255,.10));
    border-radius: 14px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 0 18px color-mix(in srgb, var(--portrait-accent) 12%, transparent);
  }

  .asset-satellite-chip img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .asset-satellite-chip.is-selected {
    border-color: var(--portrait-accent);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--portrait-accent) 28%, transparent), 0 0 28px color-mix(in srgb, var(--portrait-accent) 32%, transparent);
  }

  .showcase-mini-list span.is-current {
    color: #fff;
  }

  .showcase-mini-list span.is-current em {
    color: color-mix(in srgb, var(--portrait-accent) 58%, #fff);
  }

  .showcase-mini-list .mini-cover {
    background-size: cover;
    background-position: center;
  }

  @media (max-width: 1600px), (max-height: 860px) {
    .portrait-shell[data-studio-view="player"] .player-showcase {
      left: clamp(4px, 1.6vw, 24px);
    }

    .portrait-shell[data-studio-view="player"] .discord-preview {
      width: min(330px, 24vw);
      min-height: 172px;
    }

    .portrait-shell[data-studio-view="player"] .player-now-bar {
      width: min(980px, 78vw);
      grid-template-columns: 58px minmax(0, 1fr) 48px repeat(2, minmax(110px, 140px));
    }
  }


  /* final-prototype-parity: closing pass against supplied HTML prototype. */
  .portrait-shell[data-studio-view="player"] .drawer-header {
    min-height: 64px;
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player {
    min-height: min(830px, calc(100vh - 170px));
    padding-top: clamp(44px, 6vh, 78px);
    border-color: rgba(255,255,255,.07);
    background:
      radial-gradient(circle at 18% 28%, var(--portrait-accent-soft), transparent 32%),
      radial-gradient(circle at 78% 30%, color-mix(in srgb, var(--portrait-accent2) 25%, transparent), transparent 35%),
      radial-gradient(circle at 50% 40%, rgba(255,255,255,.045), transparent 34%),
      linear-gradient(180deg, rgba(8, 11, 26, .72), rgba(2, 5, 12, .93));
    box-shadow: inset 0 1px 0 rgba(255,255,255,.055), 0 32px 110px rgba(0,0,0,.48);
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player::before {
    inset: 34px;
    opacity: .10;
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player::after {
    background:
      radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--portrait-accent) 10%, transparent), transparent 22%),
      radial-gradient(circle at 55% 40%, color-mix(in srgb, var(--portrait-accent2) 11%, transparent), transparent 28%),
      linear-gradient(180deg, transparent 0 54%, rgba(0,0,0,.32) 74%, rgba(0,0,0,.68));
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap {
    width: min(390px, 42vh, 29vw);
    padding: 16px;
    background:
      radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--portrait-accent) 12%, transparent), transparent 58%),
      radial-gradient(circle at 50% 50%, rgba(255,255,255,.09), rgba(0,0,0,.18) 42%, rgba(0,0,0,.72) 100%);
    box-shadow:
      0 0 0 1px rgba(255,255,255,.10),
      0 0 44px color-mix(in srgb, var(--portrait-accent) 30%, transparent),
      0 0 74px color-mix(in srgb, var(--portrait-accent-2, var(--portrait-accent)) 20%, transparent),
      0 34px 100px rgba(0,0,0,.66);
    isolation: isolate;
  }

  .portrait-shell[data-studio-view="player"] .disc-vinyl {
    inset: 24px;
    background:
      radial-gradient(circle at center, rgba(255,255,255,.22) 0 10%, transparent 10.5% 18%, rgba(255,255,255,.04) 18.4% 19%, transparent 19.5%),
      repeating-radial-gradient(circle, #05070d 0 6px, #10131d 6px 8px, #020308 8px 13px);
    box-shadow: inset 0 0 48px rgba(255,255,255,.045), inset 0 0 110px rgba(0,0,0,.92);
  }

  .portrait-shell[data-studio-view="player"] .disc-image {
    inset: 50% auto auto 50%;
    width: var(--spectrum-artwork-size-main);
    height: var(--spectrum-artwork-size-main);
    translate: -50% -50%;
    border-width: 5px;
    border-color: rgba(255,255,255,.22);
  }

  .portrait-shell[data-studio-view="player"] .disc-hole {
    width: 34px;
    height: 34px;
  }

  .portrait-shell[data-studio-view="player"] .player-showcase {
    left: clamp(-18px, .8vw, 18px);
    top: clamp(132px, 20vh, 230px);
    width: min(292px, 21vw);
  }

  .portrait-shell[data-studio-view="player"] .player-showcase::before,
  .portrait-shell[data-studio-view="player"] .player-showcase::after {
    width: clamp(155px, 16vw, 290px);
    opacity: .48;
  }

  .portrait-shell[data-studio-view="player"] .player-showcase .showcase-card {
    border-color: rgba(255,47,153,.24);
  }

  .portrait-shell[data-studio-view="player"] .player-showcase .showcase-card:nth-child(1) { transform: translateX(-14px); }
  .portrait-shell[data-studio-view="player"] .player-showcase .showcase-card:nth-child(2) { transform: translateX(2px); }
  .portrait-shell[data-studio-view="player"] .player-showcase .showcase-card:nth-child(3) { transform: translateX(-8px); }

  .portrait-shell[data-studio-view="player"] .discord-preview {
    right: clamp(18px, 3vw, 54px);
    top: clamp(116px, 18vh, 190px);
    width: min(360px, 24vw);
    min-height: 196px;
    border-color: rgba(85,232,255,.28);
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels {
    right: clamp(2px, 2.1vw, 38px);
    top: clamp(346px, 42vh, 455px);
    width: min(292px, 21vw);
    gap: 12px;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels > .showcase-kicker {
    top: -24px;
    left: 10px;
    color: #ff4faf;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card {
    border-color: rgba(85,232,255,.24);
  }

  .portrait-shell[data-studio-view="player"] .track-copy {
    margin-top: 0;
  }

  .portrait-shell[data-studio-view="player"] .now-title {
    font-size: clamp(25px, 2.18vw, 36px);
  }

  .portrait-shell[data-studio-view="player"] .player-timeline {
    width: min(700px, 50vw);
    margin-top: 10px;
  }

  .portrait-shell[data-studio-view="player"] .player-timeline__bar {
    height: 6px;
    background: rgba(255,255,255,.16);
  }

  .portrait-shell[data-studio-view="player"] .player-timeline__ticks i {
    height: 20px;
    opacity: .46;
  }

  .portrait-shell[data-studio-view="player"] .player-timeline__ticks i:nth-child(3n) {
    height: 28px;
    opacity: .86;
  }

  .portrait-shell[data-studio-view="player"] .transport-row--icons {
    margin-top: 14px;
  }

  .portrait-shell[data-studio-view="player"] .player-now-bar {
    width: min(1120px, 72vw);
    grid-template-columns: 64px minmax(300px, 1fr) 54px repeat(3, minmax(138px, 178px)) minmax(128px, 172px);
    min-height: 82px;
    margin-top: 26px;
    border-color: rgba(85,232,255,.18);
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail {
    width: min(1290px, 86vw);
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 0;
    overflow: hidden;
    border: 1px solid rgba(255,255,255,.09);
    border-radius: 20px;
    background: linear-gradient(180deg, rgba(15, 22, 42, .62), rgba(5, 9, 20, .46));
    box-shadow: 0 24px 72px rgba(0,0,0,.32), inset 0 1px 0 rgba(255,255,255,.06);
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail article {
    min-height: 76px;
    border: 0;
    border-right: 1px solid rgba(255,255,255,.08);
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail article:last-child {
    border-right: 0;
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail .feature-icon {
    color: #65f2ff;
    background: linear-gradient(135deg, rgba(255,47,153,.22), rgba(86,236,255,.14));
    box-shadow: 0 0 24px rgba(86,236,255,.14), inset 0 1px 0 rgba(255,255,255,.09);
  }

  @media (max-width: 1600px), (max-height: 860px) {
    .portrait-shell[data-studio-view="player"] .disc-wrap {
      width: min(340px, 40vh, 30vw);
    }

    .portrait-shell[data-studio-view="player"] .player-showcase {
      left: clamp(-6px, 1vw, 16px);
    }

    .portrait-shell[data-studio-view="player"] .discord-preview {
      width: min(320px, 23vw);
      min-height: 166px;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels {
      top: clamp(322px, 42vh, 400px);
      width: min(286px, 22vw);
    }

    .portrait-shell[data-studio-view="player"] .player-now-bar {
      width: min(980px, 77vw);
      grid-template-columns: 58px minmax(0, 1fr) 48px repeat(2, minmax(112px, 140px));
    }

    .portrait-shell[data-studio-view="player"] .player-feature-rail {
      width: min(1120px, 82vw);
    }
  }

  @media (max-width: 1380px), (max-height: 760px) {
    .portrait-shell[data-studio-view="player"] .player-feature-rail {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      border-radius: 18px;
    }
  }


  /* Audio spectrum mode: replaces the vinyl center with a live Web Audio visualizer. */
  .disc-wrap {
    isolation: isolate;
  }

  .spectrum-canvas {
    position: absolute;
    inset: var(--spectrum-canvas-inset);
    z-index: 2;
    display: none;
    width: calc(100% - var(--spectrum-canvas-inset) - var(--spectrum-canvas-inset));
    height: calc(100% - var(--spectrum-canvas-inset) - var(--spectrum-canvas-inset));
    border-radius: 999px;
    background:
      radial-gradient(circle at 50% 50%, rgba(255,255,255,.06), transparent 34%),
      radial-gradient(circle at 50% 50%, rgba(0,0,0,.36), rgba(0,0,0,.86) 72%);
    filter: saturate(132%);
  }

  /* Additive spectrum glow: translucent fallback, screen blend, plus-lighter when supported. */
  .spectrum-glow {
    position: absolute;
    inset: var(--spectrum-halo-inset);
    z-index: 1;
    display: none;
    border-radius: 50%;
    pointer-events: none;
    opacity: 0;
    background: transparent;
    mix-blend-mode: screen;
    transition: opacity 120ms linear;
  }

  .spectrum-glow::before,
  .spectrum-glow::after {
    content: "";
    position: absolute;
    border-radius: inherit;
    pointer-events: none;
  }

  .spectrum-glow::before {
    inset: -1%;
    background: linear-gradient(135deg, var(--portrait-accent), var(--portrait-accent-2, var(--portrait-accent)));
    -webkit-mask: radial-gradient(circle, transparent 0 72%, #000 75% 84%, transparent 88%);
    mask: radial-gradient(circle, transparent 0 72%, #000 75% 84%, transparent 88%);
    filter: blur(var(--spectrum-halo-near-blur)) brightness(calc(1.08 + (var(--music-energy, 0) * .2)));
  }

  .spectrum-glow::after {
    inset: -8%;
    background: linear-gradient(315deg, var(--portrait-accent), var(--portrait-accent-2, var(--portrait-accent)));
    -webkit-mask: radial-gradient(circle, transparent 0 70%, #000 75% 86%, transparent 92%);
    mask: radial-gradient(circle, transparent 0 70%, #000 75% 86%, transparent 92%);
    filter: blur(var(--spectrum-halo-far-blur)) brightness(calc(1.04 + (var(--music-energy, 0) * .16)));
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap:not(.portrait-player-disc--compact) .spectrum-glow::before {
    opacity: calc(.72 + (var(--music-energy, 0) * .2));
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap:not(.portrait-player-disc--compact) .spectrum-glow::after {
    opacity: calc(.48 + (var(--music-energy, 0) * .18));
  }

  @supports (mix-blend-mode: plus-lighter) {
    .spectrum-glow,
    .spectrum-glow::before,
    .spectrum-glow::after { mix-blend-mode: plus-lighter; }
  }

  .portrait-shell.is-spectrum-active .spectrum-canvas {
    display: block;
  }

  .portrait-shell.is-spectrum-active .spectrum-glow {
    display: block;
    opacity: calc(.08 + (var(--spectrum-glow, .8) * .12) + (var(--music-energy, 0) * .18));
  }

  .portrait-shell.is-spectrum-active .disc-vinyl,
  .portrait-shell.is-spectrum-active .disc-hole {
    opacity: 0;
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .spectrum-glow {
      transition: none;
    }

    .spectrum-glow::before { filter: blur(var(--spectrum-halo-near-blur)) brightness(1.08); }
    .spectrum-glow::after { filter: blur(var(--spectrum-halo-far-blur)) brightness(1.04); }

    .portrait-shell.is-spectrum-active .spectrum-glow {
      opacity: calc(.08 + (var(--spectrum-glow, .8) * .12));
    }
  }

  .portrait-shell.is-spectrum-active .disc-wrap {
    background:
      radial-gradient(circle at 50% 50%, rgba(255,255,255,.08), rgba(0,0,0,.08) 22%, rgba(0,0,0,.72) 58%, rgba(0,0,0,.94) 100%),
      repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,.06) 0 2px, transparent 3px 10px);
    box-shadow:
      0 0 0 1px rgba(255,255,255,.12),
      0 0 52px color-mix(in srgb, var(--portrait-accent) 36%, transparent),
      0 0 86px color-mix(in srgb, var(--portrait-accent-2, var(--portrait-accent)) 24%, transparent),
      0 34px 100px rgba(0,0,0,.66);
  }

  .portrait-shell[data-spectrum-mode="bars"] .disc-wrap:not(.portrait-player-disc--compact) .spectrum-canvas,
  .portrait-shell[data-spectrum-mode="waveform"] .disc-wrap:not(.portrait-player-disc--compact) .spectrum-canvas {
    inset: 15%;
    width: 70%;
    height: 70%;
    border-radius: 28px;
  }

  .portrait-shell[data-spectrum-mode="pulse"] .disc-wrap:not(.portrait-player-disc--compact) .spectrum-canvas,
  .portrait-shell[data-spectrum-mode="particles"] .disc-wrap:not(.portrait-player-disc--compact) .spectrum-canvas {
    inset: 4%;
    width: 92%;
    height: 92%;
    background: radial-gradient(circle, rgba(0,0,0,.2), rgba(0,0,0,.72) 72%);
  }

  .player-now-pill--button {
    cursor: pointer;
    text-align: left;
    font: inherit;
  }

  .player-now-pill--button.is-active {
    color: #fff;
    background: linear-gradient(135deg, var(--portrait-accent-soft), color-mix(in srgb, var(--portrait-accent-2, var(--portrait-accent)) 18%, transparent));
    border-color: color-mix(in srgb, var(--portrait-accent) 42%, rgba(255,255,255,.12));
    box-shadow: 0 0 24px var(--portrait-accent-soft), inset 0 1px 0 rgba(255,255,255,.08);
  }

  .spectrum-card {
    display: grid;
    gap: 14px;
    padding: 16px;
    background:
      radial-gradient(circle at 12% 0%, var(--portrait-accent-soft), transparent 34%),
      linear-gradient(180deg, rgba(255,255,255,.07), rgba(255,255,255,.028));
    border: 1px solid var(--portrait-border);
    border-radius: 18px;
  }

  .spectrum-mode-grid {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 8px;
  }

  .spectrum-mode-grid button {
    min-height: 44px;
    padding: 9px 8px;
    color: var(--portrait-text);
    background: rgba(255,255,255,.045);
    border: 1px solid rgba(255,255,255,.09);
    border-radius: 13px;
    font-size: 11px;
    font-weight: 900;
  }

  .spectrum-mode-grid button.is-active {
    color: #fff;
    background: linear-gradient(135deg, var(--portrait-accent-soft), color-mix(in srgb, var(--portrait-accent-2, var(--portrait-accent)) 18%, transparent));
    border-color: color-mix(in srgb, var(--portrait-accent) 46%, rgba(255,255,255,.12));
    box-shadow: 0 0 22px color-mix(in srgb, var(--portrait-accent) 20%, transparent);
  }

  .spectrum-controls {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .spectrum-controls label {
    display: grid;
    gap: 7px;
    color: var(--portrait-muted);
    font-size: 11px;
    font-weight: 900;
  }

  .spectrum-controls strong {
    color: var(--portrait-accent);
    justify-self: end;
    margin-top: -18px;
  }

  .spectrum-controls input {
    appearance: none;
    width: 100%;
    height: 6px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: linear-gradient(90deg,
      var(--portrait-accent) 0 var(--range-progress, 50%),
      rgba(255,255,255,.16) var(--range-progress, 50%) 100%);
    accent-color: var(--portrait-accent);
    cursor: pointer;
  }

  .spectrum-controls input::-webkit-slider-runnable-track {
    height: 6px;
    border-radius: 999px;
    background: linear-gradient(90deg,
      var(--portrait-accent) 0 var(--range-progress, 50%),
      rgba(255,255,255,.16) var(--range-progress, 50%) 100%);
  }

  .spectrum-controls input::-webkit-slider-thumb {
    appearance: none;
    width: 14px;
    height: 14px;
    margin-top: -4px;
    border: 2px solid rgba(255,255,255,.88);
    border-radius: 50%;
    background: var(--portrait-accent);
    box-shadow: 0 0 0 3px var(--portrait-accent-soft), 0 0 12px var(--portrait-accent-soft);
  }

  @media (max-width: 1180px) {
    .spectrum-mode-grid,
    .spectrum-controls {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }



  /* QA pass 2026-07-09: stabilize secondary studios and audio spectrum visuals. */
  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player {
    grid-template-rows: auto minmax(150px, auto) auto;
    gap: 12px;
    align-content: start;
    overflow: hidden;
  }

  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .player-timeline,
  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .transport-row,
  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .discord-preview {
    display: none !important;
  }

  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .disc-wrap {
    width: min(220px, 62%);
    margin-block: 4px 10px;
  }

  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .track-copy {
    align-self: start;
  }

  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .now-title {
    font-size: 18px;
    line-height: 1.12;
  }

  .portrait-shell[data-studio-view="queue"] .queue-list:empty,
  .portrait-shell[data-studio-view="chapters"] .chapter-list:empty {
    min-height: 220px;
  }

  .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics {
    grid-template-columns: minmax(0, 1fr) minmax(300px, 360px);
    grid-template-rows: auto auto auto minmax(0, 1fr) auto;
    align-items: start;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-source-row {
    align-items: flex-start;
    align-content: flex-start;
    min-height: 0;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-source-row span {
    flex: 0 0 auto !important;
    min-height: 0;
    border-radius: 12px;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-status,
  .portrait-shell[data-studio-view="lyrics"] .lyrics-results,
  .portrait-shell[data-studio-view="lyrics"] .lyrics-manual-card {
    align-self: start;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-results {
    max-height: 180px;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-manual-card textarea {
    min-height: 96px;
  }

  .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb {
    grid-template-columns: minmax(300px, .92fr) minmax(380px, 1.08fr);
    grid-template-rows: auto auto minmax(0, 1fr) auto auto;
    align-items: start;
    align-content: stretch;
    min-height: 0 !important;
    overflow: hidden;
  }

  .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb > .panel-heading {
    grid-column: 1 / -1;
    grid-row: 1;
  }

  .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb > .reverb-status {
    grid-column: 1;
    grid-row: 2;
    align-self: center;
  }

  .portrait-shell[data-studio-view="reverb"] .fixed-reverb-line {
    grid-column: 2;
    grid-row: 2;
    align-self: center;
    justify-self: end;
  }

  .portrait-shell[data-studio-view="reverb"] .reverb-presets {
    grid-column: 1;
    grid-row: 3;
    align-self: start;
  }

  .portrait-shell[data-studio-view="reverb"] .reverb-controls {
    grid-column: 2;
    grid-row: 3;
    align-self: start;
  }

  .portrait-shell[data-studio-view="reverb"] .spectrum-card {
    grid-column: 1 / -1;
    grid-row: 4;
    align-self: start;
    padding: 14px;
  }

  .portrait-shell[data-studio-view="reverb"] .spectrum-mode-grid {
    grid-template-columns: repeat(6, minmax(74px, 1fr));
  }

  .portrait-shell[data-studio-view="reverb"] .action-strip--reverb {
    grid-column: 1 / -1;
    grid-row: 5;
    align-self: end;
  }

  .portrait-shell.is-spectrum-active[data-studio-view="player"] .disc-wrap:not(.portrait-player-disc--compact) .spectrum-canvas {
    inset: var(--spectrum-canvas-inset-main);
    width: calc(100% - var(--spectrum-canvas-inset-main) - var(--spectrum-canvas-inset-main));
    height: calc(100% - var(--spectrum-canvas-inset-main) - var(--spectrum-canvas-inset-main));
    border-radius: 999px;
    clip-path: circle(50% at 50% 50%);
    background: transparent;
  }

  .portrait-shell.is-spectrum-active[data-studio-view="player"][data-spectrum-mode="bars"] .disc-wrap:not(.portrait-player-disc--compact) .spectrum-canvas,
  .portrait-shell.is-spectrum-active[data-studio-view="player"][data-spectrum-mode="waveform"] .disc-wrap:not(.portrait-player-disc--compact) .spectrum-canvas {
    inset: 8%;
    width: 84%;
    height: 84%;
    border-radius: 999px;
  }

  .portrait-shell.is-spectrum-active[data-studio-view="player"] .disc-wrap:not(.portrait-player-disc--compact) {
    overflow: visible;
    background:
      radial-gradient(circle at 50% 50%, rgba(255,255,255,.07), rgba(0,0,0,.1) 22%, rgba(0,0,0,.74) 60%, rgba(0,0,0,.96) 100%),
      repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,.055) 0 2px, transparent 3px 11px);
  }

  .portrait-shell.is-spectrum-active[data-studio-view="player"] .disc-wrap:not(.portrait-player-disc--compact)::before,
  .portrait-shell.is-spectrum-active[data-studio-view="player"] .disc-wrap:not(.portrait-player-disc--compact)::after {
    z-index: 4;
  }



  /* QA pass: premium empty states for functional studios. */
  .empty-state-card {
    display: grid !important;
    place-items: center;
    align-content: center;
    gap: 10px;
    min-height: 180px;
    padding: 22px;
    text-align: center;
    color: var(--portrait-muted);
    background:
      radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--portrait-accent) 20%, transparent), transparent 42%),
      linear-gradient(145deg, rgba(255,255,255,.075), rgba(0,0,0,.26));
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 26%, rgba(255,255,255,.13));
    border-radius: 22px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 18px 48px rgba(0,0,0,.24);
  }

  .empty-state-card::before {
    content: "";
    width: 54px;
    height: 54px;
    border-radius: 18px;
    background:
      radial-gradient(circle at 32% 28%, rgba(255,255,255,.5), transparent 25%),
      linear-gradient(135deg, var(--portrait-accent), color-mix(in srgb, var(--portrait-accent) 32%, #56ecff));
    box-shadow: 0 0 26px var(--portrait-accent-soft);
    opacity: .92;
  }

  .empty-state-card strong {
    color: var(--portrait-text);
    font-size: 16px;
    line-height: 1.15;
    letter-spacing: -.02em;
  }

  .empty-state-card span {
    max-width: 420px;
    color: var(--portrait-muted);
    font-size: 12px;
    line-height: 1.45;
  }

  .empty-state-card--compact {
    min-height: 58px;
    grid-template-columns: auto minmax(0, 1fr);
    justify-items: start;
    text-align: left;
    padding: 14px 16px;
  }

  .empty-state-card--compact::before {
    width: 36px;
    height: 36px;
    border-radius: 13px;
  }

  .empty-state-card--compact strong,
  .empty-state-card--compact span {
    grid-column: 2;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline .empty-state-card {
    width: 100%;
    min-height: 66px;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-list .empty-state-card,
  .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer .empty-state-card {
    min-height: min(38vh, 360px);
  }

  /* QA pass: secondary studio polish.
     Keep detail views dense and intentional instead of stretched/empty. */
  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-grid {
    grid-template-columns: minmax(245px, 315px) minmax(0, 1fr) !important;
    align-items: start !important;
    gap: 12px !important;
  }

  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player {
    align-self: start !important;
    height: auto !important;
    min-height: 0 !important;
    padding: 14px !important;
    border-radius: 22px !important;
    background:
      radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--portrait-accent) 18%, transparent), transparent 42%),
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(0,0,0,.22)) !important;
  }

  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .disc-wrap {
    width: min(180px, 68%) !important;
    margin-inline: auto !important;
    margin-block: 2px 8px !important;
  }

  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .track-copy {
    padding: 10px 12px !important;
    background: rgba(0,0,0,.18);
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 18%, rgba(255,255,255,.12));
    border-radius: 16px;
  }

  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .now-title {
    font-size: 16px !important;
    line-height: 1.16 !important;
  }

  .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .now-artist {
    font-size: 12px !important;
  }

  .portrait-shell[data-studio-view="queue"] .studio-panel--queue {
    grid-template-rows: auto auto minmax(240px, min(46vh, 520px)) auto auto !important;
  }

  .portrait-shell[data-studio-view="queue"] .queue-list {
    align-content: start !important;
    min-height: 240px !important;
    background:
      radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--portrait-accent) 16%, transparent), transparent 46%),
      linear-gradient(180deg, rgba(255,255,255,.045), rgba(0,0,0,.18));
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 16%, rgba(255,255,255,.1));
    border-radius: 20px;
    padding: 14px !important;
    mask-image: none !important;
  }

  .portrait-shell[data-studio-view="queue"] .queue-row {
    min-height: 62px !important;
  }

  .portrait-shell[data-studio-view="queue"] .action-strip,
  .portrait-shell[data-studio-view="queue"] .queue-tools {
    align-items: center;
  }

  .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics {
    min-height: min(66vh, 720px) !important;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-list,
  .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer {
    background:
      radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--portrait-accent) 14%, transparent), transparent 48%),
      linear-gradient(180deg, rgba(255,255,255,.05), rgba(0,0,0,.2)) !important;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer .empty-state-card {
    min-height: min(48vh, 460px) !important;
  }

  .portrait-shell[data-studio-view="reverb"] .reverb-controls,
  .portrait-shell[data-studio-view="reverb"] .spectrum-card,
  .portrait-shell[data-studio-view="reverb"] .reverb-presets button {
    box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 14px 36px rgba(0,0,0,.18);
  }

  /* QA pass: tighten sparse states and give Portraits a real workspace. */
  .portrait-shell[data-studio-view="queue"] .studio-panel--queue {
    grid-template-rows: auto auto auto auto auto !important;
    align-content: start !important;
  }

  .portrait-shell[data-studio-view="queue"] .queue-list {
    min-height: 118px !important;
    max-height: min(44vh, 480px) !important;
    overflow: auto !important;
  }

  .portrait-shell[data-studio-view="queue"] .queue-row:only-child {
    min-height: 58px !important;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-grid {
    grid-template-columns: minmax(760px, 1120px) !important;
    justify-content: center !important;
    align-items: start !important;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
    width: min(1120px, 100%) !important;
    justify-self: center !important;
    grid-template-columns: minmax(300px, 420px) minmax(360px, 520px) !important;
    justify-content: center !important;
    gap: 26px !important;
    padding: 18px !important;
  }

  .portrait-shell[data-studio-view="portraits"] .portrait-controls {
    min-height: 420px !important;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline__empty {
    min-height: 84px !important;
    align-items: center !important;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline__empty span,
  .portrait-shell[data-studio-view="chapters"] .chapter-list .empty-state-card span {
    white-space: normal !important;
    max-width: 620px !important;
    overflow: visible !important;
    text-overflow: initial !important;
  }

  /* QA pass: parity polish against the YouTube Music harness. */
  .portrait-page-backdrop {
    inset: 0 !important;
    background:
      radial-gradient(circle at 18% 18%, color-mix(in srgb, var(--portrait-accent) 24%, transparent), transparent 36%),
      radial-gradient(circle at 78% 12%, rgba(86, 236, 255, .1), transparent 34%),
      rgba(0, 0, 0, .58) !important;
    backdrop-filter: blur(10px) saturate(.82) !important;
  }

  .portrait-drawer {
    width: min(88vw, 1600px) !important;
    top: 12px !important;
    bottom: 76px !important;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-grid {
    grid-template-columns: minmax(880px, 1180px) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
    min-height: min(62vh, 650px) !important;
    grid-template-columns: minmax(340px, 450px) minmax(420px, 560px) !important;
    align-content: center !important;
    padding: clamp(18px, 2.2vw, 30px) !important;
    border-radius: 28px !important;
    background:
      radial-gradient(circle at 24% 18%, color-mix(in srgb, var(--portrait-accent) 22%, transparent), transparent 42%),
      radial-gradient(circle at 82% 18%, rgba(86, 236, 255, .08), transparent 40%),
      linear-gradient(145deg, rgba(255,255,255,.065), rgba(0,0,0,.34)) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .assignment-card {
    min-height: 0 !important;
    align-self: center !important;
    max-height: 100% !important;
    overflow: hidden auto !important;
    padding: 20px !important;
    padding-bottom: 16px !important;
    border-radius: 24px !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 22px 54px rgba(0,0,0,.26) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .quick-assets {
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    gap: 12px !important;
  }

  .portrait-shell[data-studio-view="portraits"] .asset-quick {
    border-radius: 18px !important;
    background:
      radial-gradient(circle at 25% 15%, color-mix(in srgb, var(--portrait-accent) 28%, transparent), transparent 48%),
      rgba(255,255,255,.07) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .asset-quick img {
    border-radius: 16px !important;
    box-shadow: 0 12px 28px rgba(0,0,0,.28) !important;
  }

  .asset-empty {
    grid-column: 1 / -1 !important;
    min-height: 120px !important;
  }

  .asset-empty--grid {
    min-height: 260px !important;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-list .empty-state-card,
  .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer .empty-state-card {
    min-height: min(42vh, 430px) !important;
    border-radius: 26px !important;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-timeline__empty {
    min-height: 110px !important;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-results .empty-state-card {
    min-height: 96px !important;
    align-content: center !important;
  }

  .asset-quick .asset-preview {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    border-radius: 16px;
    box-shadow: 0 12px 28px rgba(0,0,0,.28);
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels {
    top: clamp(300px, 34vh, 360px) !important;
    max-height: min(52vh, 460px) !important;
    overflow: hidden auto !important;
    padding-bottom: 8px !important;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card {
    min-height: 0 !important;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--lyrics-mini {
    max-height: 98px !important;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--lyrics-mini small:last-child {
    display: none !important;
  }

  .portrait-shell[data-studio-view="player"] .player-now-bar {
    width: min(980px, 60vw) !important;
    grid-template-columns: 64px minmax(220px, 1fr) 50px repeat(3, minmax(118px, 150px)) minmax(96px, 130px) !important;
  }


  /* QA target pass: prevent clipped copy and make empty Lyrics/Portraits states feel intentional. */
  .empty-state-card,
  .empty-state-card * {
    min-width: 0;
    max-width: 100%;
    overflow-wrap: anywhere;
  }

  .empty-state-card span {
    display: block;
    white-space: normal;
  }

  .portrait-shell[data-studio-view="portraits"] .assignment-card .empty-state-card,
  .portrait-shell[data-studio-view="player"] .showcase-card .empty-state-card {
    min-height: 96px !important;
    padding: 16px !important;
  }

  .portrait-shell[data-studio-view="portraits"] .assignment-card .empty-state-card span {
    max-width: 320px;
  }

  .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics {
    min-height: 0 !important;
    overflow: hidden !important;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer {
    min-height: clamp(280px, 48vh, 560px) !important;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer .empty-state-card {
    min-height: clamp(220px, 34vh, 420px) !important;
    margin: auto;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-results {
    min-height: 0;
    max-height: min(34vh, 340px);
    overflow: auto;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-manual {
    max-height: min(30vh, 280px);
    overflow: auto;
  }

  /* Ambient audio-reactive main player layer. Uses transform/opacity only for cheap frames. */
  .portrait-shell[data-studio-view="player"] .studio-panel--player {
    --music-energy: 0;
    --music-bass: 0;
    --music-mid: 0;
    --music-high: 0;
  }

  .portrait-shell[data-studio-view="player"] .ambient-orbs {
    position: absolute;
    inset: 72px 5% 110px;
    pointer-events: none;
    z-index: 0;
    overflow: hidden;
    border-radius: 32px;
    opacity: .98;
    filter: saturate(1.18);
  }

  .portrait-shell[data-studio-view="player"] .ambient-orb {
    position: absolute;
    width: var(--orb-size, 160px);
    aspect-ratio: 1;
    left: var(--orb-x, 50%);
    top: var(--orb-y, 50%);
    border-radius: 999px;
    background:
      radial-gradient(circle at 34% 28%, rgba(255,255,255,.42), transparent 0 17%, color-mix(in srgb, var(--portrait-accent) 86%, transparent) 18%, transparent 70%),
      radial-gradient(circle, color-mix(in srgb, var(--portrait-accent) 42%, transparent), transparent 68%);
    opacity: calc(.16 + var(--orb-opacity, .24) + (var(--music-energy) * .28));
    transform:
      translate3d(calc(-50% + (var(--orb-dx, 0px) * var(--music-mid))), calc(-50% + (var(--orb-dy, 0px) * var(--music-bass))), 0)
      scale(calc(1 + (var(--music-energy) * var(--orb-scale, .22))));
    mix-blend-mode: screen;
    will-change: transform, opacity;
    animation: ambientOrbDrift var(--orb-speed, 12s) ease-in-out infinite alternate;
  }

  .portrait-shell[data-studio-view="player"] .ambient-orb--one { --orb-size: 230px; --orb-x: 28%; --orb-y: 34%; --orb-dx: -18px; --orb-dy: 26px; --orb-scale: .32; --orb-speed: 10s; }
  .portrait-shell[data-studio-view="player"] .ambient-orb--two { --orb-size: 170px; --orb-x: 70%; --orb-y: 28%; --orb-dx: 28px; --orb-dy: -18px; --orb-scale: .26; --orb-speed: 13s; background: radial-gradient(circle at 34% 28%, rgba(255,255,255,.34), transparent 0 18%, color-mix(in srgb, var(--portrait-accent-2, var(--portrait-accent)) 38%, transparent) 19%, transparent 70%); }
  .portrait-shell[data-studio-view="player"] .ambient-orb--three { --orb-size: 280px; --orb-x: 46%; --orb-y: 58%; --orb-dx: 16px; --orb-dy: 34px; --orb-scale: .20; --orb-speed: 15s; opacity: calc(.08 + (var(--music-bass) * .30)); }
  .portrait-shell[data-studio-view="player"] .ambient-orb--four { --orb-size: 120px; --orb-x: 18%; --orb-y: 68%; --orb-dx: -24px; --orb-dy: -16px; --orb-scale: .38; --orb-speed: 9s; }
  .portrait-shell[data-studio-view="player"] .ambient-orb--five { --orb-size: 150px; --orb-x: 82%; --orb-y: 62%; --orb-dx: 22px; --orb-dy: 22px; --orb-scale: .30; --orb-speed: 11s; background: radial-gradient(circle at 34% 28%, rgba(255,255,255,.34), transparent 0 18%, color-mix(in srgb, var(--portrait-accent) 48%, transparent) 19%, transparent 70%); }

  @keyframes ambientOrbDrift {
    from { translate: -8px -5px; }
    to { translate: 10px 7px; }
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player::before {
    background:
      radial-gradient(circle at 50% 44%, color-mix(in srgb, var(--portrait-accent) calc(24% + (var(--music-energy) * 22%)), transparent), transparent 0 28%, transparent 46%),
      radial-gradient(circle at 22% 28%, color-mix(in srgb, var(--portrait-accent) calc(16% + (var(--music-mid) * 18%)), transparent), transparent 42%),
      radial-gradient(circle at 78% 34%, color-mix(in srgb, var(--portrait-accent-2, var(--portrait-accent)) calc(10% + (var(--music-high) * 18%)), transparent), transparent 38%) !important;
    opacity: calc(.62 + (var(--music-energy) * .28)) !important;
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap {
    box-shadow:
      0 0 calc(34px + (var(--music-energy) * 48px)) color-mix(in srgb, var(--portrait-accent) 44%, transparent),
      0 0 calc(90px + (var(--music-bass) * 80px)) color-mix(in srgb, var(--portrait-accent) 18%, transparent),
      inset 0 0 0 1px color-mix(in srgb, var(--portrait-accent) 42%, rgba(255,255,255,.12)) !important;
  }

  /* General QA pass: balance secondary panels and fix weak disabled controls. */
  .portrait-shell[data-studio-view="player"] .disc-wrap {
    margin-top: clamp(8px, 2vh, 24px) !important;
  }

  .portrait-shell[data-studio-view="player"] .track-copy {
    margin-top: clamp(10px, 1.5vh, 18px) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-grid {
    grid-template-columns: minmax(840px, 1120px) !important;
    justify-content: center !important;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
    width: min(1120px, 100%) !important;
    grid-template-columns: minmax(360px, .9fr) minmax(420px, 1fr) !important;
    justify-self: center !important;
  }

  .portrait-shell[data-studio-view="portraits"] .assignment-card {
    min-width: 420px !important;
  }

  .portrait-shell[data-studio-view="chapters"] button:disabled,
  .portrait-shell[data-studio-view="chapters"] .ghost-button:disabled,
  .portrait-shell[data-studio-view="chapters"] .primary-button:disabled {
    color: color-mix(in srgb, var(--portrait-text) 34%, transparent) !important;
    background: rgba(255,255,255,.055) !important;
    border-color: rgba(255,255,255,.10) !important;
    opacity: .72 !important;
    box-shadow: none !important;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-loop-panel .ghost-button,
  .portrait-shell[data-studio-view="chapters"] .chapter-loop-panel .primary-button {
    min-height: 34px !important;
    border-radius: 12px !important;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-line {
    max-width: min(980px, 92%) !important;
    overflow-wrap: anywhere;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer--synced {
    padding-inline: clamp(42px, 5vw, 84px) !important;
  }
  /* General QA pass 2: real chapter loop card selectors + wider Portraits composition. */
  .portrait-shell[data-studio-view="chapters"] .chapter-loop-card .chapter-loop-actions,
  .portrait-shell[data-studio-view="chapters"] .chapter-loop-card .chapter-loop-custom {
    display: grid !important;
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    gap: 8px !important;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-loop-card button,
  .portrait-shell[data-studio-view="chapters"] .chapter-loop-card .ghost-button,
  .portrait-shell[data-studio-view="chapters"] .chapter-loop-card .primary-button {
    appearance: none !important;
    color: var(--portrait-text) !important;
    background: linear-gradient(180deg, rgba(255,255,255,.08), rgba(0,0,0,.18)) !important;
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 22%, rgba(255,255,255,.14)) !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.08) !important;
    min-height: 34px !important;
    border-radius: 12px !important;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-loop-card .primary-button {
    color: #fff !important;
    background: linear-gradient(135deg, var(--portrait-accent), color-mix(in srgb, var(--portrait-accent) 78%, #ff7ab8)) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
    transform: scale(1.06);
    transform-origin: top center;
    margin-top: 18px !important;
  }

  .portrait-shell[data-studio-view="portraits"] .disc-wrap {
    width: min(360px, 100%) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .quick-assets {
    grid-template-columns: repeat(3, minmax(116px, 1fr)) !important;
  }
  /* General QA pass 3: undo over-scaled Portraits panel; keep it clean and non-overlapping. */
  .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
    transform: none !important;
    width: min(980px, 100%) !important;
    grid-template-columns: minmax(300px, 420px) minmax(380px, 1fr) !important;
    align-items: center !important;
    margin-top: 0 !important;
  }

  .portrait-shell[data-studio-view="portraits"] .disc-wrap {
    width: min(300px, 100%) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .track-copy {
    position: relative !important;
    z-index: 2 !important;
  }

  .portrait-shell[data-studio-view="portraits"] .discord-preview {
    position: relative !important;
    z-index: 3 !important;
  }



  /* Portraits workspace consolidated layout. Single source of truth for Portadas view. */
  .portrait-shell[data-studio-view="portraits"] .studio-grid {
    grid-template-columns: minmax(860px, 1080px) !important;
    justify-content: center !important;
    align-content: start !important;
    overflow: visible !important;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
    width: min(1080px, 100%) !important;
    min-height: 0 !important;
    max-height: none !important;
    padding: 22px !important;
    display: grid !important;
    grid-template-columns: minmax(310px, 390px) minmax(380px, 1fr) !important;
    grid-template-rows: auto minmax(300px, auto) auto !important;
    grid-template-areas:
      "preview preview"
      "disc assign"
      "meta assign" !important;
    gap: 16px 24px !important;
    overflow: visible !important;
    transform: none !important;
    align-items: start !important;
  }

  .portrait-shell[data-studio-view="portraits"] .player-showcase,
  .portrait-shell[data-studio-view="portraits"] .player-open-panels,
  .portrait-shell[data-studio-view="portraits"] .feature-rail,
  .portrait-shell[data-studio-view="portraits"] .player-now-bar,
  .portrait-shell[data-studio-view="portraits"] .pitch-card,
  .portrait-shell[data-studio-view="portraits"] .player-timeline,
  .portrait-shell[data-studio-view="portraits"] .transport-row {
    display: none !important;
  }

  .portrait-shell[data-studio-view="portraits"] .discord-preview {
    grid-area: preview !important;
    position: relative !important;
    z-index: 3 !important;
    width: 100% !important;
    max-width: none !important;
    min-height: 86px !important;
    overflow: hidden !important;
  }

  .portrait-shell[data-studio-view="portraits"] .disc-wrap {
    grid-area: disc !important;
    width: min(320px, 100%) !important;
    justify-self: center !important;
    align-self: center !important;
    margin: 8px auto 0 !important;
  }

  .portrait-shell[data-studio-view="portraits"] .track-copy {
    grid-area: meta !important;
    position: relative !important;
    z-index: 2 !important;
    width: 100% !important;
    max-width: 390px !important;
    justify-self: center !important;
    padding: 14px 16px !important;
    border-radius: 18px !important;
    background: rgba(0,0,0,.22) !important;
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 20%, rgba(255,255,255,.12)) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .assignment-card {
    grid-area: assign !important;
    align-self: stretch !important;
    min-width: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    min-height: 0 !important;
    padding: 20px !important;
    overflow: hidden auto !important;
    border-radius: 24px !important;
    background:
      radial-gradient(circle at 30% 0%, color-mix(in srgb, var(--portrait-accent) 20%, transparent), transparent 48%),
      linear-gradient(180deg, rgba(255,255,255,.07), rgba(0,0,0,.30)) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .assignment-card label,
  .portrait-shell[data-studio-view="portraits"] .portrait-controls {
    max-width: none !important;
  }

  .portrait-shell[data-studio-view="portraits"] .quick-assets {
    grid-template-columns: repeat(3, minmax(92px, 1fr)) !important;
    gap: 12px !important;
    max-height: min(36vh, 340px) !important;
    overflow: auto !important;
    padding-right: 4px !important;
  }

  .portrait-shell[data-studio-view="portraits"] .asset-quick {
    min-height: 126px !important;
  }

  .portrait-shell[data-studio-view="portraits"] .asset-quick img,
  .portrait-shell[data-studio-view="portraits"] .asset-preview {
    height: 92px !important;
    border-radius: 18px !important;
  }

  /* Portraits final visual nudge: slightly wider and better centered without overflow. */
  .portrait-shell[data-studio-view="portraits"] .studio-grid {
    grid-template-columns: minmax(920px, 1160px) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
    width: min(1160px, 100%) !important;
    grid-template-columns: minmax(340px, 440px) minmax(420px, 1fr) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .disc-wrap {
    width: min(350px, 100%) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .assignment-card {
    padding: 22px !important;
  }

  .portrait-shell[data-studio-view="portraits"] .quick-assets {
    grid-template-columns: repeat(3, minmax(110px, 1fr)) !important;
  }

  /* Final QA sweep: prevent floating card collisions and tighten secondary workspaces. */
  .portrait-shell[data-studio-view="player"] .player-open-panels {
    top: clamp(350px, 40vh, 445px) !important;
    max-height: min(44vh, 400px) !important;
    overflow: hidden auto !important;
    padding-right: 2px !important;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels > .showcase-kicker {
    top: -28px !important;
  }

  .portrait-shell[data-studio-view="player"] .discord-preview {
    z-index: 3 !important;
  }

  .portrait-shell[data-studio-view="player"] .player-open-panels {
    z-index: 2 !important;
  }

  .portrait-shell[data-studio-view="player"] .player-now-bar {
    margin-top: clamp(14px, 2vh, 24px) !important;
  }

  .portrait-shell[data-studio-view="player"] .player-feature-rail {
    margin-top: clamp(18px, 2.5vh, 30px) !important;
  }

  .portrait-shell[data-studio-view="queue"] .studio-panel--player,
  .portrait-shell[data-studio-view="rich"] .studio-panel--player,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--player,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--player,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--player {
    align-self: start !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: 430px !important;
  }

  .portrait-shell[data-studio-view="queue"] .studio-panel--player .disc-wrap,
  .portrait-shell[data-studio-view="rich"] .studio-panel--player .disc-wrap,
  .portrait-shell[data-studio-view="chapters"] .studio-panel--player .disc-wrap,
  .portrait-shell[data-studio-view="lyrics"] .studio-panel--player .disc-wrap,
  .portrait-shell[data-studio-view="ambient"] .studio-panel--player .disc-wrap {
    width: min(170px, 60%) !important;
  }

  .portrait-shell[data-studio-view="queue"] .studio-panel--queue {
    min-height: 0 !important;
  }

  .portrait-shell[data-studio-view="chapters"] .chapter-list {
    max-height: min(46vh, 500px) !important;
    overflow: auto !important;
  }

  .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer--synced {
    min-height: min(58vh, 650px) !important;
    max-height: min(64vh, 700px) !important;
    overflow: auto !important;
  }

  .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
    margin-top: 4px !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 28px 80px rgba(0,0,0,.34) !important;
  }

  .portrait-shell[data-studio-view="portraits"] .discord-preview {
    min-height: 94px !important;
  }


  /* Final player overlap fix: keep bottom console clear of right floating panels. */
  .portrait-shell[data-studio-view="player"] .player-now-bar {
    width: min(860px, 53vw) !important;
    grid-template-columns: 58px minmax(170px, 1fr) 46px repeat(3, minmax(112px, 136px)) minmax(88px, 120px) !important;
  }

  @media (max-width: 1500px) {
    .portrait-shell[data-studio-view="player"] .player-now-bar {
      width: min(760px, 64vw) !important;
      grid-template-columns: 54px minmax(140px, 1fr) 42px repeat(2, minmax(100px, 124px)) !important;
    }

    .portrait-shell[data-studio-view="player"] .player-now-pill--button,
    .portrait-shell[data-studio-view="player"] .player-now-volume {
      display: none !important;
    }
  }


  /* Real YouTube Music viewport fit: 900px tall screens were clipping the player console. */
  @media (max-height: 920px) and (min-width: 1200px) {
    .portrait-drawer {
      top: 8px !important;
      bottom: 66px !important;
      width: min(90vw, 1480px) !important;
    }

    .drawer-header {
      padding-block: 7px !important;
    }

    .studio-nav {
      padding-block: 8px !important;
      gap: 8px !important;
    }

    .studio-grid {
      height: calc(100% - 92px) !important;
      padding: 10px !important;
    }

    .portrait-shell[data-studio-view="player"] .studio-panel--player {
      min-height: 0 !important;
      height: 100% !important;
      grid-template-rows: minmax(220px, 1fr) auto auto auto !important;
      gap: 12px !important;
      padding: 18px 24px 16px !important;
    }

    .portrait-shell[data-studio-view="player"] .disc-wrap {
      width: min(315px, 39vh, 36vw) !important;
    }

    .portrait-shell[data-studio-view="player"] .track-copy {
      margin-top: -2px !important;
    }

    .portrait-shell[data-studio-view="player"] .now-title {
      font-size: clamp(26px, 2.3vw, 34px) !important;
    }

    .portrait-shell[data-studio-view="player"] .player-timeline {
      width: min(640px, 48vw) !important;
    }

    .portrait-shell[data-studio-view="player"] .transport-row--icons button {
      min-width: 44px !important;
      height: 42px !important;
    }

    .portrait-shell[data-studio-view="player"] .transport-row--icons .play-button {
      width: 58px !important;
      height: 58px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-now-bar {
      width: min(800px, 52vw) !important;
      margin-top: 8px !important;
      min-height: 58px !important;
      padding: 8px 10px !important;
      grid-template-columns: 50px minmax(150px, 1fr) 42px repeat(3, minmax(96px, 126px)) minmax(78px, 100px) !important;
    }

    .portrait-shell[data-studio-view="player"] .player-now-cover {
      width: 48px !important;
      height: 48px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-feature-rail {
      width: min(1120px, 80vw) !important;
      margin-top: 8px !important;
      grid-template-columns: repeat(6, minmax(0, 1fr)) !important;
    }

    .portrait-shell[data-studio-view="player"] .player-feature-rail article {
      min-height: 54px !important;
      padding: 8px 10px !important;
      grid-template-columns: 34px minmax(0, 1fr) !important;
    }

    .portrait-shell[data-studio-view="player"] .feature-icon {
      width: 32px !important;
      height: 32px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-showcase {
      top: clamp(112px, 17vh, 152px) !important;
      width: min(270px, 20vw) !important;
    }

    .portrait-shell[data-studio-view="player"] .discord-preview {
      top: clamp(112px, 17vh, 154px) !important;
      width: min(320px, 23vw) !important;
      min-height: 152px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels {
      top: clamp(282px, 35vh, 330px) !important;
      width: min(282px, 21vw) !important;
      max-height: min(42vh, 330px) !important;
    }
  }

  /* Reverb must fit the real YouTube Music viewport at 100% browser zoom. */
  @media (max-height: 1100px) and (min-width: 1200px) {
    .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb {
      gap: 8px !important;
      padding: 12px !important;
      overflow: auto !important;
      scrollbar-width: thin;
    }

    .portrait-shell[data-studio-view="reverb"] .reverb-presets {
      gap: 7px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .reverb-presets button {
      min-height: 54px !important;
      padding: 9px 11px !important;
      gap: 3px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .reverb-controls {
      gap: 8px !important;
      padding: 11px 13px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .reverb-controls label {
      gap: 8px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .spectrum-card {
      gap: 8px !important;
      padding: 10px 12px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .spectrum-mode-grid button {
      min-height: 32px !important;
      padding-block: 6px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .spectrum-controls {
      gap: 8px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .action-strip--reverb button {
      min-height: 36px !important;
    }
  }


  @media (max-height: 920px) and (min-width: 1200px) {
    .portrait-shell[data-studio-view="player"] .player-open-panels {
      max-height: min(33vh, 286px) !important;
      padding-bottom: 0 !important;
      scrollbar-width: thin;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--queue-mini {
      min-height: 108px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--assets-mini,
    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--lyrics-mini {
      min-height: 90px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-feature-rail {
      position: relative !important;
      z-index: 4 !important;
    }
  }


  @media (max-height: 920px) and (min-width: 1200px) {
    .portrait-shell[data-studio-view="reverb"] .studio-panel--reverb {
      overflow: auto !important;
      padding-bottom: 18px !important;
      gap: 10px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .reverb-presets {
      gap: 9px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .reverb-presets button {
      min-height: 64px !important;
      padding: 12px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .reverb-controls {
      padding: 14px !important;
      gap: 12px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .spectrum-card {
      padding: 12px !important;
      gap: 10px !important;
    }

    .portrait-shell[data-studio-view="reverb"] .spectrum-mode-grid button {
      min-height: 34px !important;
      padding-block: 8px !important;
    }
  }


  @media (max-height: 920px) and (min-width: 1200px) {
    .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters {
      overflow: auto !important;
      gap: 10px !important;
      padding-bottom: 18px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-timeline {
      min-height: 96px !important;
      padding: 14px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-list {
      max-height: min(34vh, 300px) !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-row {
      min-height: 56px !important;
      padding: 10px 12px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-inspector,
    .portrait-shell[data-studio-view="chapters"] .chapter-loop-card,
    .portrait-shell[data-studio-view="chapters"] .chapter-editor {
      padding: 12px !important;
      border-radius: 16px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-editor input {
      min-height: 36px !important;
      padding-block: 8px !important;
    }
  }



  /* Real Brave 900px chapter fit: keep the whole editor reachable without looking clipped. */
  @media (max-height: 920px) and (min-width: 1200px) {
    .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters {
      grid-template-columns: minmax(0, 1fr) minmax(245px, 315px) !important;
      grid-template-rows: auto auto auto minmax(92px, auto) minmax(112px, auto) minmax(118px, auto) !important;
      row-gap: 8px !important;
      column-gap: 12px !important;
      padding: 12px !important;
      align-content: start !important;
      overflow: auto !important;
    }

    .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .panel-heading {
      min-height: 0 !important;
      padding-bottom: 2px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .studio-panel--chapters > .chapter-status {
      margin: -2px 0 0 !important;
      line-height: 1.2 !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-timeline {
      min-height: 58px !important;
      padding: 9px 10px !important;
      border-radius: 15px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-timeline__track {
      height: 20px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-timeline__mark {
      height: 24px !important;
      width: 4px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-timeline__mark.is-active {
      width: 9px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-list {
      max-height: min(46vh, 360px) !important;
      gap: 7px !important;
      padding: 10px !important;
      border-radius: 18px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-row {
      min-height: 50px !important;
      padding: 8px 10px !important;
      border-radius: 13px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-row__main {
      grid-template-columns: 42px minmax(0, 1fr) !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-row strong {
      font-size: 11px !important;
      line-height: 1.18 !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-row small,
    .portrait-shell[data-studio-view="chapters"] .chapter-row time {
      font-size: 9px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-inspector,
    .portrait-shell[data-studio-view="chapters"] .chapter-loop-card,
    .portrait-shell[data-studio-view="chapters"] .chapter-editor {
      gap: 6px !important;
      padding: 9px 10px !important;
      border-radius: 15px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__header,
    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__empty {
      gap: 3px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__header strong,
    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__empty strong {
      font-size: 12px !important;
      line-height: 1.15 !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__header small,
    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__empty p {
      font-size: 9px !important;
      line-height: 1.2 !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__meta {
      gap: 5px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__meta span {
      padding: 5px 6px !important;
      font-size: 10px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__meta b {
      font-size: 8px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__actions,
    .portrait-shell[data-studio-view="chapters"] .chapter-loop-actions,
    .portrait-shell[data-studio-view="chapters"] .chapter-loop-custom {
      gap: 5px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__actions .primary-button,
    .portrait-shell[data-studio-view="chapters"] .chapter-inspector__actions .ghost-button,
    .portrait-shell[data-studio-view="chapters"] .chapter-loop-card button,
    .portrait-shell[data-studio-view="chapters"] .chapter-loop-card .ghost-button,
    .portrait-shell[data-studio-view="chapters"] .chapter-loop-card .primary-button,
    .portrait-shell[data-studio-view="chapters"] .chapter-editor__actions .primary-button,
    .portrait-shell[data-studio-view="chapters"] .chapter-editor__actions .ghost-button {
      min-height: 28px !important;
      padding: 6px 7px !important;
      font-size: 9px !important;
      border-radius: 10px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-loop-card__header strong,
    .portrait-shell[data-studio-view="chapters"] .chapter-loop-picks {
      font-size: 9px !important;
      line-height: 1.18 !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-editor {
      max-height: 132px !important;
      overflow: auto !important;
      scrollbar-width: thin;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-editor label {
      gap: 3px !important;
      font-size: 9px !important;
      line-height: 1.1 !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-editor input {
      min-height: 28px !important;
      padding: 6px 8px !important;
      font-size: 10px !important;
      border-radius: 10px !important;
    }

    .portrait-shell[data-studio-view="chapters"] .chapter-editor__actions {
      gap: 6px !important;
    }
  }



  /* Real Brave 900px player right rail: keep Discord preview and open panels separated. */
  @media (max-height: 920px) and (min-width: 1200px) {
    .portrait-shell[data-studio-view="player"] .player-open-panels {
      top: clamp(392px, 47vh, 410px) !important;
      width: min(270px, 20vw) !important;
      max-height: min(24vh, 214px) !important;
      gap: 10px !important;
      overflow: hidden auto !important;
      z-index: 3 !important;
      padding-right: 4px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card {
      padding: 12px !important;
      min-height: 0 !important;
      border-radius: 16px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--queue-mini {
      min-height: 80px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--assets-mini,
    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card--lyrics-mini {
      min-height: 68px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card__header,
    .portrait-shell[data-studio-view="player"] .player-open-panels .showcase-card strong {
      font-size: 11px !important;
      line-height: 1.15 !important;
    }

    .portrait-shell[data-studio-view="player"] .player-open-panels .queue-mini-row,
    .portrait-shell[data-studio-view="player"] .player-open-panels .lyrics-mini-line,
    .portrait-shell[data-studio-view="player"] .player-open-panels small {
      font-size: 9px !important;
      line-height: 1.2 !important;
    }
  }

  /* Desktop composition reset: use the browser width, keep compact visualizers square,
     and temporarily remove the auxiliary player side rails. */
  @media (min-width: 1200px) {
    .portrait-drawer {
      left: clamp(10px, 1vw, 18px) !important;
      right: clamp(10px, 1vw, 18px) !important;
      top: 8px !important;
      bottom: 64px !important;
      width: auto !important;
      max-width: none !important;
      transform: none !important;
    }

    .studio-grid {
      width: 100% !important;
      max-width: none !important;
      min-width: 0 !important;
    }

    .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-grid {
      grid-template-columns: minmax(230px, 280px) minmax(0, 1fr) !important;
      gap: 14px !important;
      overflow: hidden !important;
    }

    .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player {
      display: grid !important;
      grid-template-rows: auto auto !important;
      justify-items: center !important;
      align-content: start !important;
      gap: 12px !important;
      width: 100% !important;
      max-width: 280px !important;
      padding: 14px !important;
      overflow: hidden !important;
    }

    .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .ambient-orbs {
      display: none !important;
    }

    .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .disc-wrap {
      width: min(210px, 100%) !important;
      aspect-ratio: 1 / 1 !important;
      place-self: center !important;
      margin: 0 auto !important;
      overflow: hidden !important;
      flex: 0 0 auto !important;
    }

    .portrait-shell:not([data-studio-view="player"]):not([data-studio-view="portraits"]) .studio-panel--player .track-copy {
      width: 100% !important;
      min-width: 0 !important;
      justify-self: stretch !important;
      margin: 0 !important;
    }

    .portrait-player-disc--compact {
      --spectrum-canvas-inset-compact: 4%;
      --spectrum-halo-inset-compact: 2%;
      --spectrum-artwork-size-compact: 52%;
      --spectrum-canvas-inset: var(--spectrum-canvas-inset-compact);
      --spectrum-halo-inset: var(--spectrum-halo-inset-compact);
      --spectrum-halo-near-blur: 4px;
      --spectrum-halo-far-blur: 10px;
    }

    .portrait-player-disc--compact .spectrum-canvas {
      inset: var(--spectrum-canvas-inset-compact);
      width: calc(100% - var(--spectrum-canvas-inset-compact) - var(--spectrum-canvas-inset-compact));
      height: calc(100% - var(--spectrum-canvas-inset-compact) - var(--spectrum-canvas-inset-compact));
      aspect-ratio: 1 / 1;
      margin: 0;
      transform: none;
      border-radius: 50%;
      clip-path: circle(50% at 50% 50%);
      background: transparent;
    }

    .portrait-player-disc--compact .spectrum-glow {
      inset: var(--spectrum-halo-inset-compact);
      z-index: 1;
    }

    .portrait-player-disc--compact .disc-image {
      position: absolute;
      inset: 50% auto auto 50%;
      z-index: 3;
      width: var(--spectrum-artwork-size-compact);
      height: var(--spectrum-artwork-size-compact);
      max-width: var(--spectrum-artwork-size-compact);
      translate: -50% -50%;
      border: 3px solid color-mix(in srgb, var(--portrait-accent) 30%, rgba(255,255,255,.14));
      box-shadow: 0 0 18px color-mix(in srgb, var(--portrait-accent) 24%, transparent);
    }

    .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics {
      grid-template-columns: minmax(0, 1fr) minmax(300px, 370px) !important;
      width: 100% !important;
      min-width: 0 !important;
      max-width: none !important;
      overflow: hidden !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer {
      width: 100% !important;
      min-width: 0 !important;
      max-width: none !important;
      padding-inline: clamp(28px, 3.2vw, 64px) !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-line {
      width: 100% !important;
      max-width: none !important;
      min-width: 0 !important;
      overflow: visible !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-line span,
    .portrait-shell[data-studio-view="lyrics"] .lyrics-line--plain {
      max-width: 100% !important;
      overflow: visible !important;
      text-overflow: clip !important;
      white-space: normal !important;
      overflow-wrap: anywhere !important;
      word-break: normal !important;
    }

    .portrait-shell[data-studio-view="portraits"] .studio-grid {
      grid-template-columns: minmax(0, 1280px) !important;
      justify-content: center !important;
      align-content: center !important;
      overflow: hidden auto !important;
    }

    .portrait-shell[data-studio-view="portraits"] .studio-panel--player {
      width: 100% !important;
      max-width: 1280px !important;
      min-height: clamp(520px, 67vh, 720px) !important;
      grid-template-columns: minmax(340px, .88fr) minmax(480px, 1.12fr) !important;
      grid-template-rows: auto minmax(330px, 1fr) auto !important;
      gap: 18px 32px !important;
      align-content: center !important;
      align-items: center !important;
      padding: clamp(22px, 2.2vw, 34px) !important;
      overflow: hidden !important;
    }

    .portrait-shell[data-studio-view="portraits"] .discord-preview {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      margin: 0 !important;
      transform: none !important;
    }

    .portrait-shell[data-studio-view="portraits"] .disc-wrap {
      width: min(360px, 100%) !important;
      aspect-ratio: 1 / 1 !important;
      place-self: center !important;
      margin: 0 auto !important;
      overflow: hidden !important;
    }

    .portrait-shell[data-studio-view="portraits"] .assignment-card {
      align-self: stretch !important;
      width: 100% !important;
      min-width: 0 !important;
      max-height: min(62vh, 640px) !important;
    }

    /* Hidden for now at the user's request; these can return as opt-in widgets later. */
    .portrait-shell[data-studio-view="player"] .player-showcase,
    .portrait-shell[data-studio-view="player"] .discord-preview,
    .portrait-shell[data-studio-view="player"] .player-open-panels {
      display: none !important;
    }
  }

  /* Keep the desktop drawer and every studio inside the visible browser frame. */
  @media (min-width: 1200px) {
    .portrait-drawer {
      display: grid !important;
      grid-template-rows: auto auto minmax(0, 1fr) !important;
    }

    .studio-grid {
      height: auto !important;
      min-height: 0 !important;
      overflow: hidden !important;
    }

    .portrait-shell[data-studio-view="player"] .studio-panel--player {
      height: 100% !important;
      min-height: 0 !important;
      grid-template-rows: minmax(290px, 1fr) auto auto auto auto auto !important;
      gap: 8px !important;
      padding: 16px 24px 14px !important;
    }

    .portrait-shell[data-studio-view="player"] .disc-wrap {
      width: min(350px, 36vh, 32vw) !important;
      margin-top: 0 !important;
      transform: none !important;
    }

    .portrait-shell[data-studio-view="player"] .track-copy,
    .portrait-shell[data-studio-view="player"] .player-timeline,
    .portrait-shell[data-studio-view="player"] .transport-row--icons,
    .portrait-shell[data-studio-view="player"] .player-now-bar,
    .portrait-shell[data-studio-view="player"] .player-feature-rail {
      margin-top: 0 !important;
    }

    .portrait-shell[data-studio-view="player"] .player-now-bar {
      min-height: 58px !important;
      padding-block: 7px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-feature-rail {
      width: min(1180px, 80vw) !important;
      grid-template-columns: repeat(6, minmax(0, 1fr)) !important;
    }

    .portrait-shell[data-studio-view="player"] .player-feature-rail article {
      min-height: 52px !important;
      padding: 7px 9px !important;
      grid-template-columns: 32px minmax(0, 1fr) !important;
      gap: 7px !important;
    }

    .portrait-shell[data-studio-view="player"] .feature-icon {
      width: 30px !important;
      height: 30px !important;
      border-radius: 11px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-feature-rail b {
      font-size: 10px !important;
    }

    .portrait-shell[data-studio-view="player"] .player-feature-rail small {
      font-size: 9px !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics {
      height: 100% !important;
      min-height: 0 !important;
      max-height: 100% !important;
      grid-template-rows: auto auto auto minmax(0, 1fr) auto !important;
      align-content: stretch !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .studio-panel--lyrics > .panel-heading {
      grid-column: 1 / -1 !important;
      grid-row: 1 !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-viewer {
      grid-column: 1 !important;
      grid-row: 2 / 6 !important;
      height: 100% !important;
      min-height: 0 !important;
      max-height: none !important;
      grid-auto-rows: max-content !important;
      align-content: start !important;
      gap: 14px !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-line {
      height: auto !important;
      min-height: max-content !important;
      grid-template-rows: auto auto !important;
      align-content: start !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-line span {
      display: block !important;
      font-size: clamp(28px, 3vw, 46px) !important;
      line-height: 1.16 !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-status {
      grid-column: 2 !important;
      grid-row: 2 !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-source-row {
      grid-column: 2 !important;
      grid-row: 3 !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-results {
      grid-column: 2 !important;
      grid-row: 4 !important;
      min-height: 0 !important;
      max-height: none !important;
      overflow: hidden auto !important;
    }

    .portrait-shell[data-studio-view="lyrics"] .lyrics-manual-card {
      grid-column: 2 !important;
      grid-row: 5 !important;
      align-self: end !important;
    }
  }

  /* Experience controls: premium rail replaces the old capsule navigation. */
  .studio-casillas--feature {
    width: min(1420px, calc(100vw - 88px)) !important;
    margin: 8px auto 10px !important;
    display: grid !important;
    grid-template-columns: repeat(8, minmax(0, 1fr)) !important;
    gap: 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 24%, rgba(255,255,255,.12)) !important;
    border-radius: 18px !important;
    background: rgba(7, 10, 20, .86) !important;
    box-shadow: 0 18px 42px rgba(0,0,0,.28), inset 0 1px rgba(255,255,255,.05) !important;
  }

  .studio-casillas--feature button {
    min-width: 0 !important;
    min-height: 58px !important;
    display: grid !important;
    grid-template-columns: 34px minmax(0, 1fr) !important;
    align-items: center !important;
    gap: 9px !important;
    padding: 8px 10px !important;
    border: 0 !important;
    border-right: 1px solid rgba(255,255,255,.08) !important;
    border-radius: 0 !important;
    background: transparent !important;
    color: var(--portrait-muted) !important;
    text-align: left !important;
  }

  .studio-casillas--feature button:last-child { border-right: 0 !important; }
  .studio-casillas--feature button > span:last-child { min-width: 0; display: grid; gap: 2px; }
  .studio-casillas--feature button b { color: var(--portrait-text); font-size: 11px; white-space: nowrap; }
  .studio-casillas--feature button small { overflow: hidden; color: var(--portrait-muted); font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
  .studio-casillas--feature button .feature-icon {
    width: 32px !important;
    height: 32px !important;
    display: grid !important;
    place-items: center !important;
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 35%, transparent) !important;
    border-radius: 11px !important;
    color: var(--portrait-accent) !important;
    background: color-mix(in srgb, var(--portrait-accent) 12%, #0b1020) !important;
  }

  .studio-casillas--feature button.is-active {
    background: linear-gradient(135deg, color-mix(in srgb, var(--portrait-accent) 24%, transparent), color-mix(in srgb, var(--portrait-accent-2, var(--portrait-accent)) 13%, transparent)) !important;
    box-shadow: inset 0 -2px var(--portrait-accent) !important;
  }

  .studio-casillas--feature button.is-active .feature-icon,
  .brand-icon {
    color: #061018 !important;
    background: linear-gradient(135deg, var(--portrait-accent), var(--portrait-accent-2, var(--portrait-accent))) !important;
    box-shadow: 0 0 22px color-mix(in srgb, var(--portrait-accent) 48%, transparent) !important;
  }

  /* Timeline is a real seek control. Chapter markers only exist when chapters do. */
  .player-timeline__bar {
    appearance: none !important;
    position: relative !important;
    display: block !important;
    width: 100% !important;
    min-width: 0 !important;
    height: 18px !important;
    padding: 0 !important;
    border: 0 !important;
    border-radius: 999px !important;
    background: transparent !important;
    cursor: pointer !important;
  }

  .player-timeline__bar::before {
    content: "";
    position: absolute;
    inset: 7px 0;
    border-radius: 999px;
    background: rgba(255,255,255,.15);
  }

  .player-timeline__input {
    appearance: none;
    position: absolute;
    z-index: 2;
    inset: 0;
    width: 100%;
    height: 18px;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  .player-timeline__input::-webkit-slider-runnable-track {
    height: 18px;
    background: transparent;
  }

  .player-timeline__input::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    margin-top: 1px;
    border: 2px solid rgba(255,255,255,.92);
    border-radius: 50%;
    background: var(--portrait-accent);
    box-shadow: 0 0 0 4px var(--portrait-accent-soft), 0 0 18px var(--portrait-accent-soft);
    opacity: 0;
    transform: scale(.72);
    transition: opacity .15s ease, transform .15s ease;
  }

  .player-timeline__bar:hover .player-timeline__input::-webkit-slider-thumb,
  .player-timeline__input:focus-visible::-webkit-slider-thumb,
  .player-timeline__input:active::-webkit-slider-thumb {
    opacity: 1;
    transform: scale(1);
  }

  .player-timeline__input:focus-visible {
    outline: 2px solid color-mix(in srgb, var(--portrait-accent) 72%, white);
    outline-offset: 4px;
    border-radius: 999px;
  }

  .player-timeline__fill {
    z-index: 1 !important;
    background: linear-gradient(90deg, var(--portrait-accent), var(--portrait-accent-2, var(--portrait-accent))) !important;
    box-shadow: 0 0 15px color-mix(in srgb, var(--portrait-accent) 55%, transparent) !important;
    pointer-events: none !important;
  }

  .player-timeline__thumb {
    position: absolute;
    z-index: 4;
    top: 50%;
    left: 0;
    width: 14px;
    height: 14px;
    transform: translate(-50%, -50%) scale(.72);
    border: 2px solid rgba(255,255,255,.9);
    border-radius: 50%;
    background: var(--portrait-accent);
    box-shadow: 0 0 0 4px var(--portrait-accent-soft), 0 0 18px var(--portrait-accent-soft);
    opacity: 0;
    pointer-events: none;
    transition: opacity .15s ease, transform .15s ease;
  }

  .player-timeline__bar:hover .player-timeline__thumb,
  .player-timeline__bar:focus-visible .player-timeline__thumb,
  .player-timeline__bar.is-dragging .player-timeline__thumb {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }

  .player-timeline__bar:hover::before,
  .player-timeline__bar.is-dragging::before {
    inset-block: 6px;
    background: rgba(255,255,255,.2);
  }

  .player-timeline__ticks button {
    appearance: none;
    position: absolute;
    z-index: 3;
    top: 1px;
    width: 3px;
    height: 16px;
    padding: 0;
    transform: translateX(-50%);
    border: 0;
    border-radius: 3px;
    background: color-mix(in srgb, var(--portrait-accent-2, #7dd3fc) 72%, white);
    box-shadow: 0 0 8px color-mix(in srgb, var(--portrait-accent) 45%, transparent);
    cursor: pointer;
    pointer-events: auto;
  }

  .player-timeline__ticks button:hover { width: 6px; background: white; }

  /* Functional now-playing status bar. */
  .player-now-bar {
    grid-template-columns: 48px minmax(170px, 1fr) 38px repeat(3, minmax(94px, .55fr)) minmax(170px, .8fr) !important;
  }

  .player-now-volume {
    display: grid !important;
    grid-template-columns: auto minmax(80px, 1fr) 34px !important;
    align-items: center !important;
    gap: 8px !important;
    min-width: 0 !important;
  }

  .player-now-volume input {
    appearance: none;
    width: 100%;
    height: 6px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: linear-gradient(90deg,
      var(--portrait-accent) 0 var(--range-progress, 100%),
      rgba(255,255,255,.18) var(--range-progress, 100%) 100%);
    box-shadow: inset 0 1px 2px rgba(0,0,0,.5), 0 0 10px var(--portrait-accent-soft);
    cursor: pointer;
  }
  .player-now-volume input::-webkit-slider-runnable-track {
    height: 6px;
    border-radius: 999px;
    background: transparent;
  }
  .player-now-volume input::-webkit-slider-thumb {
    appearance: none;
    width: 14px;
    height: 14px;
    margin-top: -4px;
    border: 2px solid rgba(255,255,255,.88);
    border-radius: 50%;
    background: var(--portrait-accent);
    box-shadow: 0 0 0 3px var(--portrait-accent-soft), 0 2px 8px rgba(0,0,0,.5);
  }
  .player-now-volume span { color: var(--portrait-muted); font-size: 9px; text-align: right; }

  .portrait-random-card,
  .presence-random-card {
    display: grid;
    gap: 9px;
    padding: 13px;
    border: 1px solid color-mix(in srgb, var(--portrait-accent) 25%, rgba(255,255,255,.1));
    border-radius: 15px;
    background: rgba(4,7,15,.52);
  }

  .setting-toggle-line {
    min-width: 0;
    display: flex !important;
    align-items: center !important;
    gap: 9px !important;
    color: var(--portrait-text) !important;
    font-size: 11px !important;
  }

  .setting-toggle-line input { accent-color: var(--portrait-accent); }
  .portrait-random-card small,
  .presence-random-card small { color: var(--portrait-muted); line-height: 1.4; }
  .presence-random-card textarea { min-height: 92px; resize: vertical; }
  .theme-card select { width: 100%; min-height: 36px; }
  .fixed-reverb-line { margin: 0 0 10px; }

  /* The asset picker owns the viewport and cannot inherit studio stacking. */
  .asset-modal {
    position: fixed !important;
    inset: 0 !important;
    z-index: 2147483646 !important;
    display: grid !important;
    place-items: center !important;
    padding: clamp(18px, 4vw, 64px) !important;
    overflow: hidden !important;
    isolation: isolate !important;
    background: rgba(2, 3, 9, .82) !important;
    backdrop-filter: blur(18px) saturate(.75) !important;
  }

  .asset-modal__panel {
    position: relative !important;
    z-index: 2 !important;
    width: min(1180px, 94vw) !important;
    max-height: min(820px, 88vh) !important;
    overflow: hidden !important;
    background: #080a10 !important;
    box-shadow: 0 30px 100px rgba(0,0,0,.72), 0 0 0 1px color-mix(in srgb, var(--portrait-accent) 25%, transparent) !important;
  }

  .asset-grid { min-height: 0 !important; overflow: hidden auto !important; overscroll-behavior: contain; }

  /* Selectable ambient systems. */
  .portrait-shell[data-background-mode="minimal"] .ambient-orbs { display: none !important; }
  .portrait-shell[data-background-mode="aurora"] .ambient-orb { border-radius: 48% 52% 62% 38% !important; filter: blur(34px) !important; opacity: .34 !important; animation-duration: 12s !important; }
  .portrait-shell[data-background-mode="waves"] .ambient-orb { width: 38vw !important; height: 8vw !important; border-radius: 50% !important; filter: blur(30px) !important; opacity: .22 !important; }
  .portrait-shell[data-background-mode="particles"] .ambient-orb { width: 28px !important; height: 28px !important; filter: blur(4px) !important; opacity: .65 !important; box-shadow: 0 0 28px var(--portrait-accent) !important; }

  .disc-wrap,
  .disc-orbit,
  .disc-progress {
    border-color: color-mix(in srgb, var(--portrait-accent) 76%, transparent) !important;
    box-shadow: 0 0 34px color-mix(in srgb, var(--portrait-accent) 42%, transparent) !important;
  }

  .disc-progress { z-index: 4; }

  .play-button,
  .primary-button,
  .player-now-pill--accent {
    background: linear-gradient(135deg, var(--portrait-accent), var(--portrait-accent-2, var(--portrait-accent))) !important;
    border-color: color-mix(in srgb, var(--portrait-accent) 70%, white) !important;
    box-shadow: 0 0 25px color-mix(in srgb, var(--portrait-accent) 38%, transparent) !important;
  }

  /* Theme presets own every player glow; legacy pink/cyan art direction must not leak through. */
  .portrait-shell[data-studio-view="player"] .studio-panel--player {
    background:
      radial-gradient(circle at 18% 28%, color-mix(in srgb, var(--portrait-accent) 22%, transparent), transparent 32%),
      radial-gradient(circle at 78% 30%, color-mix(in srgb, var(--portrait-accent-2, var(--portrait-accent)) 20%, transparent), transparent 35%),
      radial-gradient(circle at 50% 40%, rgba(255,255,255,.045), transparent 34%),
      linear-gradient(180deg, rgba(8, 11, 26, .72), rgba(2, 5, 12, .93)) !important;
  }

  .portrait-shell[data-studio-view="player"] .studio-panel--player::after {
    background:
      radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--portrait-accent) 11%, transparent), transparent 22%),
      radial-gradient(circle at 55% 40%, color-mix(in srgb, var(--portrait-accent-2, var(--portrait-accent)) 11%, transparent), transparent 28%),
      linear-gradient(180deg, transparent 0 54%, rgba(0,0,0,.32) 74%, rgba(0,0,0,.68)) !important;
  }

  .portrait-shell[data-studio-view="player"] .disc-wrap {
    background:
      radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--portrait-accent) 12%, transparent), transparent 58%),
      radial-gradient(circle at 50% 50%, rgba(255,255,255,.09), rgba(0,0,0,.18) 42%, rgba(0,0,0,.72) 100%) !important;
  }

  .portrait-shell[data-studio-view="player"] .ambient-orb--two {
    background: radial-gradient(circle at 34% 28%, rgba(255,255,255,.34), transparent 0 18%, color-mix(in srgb, var(--portrait-accent-2, var(--portrait-accent)) 52%, transparent) 19%, transparent 70%) !important;
  }

  .portrait-shell[data-studio-view="player"] .ambient-orb--five {
    background: radial-gradient(circle at 34% 28%, rgba(255,255,255,.34), transparent 0 18%, color-mix(in srgb, var(--portrait-accent-2, var(--portrait-accent)) 48%, transparent) 19%, transparent 70%) !important;
  }

  @media (max-width: 1180px) {
    .studio-casillas--feature button small { display: none; }
    .studio-casillas--feature button { grid-template-columns: 28px minmax(0, 1fr) !important; padding-inline: 7px !important; }
    .studio-casillas--feature button .feature-icon { width: 27px !important; height: 27px !important; }
    .player-now-bar { grid-template-columns: 42px minmax(130px, 1fr) 34px repeat(3, 78px) minmax(120px, .8fr) !important; }
  }

  @media (max-width: 760px) {
    .studio-casillas--feature {
      width: calc(100vw - 24px) !important;
      grid-template-columns: repeat(8, minmax(72px, 1fr)) !important;
      justify-content: start !important;
      overflow-x: auto !important;
      overscroll-behavior-inline: contain;
      scrollbar-width: thin;
    }

    .studio-casillas--feature button {
      grid-template-columns: 1fr !important;
      justify-items: center !important;
      padding-inline: 7px !important;
    }

    .studio-casillas--feature button > span:last-child { display: none; }
  }

  .portrait-shell[data-studio-view="ambient"] .studio-panel--ambient {
    grid-template-columns: minmax(360px, 1.15fr) minmax(280px, .85fr);
    grid-template-rows: auto auto minmax(0, 1fr) auto;
    gap: 16px;
    overflow: hidden auto;
    background:
      radial-gradient(circle at 82% 8%, var(--portrait-accent-soft), transparent 38%),
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(255,255,255,.026));
  }

  .portrait-shell[data-studio-view="ambient"] .studio-panel--ambient > .panel-heading,
  .portrait-shell[data-studio-view="ambient"] .ambient-status,
  .portrait-shell[data-studio-view="ambient"] .ambient-note {
    grid-column: 1 / -1;
  }

  .ambient-status {
    width: max-content;
    max-width: 100%;
    margin: 0;
    padding: 8px 12px;
    color: var(--portrait-muted);
    border: 1px solid var(--portrait-border);
    border-radius: 999px;
    background: rgba(0,0,0,.24);
  }

  .ambient-presets {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    align-content: start;
  }

  .ambient-presets button {
    min-height: 82px;
    display: grid;
    gap: 5px;
    padding: 14px;
    text-align: left;
    color: var(--portrait-text);
    border: 1px solid var(--portrait-border);
    border-radius: 16px;
    background: rgba(255,255,255,.045);
  }

  .ambient-presets button span,
  .ambient-note { color: var(--portrait-muted); }
  .ambient-presets button.is-active {
    border-color: var(--portrait-accent);
    background: var(--portrait-accent-soft);
  }

  .ambient-controls {
    display: grid;
    gap: 14px;
    align-content: start;
    padding: 18px;
    border: 1px solid var(--portrait-border);
    border-radius: 18px;
    background: rgba(0,0,0,.2);
  }

  .ambient-controls > label:not(.setting-toggle-line) {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px;
    color: var(--portrait-muted);
  }

  .ambient-controls select,
  .ambient-controls input[type="range"] { grid-column: 1 / -1; width: 100%; }
  .ambient-note { margin: 0; }

  @media (max-width: 760px) {
    .portrait-shell[data-studio-view="ambient"] .studio-panel--ambient { grid-template-columns: 1fr; }
    .portrait-shell[data-studio-view="ambient"] .ambient-presets,
    .portrait-shell[data-studio-view="ambient"] .ambient-controls { grid-column: 1; }
    .ambient-presets { grid-template-columns: 1fr; }
  }

  .lyrics-recognition:empty { display: none; }
  .lyrics-recognition-match,
  .lyrics-recognition-alias {
    display: grid;
    gap: 8px;
    padding: 14px;
    border: 1px solid var(--portrait-accent);
    border-radius: 16px;
    background: var(--portrait-accent-soft);
  }
  .lyrics-recognition-match > span,
  .lyrics-recognition-match > small,
  .lyrics-recognition-alias > small { color: var(--portrait-muted); }

  /* Visibility contract must win over late layout rules using display: grid !important. */
  .portrait-drawer[hidden],
  .portrait-page-backdrop[hidden],
  .asset-modal[hidden] {
    display: none !important;
    pointer-events: none !important;
  }

`;
