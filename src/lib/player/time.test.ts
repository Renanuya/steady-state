import { expect, test } from 'vitest';
import { clock, Countdown } from './time';

test('clock pads minutes and seconds and adds hours only when needed', () => {
  expect(clock(0)).toBe('00:00');
  expect(clock(61.9)).toBe('01:01');
  expect(clock(3599)).toBe('59:59');
  expect(clock(3661)).toBe('1:01:01');
  expect(clock(-3)).toBe('00:00');
});

test('the countdown follows wall time and freezes while held', () => {
  const timer = new Countdown();
  expect(timer.left(0)).toBeNull();
  timer.set(1500, 0, false);
  expect(timer.left(60_000)).toBe(1500);
  timer.run(100_000);
  timer.run(110_000);
  expect(timer.left(160_000)).toBe(1440);
  timer.hold(160_000);
  expect(timer.left(900_000)).toBe(1440);
  timer.run(900_000);
  // A tab that slept past the end reports zero, not a negative time.
  expect(timer.left(9_000_000)).toBe(0);
  timer.set(null, 0, true);
  expect(timer.left(1)).toBeNull();
});
