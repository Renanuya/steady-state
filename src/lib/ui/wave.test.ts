import { describe, expect, it } from 'vitest';
import { t } from '../i18n';
import { renderNoise, renderWave } from './wave';

describe('renderWave', () => {
  it('samples the baseline, peak, baseline and trough in that order', () => {
    expect(renderWave(1, 4, 3)).toEqual([' █  ', '▄█▄ ', '███ ']);
  });

  it.each([4, 10, 14])('shows exactly %i complete cycles in one second', (beatHz) => {
    const cols = 173;
    const plot = renderWave(beatHz, cols, 5);
    const middle = Array.from(plot[2], (block) => t('meter.blocks').indexOf(block) > 4);
    const rises = middle.filter((high, i) => high && !middle[(i + cols - 1) % cols]);
    const falls = middle.filter((high, i) => !high && middle[(i + cols - 1) % cols]);
    expect(rises).toHaveLength(beatHz);
    expect(falls).toHaveLength(beatHz);
  });

  it.each([
    [120, 6],
    [57, 5],
    [200, 7],
    [1, 1],
    [0, 3],
    [3, 0]
  ])('keeps the full %i by %i grid, including blank cells', (cols, rows) => {
    const plot = renderWave(10, cols, rows);
    expect(plot).toEqual(renderWave(10, cols, rows));
    expect(plot).toHaveLength(rows);
    for (const line of plot) {
      expect(line).toHaveLength(cols);
      expect(line).toMatch(/^[ ▁▂▃▄▅▆▇█]*$/);
    }
  });
});

describe('renderNoise', () => {
  const heights = (plot: string[]) =>
    Array.from({ length: plot[0].length }, (_, i) =>
      plot.reduce((sum, line) => sum + t('meter.blocks').indexOf(line[i]), 0)
    );

  it('is the same every time, uses the full height and tells the two noises apart', () => {
    const jumps = (['white', 'brown'] as const).map((type) => {
      const plot = renderNoise(type, 160, 4);
      expect(plot).toEqual(renderNoise(type, 160, 4));
      const columns = heights(plot);
      expect(Math.min(...columns)).toBe(0);
      expect(Math.max(...columns)).toBe(32);
      // Includes the step from the last column back to the first, where the loop closes.
      return Math.max(...columns.map((height, i) => Math.abs(height - columns.at(i - 1)!)));
    });
    expect(jumps[0]).toBeGreaterThan(3 * jumps[1]);
  });
});
