import { describe, expect, it } from 'vitest';
import { sessions } from '../../content/sessions';
import { nearest, position, scalePosition } from './dial';

describe('dial', () => {
  it('puts tones at their beat on the printed scale and noise beside it', () => {
    for (const session of sessions) {
      const at = position(session);
      if (session.tone) expect(at).toBe(scalePosition(session.tone.timeline[0].beatHz));
      else expect(at).toBeGreaterThan(scalePosition(16));
      expect(at).toBeGreaterThan(0);
      expect(at).toBeLessThan(100);
    }
  });

  it('tunes to the nearest station from any point', () => {
    for (const session of sessions) {
      expect(nearest(sessions, position(session))).toBe(session);
      expect(nearest(sessions, position(session) + 2)).toBe(session);
    }
    expect(nearest(sessions, -5).slug).toBe('theta-6');
    expect(nearest(sessions, 105).slug).toBe('white-noise');
  });
});
