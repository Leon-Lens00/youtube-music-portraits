import { describe, expect, it } from 'vitest';
import {
  ambientAssetPath,
  ambientPlaybackPlan,
  ambientPresets,
  ambientPresenceLabel,
  ambientStatusLabel,
  defaultAmbientSetting,
  sanitizeAmbientSetting,
  shouldPlayAmbient,
} from '../src/youtube-music/ambient.js';

describe('ambient settings', () => {
  it('defines natural CC0 rain presets while preserving persisted rain ids', () => {
    expect(ambientPresets.filter(({ id }) => ['rain', 'rain-window', 'rain-thunder', 'storm'].includes(id))).toEqual([
      expect.objectContaining({ id: 'rain', label: 'Lluvia suave', presenceLabel: 'Soft Rain' }),
      expect.objectContaining({ id: 'rain-window', label: 'Lluvia en ventana', presenceLabel: 'Rain on Window' }),
      expect.objectContaining({ id: 'rain-thunder', label: 'Lluvia con truenos', presenceLabel: 'Distant Storm' }),
      expect.objectContaining({ id: 'storm', label: 'Tormenta con rayos', presenceLabel: 'Thunderstorm' }),
    ]);

    expect(sanitizeAmbientSetting({ enabled: true, preset: 'rain' })).toMatchObject({ enabled: true, preset: 'rain' });
    expect(sanitizeAmbientSetting({ enabled: true, preset: 'rain-thunder' })).toMatchObject({ enabled: true, preset: 'rain-thunder' });
    expect(sanitizeAmbientSetting({ enabled: true, preset: 'rain-window' })).toMatchObject({ enabled: true, preset: 'rain-window' });
    expect(sanitizeAmbientSetting({ enabled: true, preset: 'storm' })).toMatchObject({ enabled: true, preset: 'storm' });
  });

  it('routes bundled assets and exposes conservative natural playback plans', () => {
    expect(ambientAssetPath('rain-base')).toBe('assets/ambient/rain-base.mp3');
    expect(ambientAssetPath('window')).toBe('assets/ambient/window.mp3');
    expect(ambientAssetPath('thunder')).toBe('assets/ambient/thunder.mp3');

    expect(ambientPlaybackPlan('rain')).toEqual({
      layers: [{ asset: 'rain-base', mode: 'crossfade-loop', gain: 0.62 }],
    });
    expect(ambientPlaybackPlan('rain-window')).toEqual({
      layers: [{ asset: 'window', mode: 'crossfade-loop', gain: 0.58 }],
    });
    expect(ambientPlaybackPlan('rain-thunder')).toEqual({
      layers: [
        { asset: 'rain-base', mode: 'crossfade-loop', gain: 0.54 },
        { asset: 'thunder', mode: 'spaced', gain: 0.24, minDelayMs: 20_000, maxDelayMs: 45_000 },
      ],
    });
    expect(ambientPlaybackPlan('storm')).toEqual({
      layers: [
        { asset: 'rain-base', mode: 'crossfade-loop', gain: 0.64 },
        { asset: 'thunder', mode: 'spaced', gain: 0.38, minDelayMs: 10_000, maxDelayMs: 24_000 },
      ],
    });
  });

  it('defaults to disabled ambience that follows playback', () => {
    expect(defaultAmbientSetting()).toMatchObject({
      enabled: false,
      preset: 'off',
      volume: 0.18,
      intensity: 0.5,
      syncPlayback: true,
    });
  });

  it('sanitizes persisted settings and clamps unsafe output values', () => {
    expect(sanitizeAmbientSetting({
      enabled: true,
      preset: 'rain-thunder',
      volume: 12,
      intensity: -3,
      syncPlayback: false,
      updatedAt: '2026-07-12T10:00:00.000Z',
    })).toEqual({
      enabled: true,
      preset: 'rain-thunder',
      volume: 1,
      intensity: 0,
      syncPlayback: false,
      updatedAt: '2026-07-12T10:00:00.000Z',
    });
  });

  it('falls back safely for unknown persisted values', () => {
    expect(sanitizeAmbientSetting({ enabled: true, preset: 'spaceship' })).toMatchObject({
      enabled: false,
      preset: 'off',
      syncPlayback: true,
    });
  });

  it('never plays while music is paused when playback sync is enabled', () => {
    const setting = { ...defaultAmbientSetting(), enabled: true, preset: 'rain' as const };
    expect(shouldPlayAmbient(setting, true)).toBe(false);
    expect(shouldPlayAmbient(setting, false)).toBe(true);
    expect(shouldPlayAmbient({ ...setting, syncPlayback: false }, true)).toBe(true);
  });

  it('provides UI and Rich Presence labels for the active preset', () => {
    const setting = { ...defaultAmbientSetting(), enabled: true, preset: 'rain-thunder' as const };
    expect(ambientStatusLabel(setting, false)).toBe('Lluvia con truenos · 18%');
    expect(ambientStatusLabel(setting, true)).toBe('Lluvia con truenos · pausado con la música');
    expect(ambientStatusLabel({ ...setting, preset: 'rain-window' }, false)).toBe('Lluvia en ventana · 18%');
    expect(ambientStatusLabel({ ...setting, preset: 'storm' }, true)).toBe('Tormenta con rayos · pausado con la música');
    expect(ambientPresenceLabel(setting)).toBe('Distant Storm');
    expect(ambientPresenceLabel({ ...setting, preset: 'rain' })).toBe('Soft Rain');
    expect(ambientPresenceLabel({ ...setting, preset: 'rain-window' })).toBe('Rain on Window');
    expect(ambientPresenceLabel({ ...setting, preset: 'storm' })).toBe('Thunderstorm');
    expect(ambientPresenceLabel(defaultAmbientSetting())).toBeUndefined();
  });
});
