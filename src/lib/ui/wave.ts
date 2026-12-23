import { t } from '../i18n';

const blocks = t('meter.blocks');
const steps = blocks.length - 1;

/** Draws heights from 0 to 1 as columns of block characters, quantized to eighths of a cell. */
function draw(levels: number[], rows: number): string[] {
  const heights = levels.map((level) => Math.round(level * rows * steps));
  return Array.from({ length: rows }, (_, row) => {
    const floor = (rows - row - 1) * steps;
    return heights.map((height) => blocks[Math.max(0, Math.min(steps, height - floor))]).join('');
  });
}

/** Sample one second on [0, 1). */
export function renderWave(beatHz: number, cols: number, rows: number): string[] {
  const levels = Array.from({ length: cols }, (_, column) => {
    const phase = (2 * Math.PI * beatHz * column) / cols;
    return (1 + Math.sin(phase)) / 2;
  });
  return draw(levels, rows);
}

/**
 * An example of how the noise moves: white jumps from sample to sample, brown wanders. Seeded, so
 * the server and the browser draw the same one, and its end meets its start.
 */
export function renderNoise(type: 'white' | 'pink' | 'brown', cols: number, rows: number) {
  let seed = 0x2545f491;
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 2 ** 32;
  };
  let levels = Array.from({ length: cols }, random);
  if (type !== 'white') {
    let sum = 0;
    const walk = levels.map((value) => (sum += value - 0.5));
    levels = walk.map((value, i) => value - (sum * (i + 1)) / cols);
  }
  const low = Math.min(...levels);
  const range = Math.max(...levels) - low || 1;
  return draw(
    levels.map((value) => (value - low) / range),
    rows
  );
}
