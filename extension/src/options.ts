import {
  AppBackupSchema,
  PortraitAssignmentSchema,
  PortraitRuleSchema,
  type HistoryEntry,
  type NativeDiagnostic,
  type NativeStatus,
  type PortraitAssignment,
  type PortraitRule,
  type TrackSnapshot,
} from '@music-portraits/contracts';
import { diagnosticSummary } from './diagnostics/diagnostic-summary.js';

interface ExtensionState {
  ok: boolean;
  assignments: PortraitAssignment[];
  rules: PortraitRule[];
  history: HistoryEntry[];
  currentTrack?: TrackSnapshot;
  nativeStatus: NativeStatus;
  diagnostic: NativeDiagnostic;
  environment: {
    extensionId: string;
    version: string;
  };
  storage: StorageHealth;
}

interface StorageHealth {
  bytesInUse: number;
  quotaBytes: number;
  ratio: number;
  level: 'healthy' | 'warning' | 'danger';
}

const byId = <T extends HTMLElement>(id: string): T =>
  document.querySelector<T>(`#${id}`)!;

const portraitForm = byId<HTMLFormElement>('portrait-form');
const scopeInput = byId<HTMLSelectElement>('scope');
const keyInput = byId<HTMLInputElement>('key');
const imageUrlInput = byId<HTMLInputElement>('image-url');
const imageFileInput = byId<HTMLInputElement>('image-file');
const discordKindInput = byId<HTMLSelectElement>('discord-kind');
const discordValueInput = byId<HTMLInputElement>('discord-value');
const discordValueLabel = byId<HTMLElement>('discord-value-label');
const portraitMessage = byId<HTMLElement>('form-message');
const portraitList = byId<HTMLElement>('portrait-list');
const portraitCount = byId<HTMLElement>('portrait-count');
const connection = byId<HTMLElement>('connection-status');
const nowTitle = byId<HTMLElement>('now-playing-title');
const nowArtist = byId<HTMLElement>('now-playing-artist');
const quickActions = byId<HTMLElement>('quick-actions');
const spotifyForm = byId<HTMLFormElement>('spotify-form');
const spotifyUrl = byId<HTMLInputElement>('spotify-url');
const spotifyMessage = byId<HTMLElement>('spotify-message');

const ruleForm = byId<HTMLFormElement>('rule-form');
const ruleIdInput = byId<HTMLInputElement>('rule-id');
const ruleNameInput = byId<HTMLInputElement>('rule-name');
const ruleFieldInput = byId<HTMLSelectElement>('rule-field');
const ruleOperatorInput = byId<HTMLSelectElement>('rule-operator');
const ruleValueInput = byId<HTMLInputElement>('rule-value');
const rulePortraitInput = byId<HTMLSelectElement>('rule-portrait');
const ruleEnabledInput = byId<HTMLInputElement>('rule-enabled');
const ruleMessage = byId<HTMLElement>('rule-message');
const ruleList = byId<HTMLElement>('rule-list');
const ruleCount = byId<HTMLElement>('rule-count');

const historyList = byId<HTMLElement>('history-list');
const diagnosticResult = byId<HTMLElement>('diagnostic-result');
const installationList = byId<HTMLElement>('installation-list');
const exportBackupButton = byId<HTMLButtonElement>('export-backup');
const importBackupInput = byId<HTMLInputElement>('import-backup');
const backupMessage = byId<HTMLElement>('backup-message');
const storageHealthElement = byId<HTMLElement>('storage-health');
const checkImagesButton = byId<HTMLButtonElement>('check-images');
const pruneAssetsButton = byId<HTMLButtonElement>('prune-assets');
const imageCheckMessage = byId<HTMLElement>('image-check-message');

let assignments: PortraitAssignment[] = [];
let rules: PortraitRule[] = [];
let history: HistoryEntry[] = [];
let currentTrack: TrackSnapshot | undefined;
let localImageData = '';
let environment: ExtensionState['environment'] | undefined;
let brokenPortraits = new Set<string>();

const portraitIdentity = (assignment: PortraitAssignment): string =>
  `${assignment.scope}\u0000${assignment.key}`;

const statusLabels: Record<NativeStatus, string> = {
  disconnected: 'Discord desconectado',
  connecting: 'Conectando con Discord',
  connected: 'Discord conectado',
  error: 'Companion no disponible',
};

const escapeText = (value: string): string =>
  value.replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  })[character]!);

const setMessage = (element: HTMLElement, text: string, success = false): void => {
  element.textContent = text;
  element.dataset.success = String(success);
};

const renderConnection = (status: NativeStatus): void => {
  connection.textContent = statusLabels[status];
  connection.dataset.status = status;
};

const renderCurrentTrack = (): void => {
  if (!currentTrack) return;
  nowTitle.textContent = currentTrack.title;
  nowArtist.textContent = currentTrack.album
    ? `${currentTrack.artist} · ${currentTrack.album}`
    : currentTrack.artist;
  quickActions.hidden = false;
};

const renderPortraitOptions = (): void => {
  rulePortraitInput.innerHTML = assignments.length === 0
    ? '<option value="">Creá un portrait primero</option>'
    : assignments.map((assignment, index) =>
      `<option value="${index}">${escapeText(assignment.scope)} · ${escapeText(assignment.key)}</option>`,
    ).join('');
  rulePortraitInput.disabled = assignments.length === 0;
};

const renderPortraits = (): void => {
  portraitCount.textContent = String(assignments.length);
  if (assignments.length === 0) {
    portraitList.innerHTML = '<div class="empty">Todavía no guardaste ningún portrait.</div>';
    renderPortraitOptions();
    return;
  }

  portraitList.innerHTML = assignments.map((assignment, index) => {
    const imageStatus = brokenPortraits.has(portraitIdentity(assignment)) ? 'broken' : 'ok';
    return `
    <article class="portrait-item" data-image-status="${imageStatus}">
      <img src="${escapeText(assignment.imageUrl)}" alt="">
      <div class="portrait-item__copy">
        <strong>${escapeText(assignment.key)}</strong>
        <span>${escapeText(assignment.scope)} · ${escapeText(assignment.discordImage?.kind ?? 'solo local')}</span>
        ${imageStatus === 'broken' ? '<span>La imagen no responde</span>' : ''}
      </div>
      <div class="portrait-item__actions">
        <button type="button" data-action="edit" data-index="${index}">Editar</button>
        <button type="button" data-action="delete" data-index="${index}">Eliminar</button>
      </div>
    </article>
  `;
  }).join('');
  renderPortraitOptions();
};

const renderRules = (): void => {
  ruleCount.textContent = String(rules.length);
  if (rules.length === 0) {
    ruleList.innerHTML = '<div class="empty">No hay reglas automáticas.</div>';
    return;
  }

  ruleList.innerHTML = rules.map((rule, index) => `
    <article class="rule-item" data-enabled="${rule.enabled}">
      <div>
        <strong>${escapeText(rule.name)}</strong>
        <span>${escapeText(rule.field)} ${escapeText(rule.operator)} “${escapeText(rule.value)}â€ → ${escapeText(rule.portrait.key)}</span>
      </div>
      <div class="rule-item__actions">
        <button type="button" data-action="move-rule-up" data-index="${index}" ${index === 0 ? 'disabled' : ''}>Subir</button>
        <button type="button" data-action="move-rule-down" data-index="${index}" ${index === rules.length - 1 ? 'disabled' : ''}>Bajar</button>
        <button type="button" data-action="edit-rule" data-index="${index}">Editar</button>
        <button type="button" data-action="delete-rule" data-index="${index}">Eliminar</button>
      </div>
    </article>
  `).join('');
};

const renderHistory = (): void => {
  if (history.length === 0) {
    historyList.innerHTML = '<div class="empty">El historial aparecerá cuando reproduzcas música.</div>';
    return;
  }

  historyList.innerHTML = history.map((entry) => `
    <article class="history-item">
      ${entry.portraitImageUrl
        ? `<img src="${escapeText(entry.portraitImageUrl)}" alt="">`
        : '<div class="history-placeholder"></div>'}
      <div>
        <strong>${escapeText(entry.track.title)}</strong>
        <span>${escapeText(entry.track.artist)} · ${escapeText(entry.portraitSource ?? 'sin portrait')}</span>
        <time datetime="${escapeText(entry.playedAt)}">${new Date(entry.playedAt).toLocaleString()}</time>
      </div>
    </article>
  `).join('');
};

const renderDiagnostic = (diagnostic: NativeDiagnostic): void => {
  diagnosticResult.dataset.status = diagnostic.status;
  diagnosticResult.innerHTML = `
    <strong>${escapeText(diagnosticSummary(diagnostic))}</strong>
    <p>${diagnostic.checkedAt
      ? `Última comprobación: ${escapeText(new Date(diagnostic.checkedAt).toLocaleString())}`
      : 'Ejecutá la prueba para revisar el companion.'}</p>
  `;
};

const renderInstallation = (diagnostic: NativeDiagnostic): void => {
  const steps = [
    {
      label: 'Extensión cargada',
      detail: environment ? `v${environment.version} · ${environment.extensionId}` : 'Detectando…',
      complete: Boolean(environment),
    },
    {
      label: 'Companion registrado',
      detail: diagnostic.publisherMode ? `Modo ${diagnostic.publisherMode}` : 'Pendiente de diagnóstico',
      complete: Boolean(diagnostic.publisherMode),
    },
    {
      label: 'Application ID configurado',
      detail: diagnostic.publisherMode === 'discord' ? 'Configurado' : 'Modo preview',
      complete: diagnostic.publisherMode === 'discord',
    },
    {
      label: 'Discord disponible',
      detail: diagnostic.discordReady === true ? 'Listo para publicar' : 'No confirmado',
      complete: diagnostic.discordReady === true,
    },
  ];
  installationList.innerHTML = steps.map((step) => `
    <div class="installation-step" data-complete="${step.complete}">
      <strong>${escapeText(step.label)}</strong>
      <span>${escapeText(step.detail)}</span>
    </div>
  `).join('');
};

const formatMegabytes = (bytes: number): string => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

const renderStorage = (storage: StorageHealth): void => {
  const percentage = Math.min(storage.ratio * 100, 100);
  storageHealthElement.dataset.level = storage.level;
  storageHealthElement.innerHTML = `
    <div class="storage-meter" aria-label="Uso de almacenamiento">
      <span style="width: ${percentage.toFixed(1)}%"></span>
    </div>
    <p>${formatMegabytes(storage.bytesInUse)} de ${formatMegabytes(storage.quotaBytes)} usados (${percentage.toFixed(1)}%).</p>
  `;
};

const resetPortraitForm = (): void => {
  portraitForm.reset();
  scopeInput.value = 'track';
  discordKindInput.value = 'none';
  discordValueLabel.hidden = true;
  localImageData = '';
  setMessage(portraitMessage, '');
};

const fillPortraitForm = (assignment: PortraitAssignment): void => {
  scopeInput.value = assignment.scope;
  keyInput.value = assignment.key;
  imageUrlInput.value = assignment.imageUrl.startsWith('data:') ? '' : assignment.imageUrl;
  localImageData = assignment.imageUrl.startsWith('data:') ? assignment.imageUrl : '';
  discordKindInput.value = assignment.discordImage?.kind ?? 'none';
  discordValueInput.value = assignment.discordImage?.value ?? '';
  discordValueLabel.hidden = !assignment.discordImage;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const resetRuleForm = (): void => {
  ruleForm.reset();
  ruleIdInput.value = '';
  ruleEnabledInput.checked = true;
  setMessage(ruleMessage, '');
};

const fillRuleForm = (rule: PortraitRule): void => {
  ruleIdInput.value = rule.id;
  ruleNameInput.value = rule.name;
  ruleFieldInput.value = rule.field;
  ruleOperatorInput.value = rule.operator;
  ruleValueInput.value = rule.value;
  ruleEnabledInput.checked = rule.enabled;
  const portraitIndex = assignments.findIndex((assignment) =>
    assignment.scope === rule.portrait.scope && assignment.key === rule.portrait.key,
  );
  if (portraitIndex >= 0) rulePortraitInput.value = String(portraitIndex);
  ruleNameInput.focus();
};

const readFile = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('No se pudo leer la imagen'));
    reader.readAsDataURL(file);
  });

discordKindInput.addEventListener('change', () => {
  const enabled = discordKindInput.value !== 'none';
  discordValueLabel.hidden = !enabled;
  discordValueInput.required = enabled;
});

imageFileInput.addEventListener('change', async () => {
  const file = imageFileInput.files?.[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    imageFileInput.value = '';
    setMessage(portraitMessage, 'La imagen supera 2 MB. Comprimila antes de guardarla.');
    return;
  }
  localImageData = await readFile(file);
  setMessage(portraitMessage, 'Imagen local preparada.', true);
});

portraitForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const discordKind = discordKindInput.value;
  const parsed = PortraitAssignmentSchema.safeParse({
    scope: scopeInput.value,
    key: keyInput.value,
    imageUrl: localImageData || imageUrlInput.value.trim(),
    discordImage: discordKind === 'none'
      ? undefined
      : { kind: discordKind, value: discordValueInput.value.trim() },
  });
  if (!parsed.success) {
    setMessage(portraitMessage, parsed.error.issues[0]?.message ?? 'Revisá los campos.');
    return;
  }

  const response = await chrome.runtime.sendMessage({ type: 'portraits.save', payload: parsed.data });
  assignments = response.assignments;
  renderConnection(response.nativeStatus);
  renderPortraits();
  resetPortraitForm();
  setMessage(portraitMessage, 'Portrait guardado.', true);
});

portraitList.addEventListener('click', async (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]');
  if (!button) return;
  const assignment = assignments[Number(button.dataset.index)];
  if (!assignment) return;
  if (button.dataset.action === 'edit') return fillPortraitForm(assignment);

  const response = await chrome.runtime.sendMessage({
    type: 'portraits.delete',
    payload: { scope: assignment.scope, key: assignment.key },
  });
  assignments = response.assignments;
  renderPortraits();
});

ruleForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const portrait = assignments[Number(rulePortraitInput.value)];
  if (!portrait) {
    setMessage(ruleMessage, 'Primero elegí o creá un portrait.');
    return;
  }
  const parsed = PortraitRuleSchema.safeParse({
    id: ruleIdInput.value || crypto.randomUUID(),
    name: ruleNameInput.value,
    field: ruleFieldInput.value,
    operator: ruleOperatorInput.value,
    value: ruleValueInput.value,
    enabled: ruleEnabledInput.checked,
    portrait,
  });
  if (!parsed.success) {
    setMessage(ruleMessage, parsed.error.issues[0]?.message ?? 'Revisá la regla.');
    return;
  }

  const response = await chrome.runtime.sendMessage({ type: 'rules.save', payload: parsed.data });
  rules = response.rules;
  renderRules();
  resetRuleForm();
  setMessage(ruleMessage, 'Regla guardada.', true);
});

ruleList.addEventListener('click', async (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]');
  if (!button) return;
  const rule = rules[Number(button.dataset.index)];
  if (!rule) return;
  if (button.dataset.action === 'edit-rule') return fillRuleForm(rule);

  if (button.dataset.action === 'move-rule-up' || button.dataset.action === 'move-rule-down') {
    const response = await chrome.runtime.sendMessage({
      type: 'rules.move',
      payload: {
        id: rule.id,
        direction: button.dataset.action === 'move-rule-up' ? 'up' : 'down',
      },
    });
    rules = response.rules;
    renderRules();
    return;
  }

  const response = await chrome.runtime.sendMessage({ type: 'rules.delete', payload: { id: rule.id } });
  rules = response.rules;
  renderRules();
});

quickActions.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-current-scope]');
  if (!button || !currentTrack) return;
  const scope = button.dataset.currentScope as PortraitAssignment['scope'];
  const keys: Partial<Record<PortraitAssignment['scope'], string | undefined>> = {
    track: currentTrack.id,
    artist: currentTrack.artist,
    album: currentTrack.album,
  };
  const key = keys[scope];
  if (!key) return setMessage(portraitMessage, 'La canción actual no expone ese dato.');
  scopeInput.value = scope;
  keyInput.value = key;
  keyInput.focus();
});

spotifyForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage(spotifyMessage, 'Consultando Spotify…');
  const response = await chrome.runtime.sendMessage({
    type: 'spotify.import',
    payload: { url: spotifyUrl.value.trim() },
  });
  setMessage(
    spotifyMessage,
    response.ok ? `Buscando: ${response.query}` : response.error,
    response.ok,
  );
});

byId('run-diagnostic').addEventListener('click', async () => {
  renderDiagnostic({ status: 'connecting' });
  const response = await chrome.runtime.sendMessage({ type: 'diagnostics.run' });
  renderDiagnostic(response.diagnostic);
  renderInstallation(response.diagnostic);
  renderConnection(response.diagnostic.status);
});

exportBackupButton.addEventListener('click', async () => {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'backup.export' });
    if (!response.ok) throw new Error(response.error ?? 'No se pudo exportar el backup.');
    const blob = new Blob([JSON.stringify(response.backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `youtube-music-portraits-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setMessage(backupMessage, 'Backup exportado.', true);
  } catch (error) {
    setMessage(backupMessage, error instanceof Error ? error.message : 'No se pudo exportar el backup.');
  }
});

importBackupInput.addEventListener('change', async () => {
  const file = importBackupInput.files?.[0];
  if (!file) return;
  try {
    const backup = AppBackupSchema.parse(JSON.parse(await file.text()));
    const response = await chrome.runtime.sendMessage({ type: 'backup.import', payload: backup });
    if (!response.ok) throw new Error(response.error ?? 'No se pudo importar el backup.');
    brokenPortraits.clear();
    await initialize();
    setMessage(backupMessage, 'Backup importado y validado.', true);
  } catch (error) {
    setMessage(backupMessage, error instanceof Error ? error.message : 'El archivo no es un backup válido.');
  } finally {
    importBackupInput.value = '';
  }
});

const imageLoads = (url: string): Promise<boolean> => new Promise((resolve) => {
  const image = new Image();
  let finished = false;
  const finish = (result: boolean): void => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timeout);
    resolve(result);
  };
  const timeout = window.setTimeout(() => finish(false), 5000);
  image.onload = () => finish(true);
  image.onerror = () => finish(false);
  image.src = url;
});

checkImagesButton.addEventListener('click', async () => {
  checkImagesButton.disabled = true;
  setMessage(imageCheckMessage, 'Comprobando imágenes…');
  try {
    const checks = await Promise.all(assignments.map(async (assignment) => ({
      identity: portraitIdentity(assignment),
      valid: await imageLoads(assignment.imageUrl),
    })));
    brokenPortraits = new Set(checks.filter((check) => !check.valid).map((check) => check.identity));
    renderPortraits();
    const brokenCount = brokenPortraits.size;
    setMessage(
      imageCheckMessage,
      brokenCount === 0
        ? `Las ${assignments.length} imágenes responden correctamente.`
        : `${brokenCount} imágenes no respondieron. Revisá los portraits marcados.`,
      brokenCount === 0,
    );
  } finally {
    checkImagesButton.disabled = false;
  }
});

pruneAssetsButton.addEventListener('click', async () => {
  pruneAssetsButton.disabled = true;
  setMessage(imageCheckMessage, 'Limpiando assets sin preview…');
  try {
    const response = await chrome.runtime.sendMessage({ type: 'discordAssets.prune' });
    if (!response.ok) throw new Error(response.error ?? 'No se pudieron limpiar los assets.');
    await initialize();
    setMessage(
      imageCheckMessage,
      `Assets limpios: ${response.discordAssets?.length ?? 0} disponibles con datos útiles.`,
      true,
    );
  } catch (error) {
    setMessage(
      imageCheckMessage,
      error instanceof Error ? error.message : 'No se pudieron limpiar los assets.',
    );
  } finally {
    pruneAssetsButton.disabled = false;
  }
});

byId('clear-history').addEventListener('click', async () => {
  const response = await chrome.runtime.sendMessage({ type: 'history.clear' });
  history = response.history;
  renderHistory();
});

byId('reset-form').addEventListener('click', resetPortraitForm);
byId('reset-rule').addEventListener('click', resetRuleForm);

const initialize = async (): Promise<void> => {
  const state = await chrome.runtime.sendMessage({ type: 'state.get' }) as ExtensionState;
  assignments = state.assignments;
  rules = state.rules;
  history = state.history;
  currentTrack = state.currentTrack;
  environment = state.environment;
  renderConnection(state.nativeStatus);
  renderCurrentTrack();
  renderPortraits();
  renderRules();
  renderHistory();
  renderDiagnostic(state.diagnostic);
  renderInstallation(state.diagnostic);
  renderStorage(state.storage);
};

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'local') return;
  if (
    changes.portraitAssignments ||
    changes.portraitRules ||
    changes.playHistory ||
    changes.currentTrack
  ) {
    void initialize();
  }
});

void initialize();
