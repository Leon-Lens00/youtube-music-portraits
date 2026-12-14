export interface ReverbSetting {
  enabled: boolean;
  mix: number;
  decay: number;
  roomSize: number;
  lowCutHz: number;
  highCutHz: number;
  preset?: ReverbPresetId;
  updatedAt: string;
}

export type ReverbPresetId =
  | 'custom'
  | 'subtle-room'
  | 'warm-hall'
  | 'slowed-reverb'
  | 'deep-dream'
  | 'cathedral';

export interface ReverbPreset {
  id: ReverbPresetId;
  label: string;
  description: string;
  setting: Omit<ReverbSetting, 'updatedAt'>;
  pitchPercent?: number;
}

interface ReverbGraph {
  context: AudioContext;
  source: MediaElementAudioSourceNode;
  dryGain: GainNode;
  wetGain: GainNode;
  convolver: ConvolverNode;
  lowCut: BiquadFilterNode;
  highCut: BiquadFilterNode;
  analyser: AnalyserNode;
  video: HTMLMediaElement;
  impulseKey: string;
}

export interface DryAudioCaptureConnection {
  stream: MediaStream;
  disconnect: () => void;
}

let graph: ReverbGraph | undefined;

export const defaultReverbSetting = (): ReverbSetting => ({
  enabled: false,
  mix: 0.28,
  decay: 2.4,
  roomSize: 0.65,
  lowCutHz: 180,
  highCutHz: 7200,
  preset: 'custom',
  updatedAt: new Date().toISOString(),
});

export const slowedReverbPreset = (): ReverbSetting => ({
  enabled: true,
  mix: 0.34,
  decay: 3.2,
  roomSize: 0.78,
  lowCutHz: 220,
  highCutHz: 5600,
  preset: 'slowed-reverb',
  updatedAt: new Date().toISOString(),
});

export const reverbPresets: ReverbPreset[] = [
  {
    id: 'subtle-room',
    label: 'Room suave',
    description: 'Ambiente liviano: casi natural, ideal para pop y voces claras.',
    setting: {
      enabled: true,
      mix: 0.16,
      decay: 1.35,
      roomSize: 0.42,
      lowCutHz: 160,
      highCutHz: 9200,
      preset: 'subtle-room',
    },
  },
  {
    id: 'warm-hall',
    label: 'Hall calido',
    description: 'Más cuerpo y cola moderada, sin embarrar demasiado el beat.',
    setting: {
      enabled: true,
      mix: 0.28,
      decay: 2.6,
      roomSize: 0.68,
      lowCutHz: 220,
      highCutHz: 6800,
      preset: 'warm-hall',
    },
  },
  {
    id: 'slowed-reverb',
    label: 'Slowed + reverb',
    description: 'El clásico efecto slowed: baja pitch y deja una cola amplia.',
    setting: {
      enabled: true,
      mix: 0.38,
      decay: 3.4,
      roomSize: 0.78,
      lowCutHz: 240,
      highCutHz: 5600,
      preset: 'slowed-reverb',
    },
    pitchPercent: -12,
  },
  {
    id: 'deep-dream',
    label: 'Dream alto',
    description: 'Reverb notorio para temas ambient, nightcore suave o edits.',
    setting: {
      enabled: true,
      mix: 0.52,
      decay: 4.8,
      roomSize: 0.9,
      lowCutHz: 300,
      highCutHz: 5200,
      preset: 'deep-dream',
    },
  },
  {
    id: 'cathedral',
    label: 'Cathedral extremo',
    description: 'Muy grande y dramático; útil para pruebas o intros lentas.',
    setting: {
      enabled: true,
      mix: 0.68,
      decay: 6.4,
      roomSize: 1,
      lowCutHz: 380,
      highCutHz: 4300,
      preset: 'cathedral',
    },
  },
];

export const reverbPresetSetting = (presetId: ReverbPresetId): ReverbSetting | undefined => {
  const preset = reverbPresets.find((candidate) => candidate.id === presetId);
  if (!preset) return undefined;
  return {
    ...preset.setting,
    updatedAt: new Date().toISOString(),
  };
};

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

const createImpulse = (context: AudioContext, decay: number, roomSize: number): AudioBuffer => {
  const sampleRate = context.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * clamp(decay, 0.2, 8)));
  const impulse = context.createBuffer(2, length, sampleRate);
  for (let channel = 0; channel < impulse.numberOfChannels; channel += 1) {
    const data = impulse.getChannelData(channel);
    for (let index = 0; index < length; index += 1) {
      const progress = index / length;
      const envelope = Math.pow(1 - progress, clamp(roomSize, 0.1, 1) * 4);
      data[index] = (Math.random() * 2 - 1) * envelope;
    }
  }
  return impulse;
};

const disconnectGraph = (): void => {
  if (!graph) return;
  try {
    graph.source.disconnect();
    graph.dryGain.disconnect();
    graph.wetGain.disconnect();
    graph.convolver.disconnect();
    graph.lowCut.disconnect();
    graph.highCut.disconnect();
    graph.analyser.disconnect();
  } catch {
    // Graph nodes may already be disconnected by the browser.
  }
  graph = undefined;
};

const ensureGraph = (video: HTMLMediaElement): ReverbGraph => {
  if (graph?.video === video) return graph;
  disconnectGraph();
  const AudioContextCtor = window.AudioContext ?? window.webkitAudioContext;
  const context = new AudioContextCtor();
  const source = context.createMediaElementSource(video);
  const dryGain = context.createGain();
  const wetGain = context.createGain();
  const convolver = context.createConvolver();
  const lowCut = context.createBiquadFilter();
  const highCut = context.createBiquadFilter();
  const analyser = context.createAnalyser();

  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0.82;
  lowCut.type = 'highpass';
  highCut.type = 'lowpass';

  source.connect(dryGain);
  source.connect(analyser);
  dryGain.connect(context.destination);
  source.connect(lowCut);
  lowCut.connect(convolver);
  convolver.connect(highCut);
  highCut.connect(wetGain);
  wetGain.connect(context.destination);

  graph = { context, source, dryGain, wetGain, convolver, lowCut, highCut, analyser, video, impulseKey: '' };
  return graph;
};

export const connectDryAudioCapture = async (
  video: HTMLMediaElement,
): Promise<DryAudioCaptureConnection> => {
  const nextGraph = ensureGraph(video);
  if (nextGraph.context.state === 'suspended') await nextGraph.context.resume();
  const destination = nextGraph.context.createMediaStreamDestination();
  nextGraph.source.connect(destination);
  let connected = true;
  return {
    stream: destination.stream,
    disconnect: () => {
      if (!connected) return;
      connected = false;
      try {
        nextGraph.source.disconnect(destination);
        destination.disconnect();
      } catch {
        // The browser may already have disconnected a temporary capture branch.
      }
    },
  };
};


export const getAudioAnalyserForVideo = async (
  video: HTMLMediaElement | null,
  options: { fftSize?: number; smoothing?: number } = {},
): Promise<{ analyser: AnalyserNode; context: AudioContext } | undefined> => {
  if (!video) return undefined;
  const nextGraph = ensureGraph(video);
  if (options.fftSize) nextGraph.analyser.fftSize = options.fftSize;
  if (typeof options.smoothing === 'number') nextGraph.analyser.smoothingTimeConstant = clamp(options.smoothing, 0, 0.98);
  if (nextGraph.context.state === 'suspended') await nextGraph.context.resume();
  return { analyser: nextGraph.analyser, context: nextGraph.context };
};

export const applyReverbToVideo = async (
  video: HTMLMediaElement | null,
  setting: ReverbSetting | undefined,
): Promise<{ ok: true } | { ok: false; error: string }> => {
  if (!video || !setting?.enabled) {
    if (graph) {
      graph.dryGain.gain.value = 1;
      graph.wetGain.gain.value = 0;
    }
    return { ok: true };
  }

  try {
    const nextGraph = ensureGraph(video);
    if (nextGraph.context.state === 'suspended') await nextGraph.context.resume();
    const mix = clamp(setting.mix, 0, 1);
    const now = nextGraph.context.currentTime;
    nextGraph.dryGain.gain.setTargetAtTime(1 - mix * 0.65, now, 0.02);
    nextGraph.wetGain.gain.setTargetAtTime(mix * 1.15, now, 0.02);
    nextGraph.lowCut.frequency.setTargetAtTime(clamp(setting.lowCutHz, 20, 2000), now, 0.02);
    nextGraph.highCut.frequency.setTargetAtTime(clamp(setting.highCutHz, 1000, 18_000), now, 0.02);
    const impulseKey = `${setting.decay.toFixed(2)}:${setting.roomSize.toFixed(2)}`;
    if (nextGraph.impulseKey !== impulseKey) {
      nextGraph.convolver.buffer = createImpulse(
        nextGraph.context,
        setting.decay,
        setting.roomSize,
      );
      nextGraph.impulseKey = impulseKey;
    }
    return { ok: true };
  } catch (error) {
    disconnectGraph();
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'No se pudo activar reverb',
    };
  }
};

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}
