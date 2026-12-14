export interface CropGeometryInput {
  sourceWidth: number;
  sourceHeight: number;
  viewportSize: number;
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export interface CropOffset {
  x: number;
  y: number;
}

export interface CropRect {
  sx: number;
  sy: number;
  size: number;
}

const positive = (value: number, fallback = 1): number =>
  Number.isFinite(value) && value > 0 ? value : fallback;

export const clampZoom = (value: number, minimum = 1, maximum = 3): number =>
  Math.min(maximum, Math.max(minimum, Number.isFinite(value) ? value : minimum));

const renderScale = (input: CropGeometryInput): number => {
  const sourceWidth = positive(input.sourceWidth);
  const sourceHeight = positive(input.sourceHeight);
  const viewportSize = positive(input.viewportSize);
  const zoom = Math.max(1, positive(input.zoom));
  return Math.max(viewportSize / sourceWidth, viewportSize / sourceHeight) * zoom;
};

export const clampCropOffset = (input: CropGeometryInput): CropOffset => {
  const scale = renderScale(input);
  const renderedWidth = positive(input.sourceWidth) * scale;
  const renderedHeight = positive(input.sourceHeight) * scale;
  const viewportSize = positive(input.viewportSize);
  const maxX = Math.max(0, (renderedWidth - viewportSize) / 2);
  const maxY = Math.max(0, (renderedHeight - viewportSize) / 2);
  const clamp = (value: number, limit: number): number =>
    limit === 0 ? 0 : Math.min(limit, Math.max(-limit, value));

  return {
    x: clamp(input.offsetX, maxX),
    y: clamp(input.offsetY, maxY),
  };
};

export const calculateCropRect = (input: CropGeometryInput): CropRect => {
  const scale = renderScale(input);
  const viewportSize = positive(input.viewportSize);
  const offset = clampCropOffset(input);
  const size = viewportSize / scale;
  const sx = (positive(input.sourceWidth) * scale / 2 - viewportSize / 2 - offset.x) / scale;
  const sy = (positive(input.sourceHeight) * scale / 2 - viewportSize / 2 - offset.y) / scale;

  return { sx, sy, size };
};
