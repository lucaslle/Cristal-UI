import { describe, expect, it } from 'vitest';
import { canRun, carouselStep, slideLabel } from '../src/utils/carousel';
import { advancedEn } from '../src/utils/messages-advanced-en';
import { advancedFr } from '../src/utils/messages-advanced-fr';

describe('carouselStep', () => {
  it('moves to the neighbour in the middle', () => {
    expect(carouselStep(2, 5, 1, false)).toBe(3);
    expect(carouselStep(2, 5, -1, false)).toBe(1);
  });

  it('stays at the edges without loop', () => {
    expect(carouselStep(4, 5, 1, false)).toBe(4);
    expect(carouselStep(0, 5, -1, false)).toBe(0);
  });

  it('wraps around with loop', () => {
    expect(carouselStep(4, 5, 1, true)).toBe(0);
    expect(carouselStep(0, 5, -1, true)).toBe(4);
  });
});

describe('slideLabel', () => {
  it('puts the title before the position', () => {
    expect(slideLabel(2, 5, 'Face', advancedFr)).toBe('Face, 2 sur 5');
    expect(slideLabel(2, 5, undefined, advancedFr)).toBe('2 sur 5');
    expect(slideLabel(1, 3, '', advancedEn)).toBe('1 of 3');
  });
});

describe('canRun', () => {
  it('runs only with autoplay, two slides or more, and no stop', () => {
    expect(canRun('none', true, 3)).toBe(true);
    expect(canRun('none', false, 3)).toBe(false);
    expect(canRun('none', true, 1)).toBe(false);
    for (const stop of ['hover', 'hidden', 'focus', 'user'] as const) expect(canRun(stop, true, 3)).toBe(false);
  });
});
