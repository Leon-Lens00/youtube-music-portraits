import { describe, expect, it } from 'vitest';
import {
  audioStatusLabel,
  defaultExperienceSettings,
  sanitizeExperienceSettings,
  themePresets,
  uiVolumeToMediaVolume,
  shouldResetRandomPortrait,
  rangeProgressPercent,
} from '../src/experience-settings.js';

describe('experience settings', () => {
  it('ships an azure-first palette and 25 default presence names', () => {
    const defaults = defaultExperienceSettings();

    expect(themePresets[0]?.id).toBe('azure');
    expect(themePresets.filter((theme) => theme.family === 'azure').length).toBeGreaterThanOrEqual(4);
    expect(defaults.presence.names).toHaveLength(25);
  });

  it('maps the middle of the volume slider to 25% media volume', () => {
    expect(uiVolumeToMediaVolume(0)).toBe(0);
    expect(uiVolumeToMediaVolume(50)).toBe(0.25);
    expect(uiVolumeToMediaVolume(100)).toBe(1);
  });

  it('clamps range progress for the custom visual track', () => {
    expect(rangeProgressPercent(-10)).toBe('0%');
    expect(rangeProgressPercent(45)).toBe('45%');
    expect(rangeProgressPercent(130)).toBe('100%');
  });

  it('builds compact pitch and reverb status labels', () => {
    expect(audioStatusLabel(12, false)).toBe('Nightcore');
    expect(audioStatusLabel(-8, true)).toBe('Slowed / Reverb');
    expect(audioStatusLabel(0, false)).toBe('ア');
  });

  it('repairs partial persisted settings without losing defaults', () => {
    const settings = sanitizeExperienceSettings({
      themePreset: 'azure-deep',
      presence: { linkEnabled: false, names: [' 5AM ', '', 7] },
      fixedAudio: { pitchEnabled: true, pitchPercent: 14 },
    });

    expect(settings.themePreset).toBe('azure-deep');
    expect(settings.presence.linkEnabled).toBe(false);
    expect(settings.presence.names).toEqual(['5AM']);
    expect(settings.fixedAudio.pitchPercent).toBe(14);
    expect(settings.fixedAudio.reverb.mix).toBeGreaterThan(0);
  });

  it('keeps the temporary random portrait for unrelated settings changes', () => {
    const previous = defaultExperienceSettings();
    previous.randomPortrait.enabled = true;
    const volumeOnly = { ...previous, volumeUi: 35 };

    expect(shouldResetRandomPortrait(previous, volumeOnly)).toBe(false);
    expect(shouldResetRandomPortrait(previous, {
      ...previous,
      randomPortrait: { ...previous.randomPortrait, overrideAssigned: true },
    })).toBe(true);
  });
});
