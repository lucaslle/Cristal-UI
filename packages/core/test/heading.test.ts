import { describe, expect, it } from 'vitest';
import { headingLevel, headingSize } from '../src/utils/heading';

describe('headingLevel', () => {
  it('keeps a whole level from 1 to 6, numbers written as text included', () => {
    expect([1, 2, 3, 4, 5, 6, '3'].map(headingLevel)).toEqual([1, 2, 3, 4, 5, 6, 3]);
  });

  it('falls back to 2 for any other value', () => {
    expect([0, 7, 2.5, NaN, undefined, null, '', 'h3'].map(headingLevel)).toEqual([2, 2, 2, 2, 2, 2, 2, 2]);
  });
});

describe('headingSize', () => {
  it('keeps each of the 36 level and size pairs', () => {
    for (let level = 1; level <= 6; level++) for (let size = 1; size <= 6; size++) expect(headingSize(level, size)).toBe(size);
  });

  it('follows the level when the size is missing or unknown', () => {
    expect([undefined, 0, 7, 1.5, NaN].map((size) => headingSize(4, size))).toEqual([4, 4, 4, 4, 4]);
    expect(headingSize(9, undefined)).toBe(2);
  });
});
