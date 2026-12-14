import type { RecognitionMatch } from '@music-portraits/contracts';

const escapeHtml = (value: string): string => value.replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  "'": '&#39;',
  '"': '&quot;',
}[character] ?? character));

export const recognitionMatchMarkup = (match: RecognitionMatch): string => `
  <div class="lyrics-recognition-match" role="status">
    <span class="panel-eyebrow">Coincidencia provisional</span>
    <strong>${escapeHtml(match.title)}</strong>
    <span>${escapeHtml(match.artist)}${match.album ? ` · ${escapeHtml(match.album)}` : ''}</span>
    ${match.timecode ? `<small>AudD la ubico en ${escapeHtml(match.timecode)}</small>` : ''}
    <div class="chapter-editor__actions">
      <button class="primary-button" type="button" data-action="lyrics-confirm-recognition">Usar para buscar letras</button>
      <button class="ghost-button" type="button" data-action="lyrics-dismiss-recognition">Descartar</button>
    </div>
  </div>
`;
