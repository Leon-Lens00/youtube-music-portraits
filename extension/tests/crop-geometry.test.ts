import { describe, expect, it } from 'vitest';
import {
  calculateCropRect,
  clampCropOffset,
  clampZoom,
} from '../src/discord-portal/crop-geometry.js';

describe('Discord portal crop geometry', () => {
  it('centers a landscape image inside a square crop', () => {
    expect(calculateCropRect({
      sourceWidth: 1600,
      sourceHeight: 900,
      viewportSize: 500,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
    })).toEqual({ sx: 350, sy: 0, size: 900 });
  });

  it('applies zoom around the center', () => {
    expect(calculateCropRect({
      sourceWidth: 1600,
      sourceHeight: 900,
      viewportSize: 500,
      zoom: 2,
      offsetX: 0,
      offsetY: 0,
    })).toEqual({ sx: 575, sy: 225, size: 450 });
  });

  it('clamps dragging so the crop never exposes empty space', () => {
    expect(clampCropOffset({
      sourceWidth: 1600,
      sourceHeight: 900,
      viewportSize: 500,
      zoom: 1,
      offsetX: 999,
      offsetY: -999,
    })).toEqual({ x: 194.44444444444446, y: 0 });
  });

  it('keeps quick zoom controls within the supported range', () => {
    expect(clampZoom(0.5)).toBe(1);
    expect(clampZoom(1.6)).toBe(1.6);
    expect(clampZoom(4)).toBe(3);
  });
});
