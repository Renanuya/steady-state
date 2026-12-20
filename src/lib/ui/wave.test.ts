import { describe, expect, it } from 'vitest';
import { t } from '../i18n';
import { renderWave } from './wave';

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
