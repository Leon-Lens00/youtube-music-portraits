export const discordPortalCropperStyles = `
  :host {
    --ymp-bg: #1e1f22;
    --ymp-surface: #2b2d31;
    --ymp-surface-raised: #313338;
    --ymp-control: #1e1f22;
    --ymp-border: #3f4147;
    --ymp-text: #f2f3f5;
    --ymp-muted: #b5bac1;
    --ymp-subtle: #949ba4;
    --ymp-blurple: #5865f2;
    --ymp-blurple-hover: #4752c4;
    --ymp-green: #23a55a;
    color: var(--ymp-text);
    font-family: Inter, Roboto, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }

  *, *::before, *::after { box-sizing: border-box; }
  button, input { font: inherit; }
  h2, h3, p { margin: 0; }

  .backdrop {
    position: fixed;
    z-index: 2147483647;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 24px;
    background: rgba(0, 0, 0, 0.72);
    backdrop-filter: blur(6px);
  }

  .dialog {
    width: min(980px, 100%);
    max-height: min(820px, calc(100vh - 48px));
    overflow: hidden;
    background: var(--ymp-surface);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    box-shadow: 0 24px 80px rgba(0, 0, 0, 0.62);
  }

  .header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    padding: 24px 28px 20px;
    background: var(--ymp-surface-raised);
    border-bottom: 1px solid var(--ymp-border);
  }

  .header-copy { min-width: 0; }

  .eyebrow {
    display: block;
    margin-bottom: 8px;
    color: var(--ymp-subtle);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .title-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  h2 {
    font-size: 22px;
    font-weight: 700;
    line-height: 1.25;
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 5px 9px;
    color: #c7f7d8;
    background: rgba(35, 165, 90, 0.14);
    border: 1px solid rgba(35, 165, 90, 0.38);
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
  }

  .status-pill::before {
    width: 7px;
    height: 7px;
    background: var(--ymp-green);
    border-radius: 50%;
    content: "";
  }

  .subtitle {
    max-width: 620px;
    margin-top: 8px;
    color: var(--ymp-muted);
    font-size: 13px;
    line-height: 1.45;
  }

  .close {
    flex: 0 0 auto;
    padding: 8px 11px;
    color: var(--ymp-muted);
    background: transparent;
    border: 1px solid var(--ymp-border);
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
  }

  .body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 290px;
    gap: 24px;
    max-height: calc(100vh - 212px);
    overflow: auto;
    padding: 24px 28px;
  }

  .workspace { min-width: 0; }

  .workspace-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-width: 0;
    margin-bottom: 10px;
    color: var(--ymp-muted);
    font-size: 12px;
  }

  .source-name {
    overflow: hidden;
    color: var(--ymp-text);
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .source-size { flex: 0 0 auto; color: var(--ymp-subtle); }

  .stage-shell {
    position: relative;
    display: grid;
    place-items: center;
    width: 100%;
    justify-self: center;
    aspect-ratio: 1;
    overflow: hidden;
    background: var(--ymp-control);
    border: 1px solid var(--ymp-border);
    border-radius: 8px;
    cursor: grab;
    touch-action: none;
    user-select: none;
  }

  .stage-shell[data-dragging="true"] { cursor: grabbing; }

  .stage {
    display: block;
    width: 100%;
    height: 100%;
  }

  .crop-guides {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(to right, transparent 33.25%, rgba(255,255,255,.2) 33.25%, rgba(255,255,255,.2) 33.45%, transparent 33.45%, transparent 66.55%, rgba(255,255,255,.2) 66.55%, rgba(255,255,255,.2) 66.75%, transparent 66.75%),
      linear-gradient(to bottom, transparent 33.25%, rgba(255,255,255,.2) 33.25%, rgba(255,255,255,.2) 33.45%, transparent 33.45%, transparent 66.55%, rgba(255,255,255,.2) 66.55%, rgba(255,255,255,.2) 66.75%, transparent 66.75%);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.65);
    border-radius: 7px;
  }

  .stage-hint {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 10px;
    color: var(--ymp-subtle);
    font-size: 12px;
  }

  .inspector {
    display: grid;
    align-content: start;
    gap: 14px;
  }

  .panel {
    padding: 16px;
    background: var(--ymp-surface-raised);
    border: 1px solid var(--ymp-border);
    border-radius: 8px;
  }

  .panel-title {
    display: block;
    margin-bottom: 12px;
    color: var(--ymp-text);
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .discord-preview {
    display: grid;
    grid-template-columns: 84px minmax(0, 1fr);
    gap: 12px;
    align-items: center;
    padding: 12px;
    background: var(--ymp-bg);
    border-radius: 8px;
  }

  .preview {
    display: block;
    width: 84px;
    height: 84px;
    border-radius: 8px;
    box-shadow: 0 0 0 1px rgba(255,255,255,.08);
  }

  .preview-copy { min-width: 0; }
  .preview-kicker { color: var(--ymp-muted); font-size: 10px; font-weight: 700; }
  .preview-title, .preview-detail {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .preview-title { margin-top: 4px; font-size: 12px; font-weight: 700; }
  .preview-detail { margin-top: 3px; color: var(--ymp-muted); font-size: 11px; }

  .control-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
    font-size: 13px;
    font-weight: 600;
  }

  output { color: #c9cdfb; font-variant-numeric: tabular-nums; }

  .range-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: 10px;
  }

  input[type="range"] { width: 100%; accent-color: var(--ymp-blurple); }

  .quick-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .compact-action, .reset {
    padding: 8px 10px;
    color: var(--ymp-muted);
    background: var(--ymp-control);
    border: 1px solid var(--ymp-border);
    border-radius: 6px;
    cursor: pointer;
    font-size: 11px;
    font-weight: 600;
  }

  .reset { width: 100%; margin-top: 8px; }

  .privacy-note {
    padding: 12px 14px;
    color: var(--ymp-muted);
    background: rgba(35, 165, 90, 0.08);
    border-left: 3px solid var(--ymp-green);
    border-radius: 4px;
    font-size: 11px;
    line-height: 1.45;
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    padding: 18px 28px;
    background: var(--ymp-surface-raised);
    border-top: 1px solid var(--ymp-border);
  }

  .footer-copy { color: var(--ymp-subtle); font-size: 11px; }
  .footer-actions { display: flex; align-items: center; gap: 10px; }

  button.action {
    padding: 10px 16px;
    color: #fff;
    border: 0;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
  }

  .ghost { color: var(--ymp-muted) !important; background: transparent; }
  .secondary { background: #4e5058; }
  .primary { background: var(--ymp-blurple); }
  .primary:hover { background: var(--ymp-blurple-hover); }
  .secondary:hover, .compact-action:hover, .reset:hover, .close:hover { background: #5d6069; color: #fff; }
  .ghost:hover { color: #fff !important; text-decoration: underline; }
  button:focus-visible, input:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }

  @media (max-width: 820px) {
    .backdrop { padding: 10px; }
    .dialog { max-height: calc(100vh - 20px); }
    .body { grid-template-columns: 1fr; max-height: calc(100vh - 206px); padding: 20px; }
    .inspector { grid-template-columns: 1fr 1fr; }
    .privacy-note { grid-column: 1 / -1; }
    .header, .footer { padding-left: 20px; padding-right: 20px; }
  }

  @media (max-height: 650px) {
    .dialog { max-height: calc(100vh - 28px); }
    .header { padding-top: 16px; padding-bottom: 12px; }
    .subtitle { display: none; }
    .body {
      max-height: calc(100vh - 164px);
      padding-top: 16px;
      padding-bottom: 16px;
    }
    .stage-shell { width: min(100%, 360px); }
    .stage-hint { margin-top: 8px; }
    .panel { padding: 12px; }
    .footer { padding-top: 12px; padding-bottom: 12px; }
  }

  @media (max-width: 560px) {
    .header { padding: 18px; }
    .title-row { align-items: flex-start; }
    .body { padding: 16px; }
    .inspector { grid-template-columns: 1fr; }
    .footer { align-items: stretch; flex-direction: column; }
    .footer-actions { display: grid; grid-template-columns: 1fr 1fr; }
    .primary { grid-column: 1 / -1; }
  }
`;
