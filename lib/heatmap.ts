import { DbReading, HeatMapData } from '../types';

const GRID_SIZE = 50;

/**
 * Generate a heat map grid from dB readings using inverse-distance-weighted interpolation.
 */
export function generateHeatMap(readings: DbReading[]): HeatMapData {
  if (readings.length === 0) {
    return { grid: [], width: 0, height: 0, minDb: 0, maxDb: 0 };
  }

  const width = GRID_SIZE;
  const height = GRID_SIZE;
  const grid: number[][] = [];

  let minDb = Infinity;
  let maxDb = -Infinity;
  for (const r of readings) {
    if (r.value < minDb) minDb = r.value;
    if (r.value > maxDb) maxDb = r.value;
  }

  for (let row = 0; row < height; row++) {
    const gridRow: number[] = [];
    for (let col = 0; col < width; col++) {
      const px = col / (width - 1);
      const py = row / (height - 1);
      gridRow.push(idwInterpolate(px, py, readings));
    }
    grid.push(gridRow);
  }

  return { grid, width, height, minDb, maxDb };
}

/**
 * Inverse Distance Weighting interpolation.
 * Returns interpolated dB value at point (px, py).
 */
function idwInterpolate(px: number, py: number, readings: DbReading[], power = 2): number {
  let weightSum = 0;
  let valueSum = 0;

  for (const r of readings) {
    const dx = px - r.x;
    const dy = py - r.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 0.0001) {
      return r.value;
    }

    const weight = 1 / Math.pow(dist, power);
    weightSum += weight;
    valueSum += weight * r.value;
  }

  return weightSum > 0 ? valueSum / weightSum : 0;
}

/**
 * Convert a dB value to a heat map color (green -> yellow -> red).
 * Returns [r, g, b, a] with values 0-255.
 */
export function dbToColor(
  value: number,
  minDb: number,
  maxDb: number,
  opacity = 150
): [number, number, number, number] {
  const range = maxDb - minDb;
  if (range === 0) return [0, 255, 0, opacity];

  const t = Math.max(0, Math.min(1, (value - minDb) / range));

  // Green (0) -> Yellow (0.5) -> Red (1)
  let r: number, g: number, b: number;
  if (t < 0.5) {
    const s = t * 2;
    r = Math.round(255 * s);
    g = 255;
    b = 0;
  } else {
    const s = (t - 0.5) * 2;
    r = 255;
    g = Math.round(255 * (1 - s));
    b = 0;
  }

  return [r, g, b, opacity];
}
