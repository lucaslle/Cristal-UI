import { describe, expect, it } from 'vitest';
import { initialSizes, panelKey, resizeAt, toggleAt } from '../src/utils/panels';

const sum = (sizes: number[]) => sizes.reduce((a, b) => a + b, 0);
const open = (min = 0, max = 100) => ({ min, max });

describe('initialSizes', () => {
  it('shares the rest equally between panels without a size', () => {
    expect(initialSizes([undefined, undefined], [open(), open()])).toEqual([50, 50]);
    expect(initialSizes([40, undefined, undefined], [open(), open(), open()])).toEqual([40, 30, 30]);
  });

  it('brings sizes back within limits, then to a total of 100', () => {
    const sizes = initialSizes([10, 95], [open(20), open(0, 70)]);
    expect(sizes[0]).toBeGreaterThanOrEqual(20);
    expect(sizes[1]).toBeLessThanOrEqual(70);
    expect(sum(sizes)).toBeCloseTo(100);
  });

  it('scales minimums down when they add up to more than 100', () => {
    const sizes = initialSizes([undefined, undefined], [open(80), open(80)]);
    expect(sizes).toEqual([50, 50]);
  });
});

describe('resizeAt', () => {
  it('moves the boundary and keeps the total', () => {
    expect(resizeAt([50, 50], [open(), open()], 0, 10)).toEqual([60, 40]);
    expect(resizeAt([30, 30, 40], [open(), open(), open()], 1, -5)).toEqual([30, 25, 45]);
  });

  it('stops at the first limit reached on either side', () => {
    expect(resizeAt([50, 50], [open(20, 70), open(0, 100)], 0, 40)).toEqual([70, 30]);
    expect(resizeAt([50, 50], [open(), open(35)], 0, 40)).toEqual([65, 35]);
    expect(resizeAt([50, 50], [open(20), open()], 0, -Infinity)).toEqual([20, 80]);
  });
});

describe('toggleAt', () => {
  it('folds a panel to 0 and gives its room to the neighbour', () => {
    expect(toggleAt([75, 25], [open(), open()], 1, 0, 25)).toEqual([100, 0]);
  });

  it('unfolds to the previous size, taken from the neighbour within its limits', () => {
    expect(toggleAt([100, 0], [open(), open()], 1, 0, 25)).toEqual([75, 25]);
    expect(toggleAt([100, 0], [open(90), open()], 1, 0, 25)).toEqual([90, 10]);
  });
});

describe('panelKey', () => {
  it('moves the boundary 1 by arrow, 10 with Shift, to the end with Home and End', () => {
    expect(panelKey('ArrowRight', false, 'horizontal')).toBe(1);
    expect(panelKey('ArrowLeft', true, 'horizontal')).toBe(-10);
    expect(panelKey('ArrowDown', false, 'vertical')).toBe(1);
    expect(panelKey('ArrowUp', false, 'vertical')).toBe(-1);
    expect(panelKey('ArrowDown', false, 'horizontal')).toBeUndefined();
    expect(panelKey('Home', false, 'horizontal')).toBe(-Infinity);
    expect(panelKey('End', false, 'vertical')).toBe(Infinity);
    expect(panelKey('a', false, 'horizontal')).toBeUndefined();
  });
});
