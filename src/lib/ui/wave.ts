import { t } from '../i18n';

const blocks = t('meter.blocks');
const steps = blocks.length - 1;

/** Sample one second on [0, 1), quantized to eighths of a character cell. */
export function renderWave(beatHz: number, cols: number, rows: number): string[] {
  const heights = Array.from({ length: cols }, (_, column) => {
    const phase = (2 * Math.PI * beatHz * column) / cols;
    return Math.round(((1 + Math.sin(phase)) / 2) * rows * steps);
  });

  return Array.from({ length: rows }, (_, row) => {
    const floor = (rows - row - 1) * steps;
    return heights.map((height) => blocks[Math.max(0, Math.min(steps, height - floor))]).join('');
  });
}
