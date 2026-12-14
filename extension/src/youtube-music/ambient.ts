import { getAudioAnalyserForVideo } from './reverb.js';

export type AmbientPresetId =
  | 'off'
  | 'rain'
  | 'rain-window'
  | 'rain-thunder'
  | 'storm'
  | 'wind'
  | 'forest'
  | 'fireplace'
  | 'ocean'
  | 'white-noise'
  | 'brown-noise';

export interface AmbientSetting {
  enabled: boolean;
  preset: AmbientPresetId;
  volume: number;
  intensity: number;
  syncPlayback: boolean;
  updatedAt: string;
}

export interface AmbientPreset {
  id: Exclude<AmbientPresetId, 'off'>;
  label: string;
  presenceLabel: string;
  description: string;
}

export const ambientPresets: AmbientPreset[] = [
  { id: 'rain', label: 'Lluvia suave', presenceLabel: 'Soft Rain', description: 'Grabación natural CC0 de lluvia suave.' },
  { id: 'rain-window', label: 'Lluvia en ventana', presenceLabel: 'Rain on Window', description: 'Grabación natural CC0 de lluvia contra una ventana.' },
  { id: 'rain-thunder', label: 'Lluvia con truenos', presenceLabel: 'Distant Storm', description: 'Lluvia natural CC0 con truenos distantes.' },
  { id: 'storm', label: 'Tormenta con rayos', presenceLabel: 'Thunderstorm', description: 'Tormenta natural CC0 más intensa, con ganancia conservadora.' },
  { id: 'wind', label: 'Viento', presenceLabel: 'Wind', description: 'Ráfagas lentas y filtradas.' },
  { id: 'forest', label: 'Bosque / naturaleza', presenceLabel: 'Forest', description: 'Fondo natural con cantos sutiles.' },
  { id: 'fireplace', label: 'Chimenea', presenceLabel: 'Fireplace', description: 'Calor grave y pequeños crujidos.' },
  { id: 'ocean', label: 'Océano', presenceLabel: 'Ocean', description: 'Oleaje lento y respirado.' },
  { id: 'white-noise', label: 'Ruido blanco', presenceLabel: 'White Noise', description: 'Ruido uniforme para concentración.' },
  { id: 'brown-noise', label: 'Ruido marrón', presenceLabel: 'Brown Noise', description: 'Ruido profundo con menos agudos.' },
];

export type AmbientAssetId = 'rain-base' | 'window' | 'thunder';

export interface AmbientNaturalLayer {
  asset: AmbientAssetId;
  mode: 'crossfade-loop' | 'spaced';
  gain: number;
  minDelayMs?: number;
  maxDelayMs?: number;
}

export interface AmbientPlaybackPlan {
  layers: AmbientNaturalLayer[];
}

const ambientAssetFiles: Record<AmbientAssetId, string> = {
  'rain-base': 'rain-base.mp3',
  window: 'window.mp3',
  thunder: 'thunder.mp3',
};

export const ambientAssetPath = (asset: AmbientAssetId): string =>
  `assets/ambient/${ambientAssetFiles[asset]}`;

export const ambientPlaybackPlan = (
  preset: Exclude<AmbientPresetId, 'off'>,
): AmbientPlaybackPlan | undefined => {
  switch (preset) {
    case 'rain':
      return { layers: [{ asset: 'rain-base', mode: 'crossfade-loop', gain: 0.62 }] };
    case 'rain-window':
      return { layers: [{ asset: 'window', mode: 'crossfade-loop', gain: 0.58 }] };
    case 'rain-thunder':
      return {
        layers: [
          { asset: 'rain-base', mode: 'crossfade-loop', gain: 0.54 },
          { asset: 'thunder', mode: 'spaced', gain: 0.24, minDelayMs: 20_000, maxDelayMs: 45_000 },
        ],
      };
    case 'storm':
      return {
        layers: [
          { asset: 'rain-base', mode: 'crossfade-loop', gain: 0.64 },
          { asset: 'thunder', mode: 'spaced', gain: 0.38, minDelayMs: 10_000, maxDelayMs: 24_000 },
        ],
      };
    default:
      return undefined;
  }
};

const presetIds = new Set<AmbientPresetId>(['off', ...ambientPresets.map(({ id }) => id)]);
const clamp = (value: number, min = 0, max = 1): number => Math.max(min, Math.min(max, value));

export const defaultAmbientSetting = (): AmbientSetting => ({
  enabled: false,
  preset: 'off',
  volume: 0.18,
  intensity: 0.5,
  syncPlayback: true,
  updatedAt: new Date().toISOString(),
});

export const sanitizeAmbientSetting = (value: unknown): AmbientSetting => {
  const fallback = defaultAmbientSetting();
  if (!value || typeof value !== 'object') return fallback;
  const candidate = value as Partial<AmbientSetting>;
  const preset = typeof candidate.preset === 'string' && presetIds.has(candidate.preset as AmbientPresetId)
    ? candidate.preset as AmbientPresetId
    : 'off';
  return {
    enabled: candidate.enabled === true && preset !== 'off',
    preset,
    volume: Number.isFinite(candidate.volume) ? clamp(Number(candidate.volume)) : fallback.volume,
    intensity: Number.isFinite(candidate.intensity) ? clamp(Number(candidate.intensity)) : fallback.intensity,
    syncPlayback: typeof candidate.syncPlayback === 'boolean' ? candidate.syncPlayback : true,
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : fallback.updatedAt,
  };
};

export const shouldPlayAmbient = (setting: AmbientSetting, videoPaused: boolean): boolean =>
  setting.enabled && setting.preset !== 'off' && (!setting.syncPlayback || !videoPaused);

export const ambientPresenceLabel = (setting: AmbientSetting): string | undefined =>
  setting.enabled && setting.preset !== 'off'
    ? ambientPresets.find(({ id }) => id === setting.preset)?.presenceLabel
    : undefined;

export const ambientStatusLabel = (setting: AmbientSetting, videoPaused = false): string => {
  if (!setting.enabled || setting.preset === 'off') return 'Ambiente apagado';
  const label = ambientPresets.find(({ id }) => id === setting.preset)?.label ?? 'Ambiente';
  if (setting.syncPlayback && videoPaused) return `${label} · pausado con la música`;
  return `${label} · ${Math.round(setting.volume * 100)}%`;
};

interface AmbientGraph {
  context: AudioContext;
  preset: Exclude<AmbientPresetId, 'off'>;
  output: GainNode;
  intensity: GainNode;
  nodes: Set<AudioNode>;
  sources: Set<AudioScheduledSourceNode>;
  timers: Set<number>;
  stopped: boolean;
  ready: Promise<void>;
}

let graph: AmbientGraph | undefined;
const MAX_OUTPUT_GAIN = 0.22;
const GRAPH_FADE_SECONDS = 0.1;
const decodedBuffers = new WeakMap<AudioContext, Map<string, Promise<AudioBuffer>>>();

const rampGain = (parameter: AudioParam, target: number, now: number): void => {
  if (typeof parameter.cancelAndHoldAtTime === 'function') parameter.cancelAndHoldAtTime(now);
  else {
    parameter.cancelScheduledValues(now);
    parameter.setValueAtTime(parameter.value, now);
  }
  parameter.linearRampToValueAtTime(target, now + GRAPH_FADE_SECONDS);
};

const trackNode = <T extends AudioNode>(nextGraph: AmbientGraph, node: T): T => {
  nextGraph.nodes.add(node);
  return node;
};

const trackSource = <T extends AudioScheduledSourceNode>(nextGraph: AmbientGraph, source: T): T => {
  nextGraph.sources.add(source);
  nextGraph.nodes.add(source);
  return source;
};

const createNoiseBuffer = (context: AudioContext, brown: boolean): AudioBuffer => {
  const length = Math.max(1, Math.floor(context.sampleRate * 2));
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let index = 0; index < length; index += 1) {
    const white = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * white) / 1.02;
      data[index] = last * 3.2;
    } else {
      data[index] = white;
    }
  }
  return buffer;
};

const addNoise = (
  nextGraph: AmbientGraph,
  options: { brown?: boolean; highpass?: number; lowpass?: number; gain?: number } = {},
): GainNode => {
  const source = trackSource(nextGraph, nextGraph.context.createBufferSource());
  source.buffer = createNoiseBuffer(nextGraph.context, options.brown === true);
  source.loop = true;
  let tail: AudioNode = source;
  if (options.highpass) {
    const filter = trackNode(nextGraph, nextGraph.context.createBiquadFilter());
    filter.type = 'highpass';
    filter.frequency.value = options.highpass;
    tail.connect(filter);
    tail = filter;
  }
  if (options.lowpass) {
    const filter = trackNode(nextGraph, nextGraph.context.createBiquadFilter());
    filter.type = 'lowpass';
    filter.frequency.value = options.lowpass;
    tail.connect(filter);
    tail = filter;
  }
  const gain = trackNode(nextGraph, nextGraph.context.createGain());
  gain.gain.value = options.gain ?? 1;
  tail.connect(gain);
  gain.connect(nextGraph.intensity);
  source.start();
  return gain;
};

const addSlowModulation = (
  nextGraph: AmbientGraph,
  parameter: AudioParam,
  frequency: number,
  depth: number,
): void => {
  const oscillator = trackSource(nextGraph, nextGraph.context.createOscillator());
  const gain = trackNode(nextGraph, nextGraph.context.createGain());
  oscillator.frequency.value = frequency;
  gain.gain.value = depth;
  oscillator.connect(gain);
  gain.connect(parameter);
  oscillator.start();
};

const schedule = (nextGraph: AmbientGraph, callback: () => void, minMs: number, maxMs: number): void => {
  if (nextGraph.stopped) return;
  const timer = window.setTimeout(() => {
    nextGraph.timers.delete(timer);
    if (nextGraph.stopped) return;
    callback();
    schedule(nextGraph, callback, minMs, maxMs);
  }, minMs + Math.random() * Math.max(0, maxMs - minMs));
  nextGraph.timers.add(timer);
};

const addToneEvent = (
  nextGraph: AmbientGraph,
  options: { frequency: number; duration: number; gain: number; type?: OscillatorType },
): void => {
  const now = nextGraph.context.currentTime;
  const oscillator = trackSource(nextGraph, nextGraph.context.createOscillator());
  const gain = trackNode(nextGraph, nextGraph.context.createGain());
  oscillator.type = options.type ?? 'sine';
  oscillator.frequency.setValueAtTime(options.frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, options.frequency * 0.55), now + options.duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(options.gain, now + Math.min(0.04, options.duration / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + options.duration);
  oscillator.connect(gain);
  gain.connect(nextGraph.intensity);
  oscillator.onended = () => {
    nextGraph.sources.delete(oscillator);
    nextGraph.nodes.delete(oscillator);
    nextGraph.nodes.delete(gain);
    oscillator.disconnect();
    gain.disconnect();
  };
  oscillator.start(now);
  oscillator.stop(now + options.duration);
};

const loadAmbientBuffer = (context: AudioContext, asset: AmbientAssetId): Promise<AudioBuffer> => {
  const url = chrome.runtime.getURL(ambientAssetPath(asset));
  let contextCache = decodedBuffers.get(context);
  if (!contextCache) {
    contextCache = new Map();
    decodedBuffers.set(context, contextCache);
  }
  const cached = contextCache.get(url);
  if (cached) return cached;
  const pending = fetch(url).then(async (response) => {
    if (!response.ok) throw new Error(`Ambient asset request failed (${response.status}): ${url}`);
    return context.decodeAudioData(await response.arrayBuffer());
  });
  contextCache.set(url, pending);
  return pending;
};

const releaseEndedSource = (
  nextGraph: AmbientGraph,
  source: AudioScheduledSourceNode,
  gain: GainNode,
): void => {
  nextGraph.sources.delete(source);
  nextGraph.nodes.delete(source);
  nextGraph.nodes.delete(gain);
  try { source.disconnect(); } catch { /* The browser may already have disconnected it. */ }
  try { gain.disconnect(); } catch { /* The browser may already have disconnected it. */ }
};

const addCrossfadeLoop = (nextGraph: AmbientGraph, layer: AmbientNaturalLayer, buffer: AudioBuffer): void => {
  const duration = Math.max(1, buffer.duration);
  const fadeSeconds = Math.min(2.5, duration / 5);
  const overlapSeconds = Math.min(3.5, fadeSeconds * 1.4);

  const startCycle = (startAt: number): void => {
    if (nextGraph.stopped) return;
    const source = trackSource(nextGraph, nextGraph.context.createBufferSource());
    const gain = trackNode(nextGraph, nextGraph.context.createGain());
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(nextGraph.intensity);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(layer.gain, startAt + fadeSeconds);
    gain.gain.setValueAtTime(layer.gain, startAt + duration - fadeSeconds);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    source.onended = () => releaseEndedSource(nextGraph, source, gain);
    source.start(startAt);
    source.stop(startAt + duration);

    const nextStart = startAt + duration - overlapSeconds;
    const delayMs = Math.max(0, (nextStart - nextGraph.context.currentTime - 0.75) * 1_000);
    const timer = window.setTimeout(() => {
      nextGraph.timers.delete(timer);
      startCycle(Math.max(nextStart, nextGraph.context.currentTime + 0.05));
    }, delayMs);
    nextGraph.timers.add(timer);
  };

  startCycle(nextGraph.context.currentTime + 0.02);
};

const addSpacedRecording = (nextGraph: AmbientGraph, layer: AmbientNaturalLayer, buffer: AudioBuffer): void => {
  const minDelayMs = layer.minDelayMs ?? 20_000;
  const maxDelayMs = layer.maxDelayMs ?? minDelayMs;
  const queueNext = (): void => {
    if (nextGraph.stopped) return;
    const delayMs = minDelayMs + Math.random() * Math.max(0, maxDelayMs - minDelayMs);
    const timer = window.setTimeout(() => {
      nextGraph.timers.delete(timer);
      if (nextGraph.stopped) return;
      const source = trackSource(nextGraph, nextGraph.context.createBufferSource());
      const gain = trackNode(nextGraph, nextGraph.context.createGain());
      const now = nextGraph.context.currentTime;
      const fadeSeconds = Math.min(2.5, Math.max(0.2, buffer.duration / 8));
      source.buffer = buffer;
      source.connect(gain);
      gain.connect(nextGraph.intensity);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(layer.gain, now + fadeSeconds);
      gain.gain.setValueAtTime(layer.gain, now + Math.max(fadeSeconds, buffer.duration - fadeSeconds));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + buffer.duration);
      source.onended = () => {
        releaseEndedSource(nextGraph, source, gain);
        queueNext();
      };
      source.start(now);
      source.stop(now + buffer.duration);
    }, delayMs);
    nextGraph.timers.add(timer);
  };
  queueNext();
};

const addNaturalFallback = (
  nextGraph: AmbientGraph,
  layer: AmbientNaturalLayer,
): void => {
  if (layer.asset === 'thunder') {
    const gain = nextGraph.preset === 'storm' ? 0.2 : 0.14;
    schedule(
      nextGraph,
      () => addToneEvent(nextGraph, { frequency: 54, duration: 3.4, gain }),
      layer.minDelayMs ?? 12_000,
      layer.maxDelayMs ?? 28_000,
    );
    return;
  }
  if (layer.asset === 'window') {
    addNoise(nextGraph, { highpass: 650, lowpass: 6_500, gain: 0.24 });
    return;
  }
  addNoise(nextGraph, { highpass: 420, lowpass: 8_500, gain: 0.26 });
};

const populateProceduralGraph = (nextGraph: AmbientGraph): void => {
  switch (nextGraph.preset) {
    case 'wind': {
      const wind = addNoise(nextGraph, { brown: true, highpass: 90, lowpass: 1_800, gain: 0.4 });
      addSlowModulation(nextGraph, wind.gain, 0.08, 0.16);
      break;
    }
    case 'forest':
      addNoise(nextGraph, { brown: true, highpass: 120, lowpass: 4_500, gain: 0.2 });
      schedule(nextGraph, () => addToneEvent(nextGraph, { frequency: 1_600 + Math.random() * 1_800, duration: 0.18, gain: 0.035 }), 1_500, 5_500);
      break;
    case 'fireplace':
      addNoise(nextGraph, { brown: true, lowpass: 1_400, gain: 0.25 });
      schedule(nextGraph, () => addToneEvent(nextGraph, { frequency: 90 + Math.random() * 150, duration: 0.06, gain: 0.055, type: 'triangle' }), 180, 1_100);
      break;
    case 'ocean': {
      const waves = addNoise(nextGraph, { brown: true, highpass: 45, lowpass: 1_200, gain: 0.34 });
      addSlowModulation(nextGraph, waves.gain, 0.1, 0.18);
      break;
    }
    case 'white-noise':
      addNoise(nextGraph, { lowpass: 12_000, gain: 0.22 });
      break;
    case 'brown-noise':
      addNoise(nextGraph, { brown: true, lowpass: 2_800, gain: 0.32 });
      break;
  }
};

const populateGraph = async (nextGraph: AmbientGraph): Promise<void> => {
  const plan = ambientPlaybackPlan(nextGraph.preset);
  if (!plan) {
    populateProceduralGraph(nextGraph);
    return;
  }

  const resolvedLayers = await Promise.all(plan.layers.map(async (layer) => {
    try {
      return { layer, buffer: await loadAmbientBuffer(nextGraph.context, layer.asset) };
    } catch (error) {
      console.warn(`Natural ambient asset unavailable; using procedural ${layer.asset} fallback.`, error);
      return { layer, buffer: undefined };
    }
  }));
  if (nextGraph.stopped) return;
  for (const { layer, buffer } of resolvedLayers) {
    if (!buffer) {
      addNaturalFallback(nextGraph, layer);
    } else if (layer.mode === 'crossfade-loop') {
      addCrossfadeLoop(nextGraph, layer, buffer);
    } else {
      addSpacedRecording(nextGraph, layer, buffer);
    }
  }
};

const createGraph = (context: AudioContext, preset: Exclude<AmbientPresetId, 'off'>): AmbientGraph => {
  const output = context.createGain();
  const intensity = context.createGain();
  const nextGraph: AmbientGraph = {
    context,
    preset,
    output,
    intensity,
    nodes: new Set([output, intensity]),
    sources: new Set(),
    timers: new Set(),
    stopped: false,
    ready: Promise.resolve(),
  };
  intensity.connect(output);
  output.connect(context.destination);
  output.gain.value = 0;
  nextGraph.ready = populateGraph(nextGraph);
  return nextGraph;
};

const fadeAndDisposeGraph = (previous: AmbientGraph): void => {
  if (previous.stopped) return;
  previous.stopped = true;
  for (const timer of previous.timers) window.clearTimeout(timer);
  previous.timers.clear();
  const now = previous.context.currentTime;
  rampGain(previous.output.gain, 0, now);
  for (const source of previous.sources) {
    try { source.stop(now + GRAPH_FADE_SECONDS); } catch { /* It may have already ended. */ }
  }
  window.setTimeout(() => {
    for (const node of previous.nodes) {
      try { node.disconnect(); } catch { /* The browser may already have disconnected it. */ }
    }
    previous.sources.clear();
    previous.nodes.clear();
  }, (GRAPH_FADE_SECONDS + 0.03) * 1_000);
};

export const stopAmbient = (): void => {
  const previous = graph;
  graph = undefined;
  if (previous) fadeAndDisposeGraph(previous);
};

export const applyAmbientToVideo = async (
  video: HTMLMediaElement | null,
  value: AmbientSetting | undefined,
): Promise<{ ok: true } | { ok: false; error: string }> => {
  const setting = sanitizeAmbientSetting(value);
  if (!video || !setting.enabled || setting.preset === 'off') {
    stopAmbient();
    return { ok: true };
  }

  try {
    const sharedAudio = await getAudioAnalyserForVideo(video);
    if (!sharedAudio) return { ok: false, error: 'No se encontró el audio de YouTube Music' };
    if (graph?.context !== sharedAudio.context || graph.preset !== setting.preset) {
      stopAmbient();
      graph = createGraph(sharedAudio.context, setting.preset);
    }
    const activeGraph = graph;
    await activeGraph.ready;
    if (graph !== activeGraph || activeGraph.stopped) return { ok: true };
    const now = sharedAudio.context.currentTime;
    activeGraph.intensity.gain.setTargetAtTime(0.2 + setting.intensity * 0.8, now, 0.08);
    const target = shouldPlayAmbient(setting, video.paused) ? setting.volume * MAX_OUTPUT_GAIN : 0;
    rampGain(activeGraph.output.gain, target, now);
    return { ok: true };
  } catch (error) {
    stopAmbient();
    return { ok: false, error: error instanceof Error ? error.message : 'No se pudo activar el ambiente' };
  }
};
