import { describe, expect, it } from 'vitest';
import { inChristmas } from './season';

describe('inChristmas', () => {
  it.each([
    ['2026-11-30', false],
    ['2026-12-01', true],
    ['2027-01-06', true],
    ['2027-01-07', false],
  ])('%s is %s', (day, on) => {
    expect(inChristmas(new Date(`${day}T12:00:00`))).toBe(on);
  });
});
