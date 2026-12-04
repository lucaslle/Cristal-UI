import { describe, expect, it } from 'vitest';
import { effectiveDensity, savedChoice } from '../src/utils/table-density';

describe('effectiveDensity', () => {
  it('takes the table own density first, then the container, then normal', () => {
    expect(effectiveDensity('comfortable', 'compact')).toBe('comfortable');
    expect(effectiveDensity(undefined, 'compact')).toBe('compact');
    expect(effectiveDensity(undefined, '')).toBe('normal');
    expect(effectiveDensity(undefined, 'dense')).toBe('normal');
  });
});

describe('savedChoice', () => {
  it('keeps a density the person chose, normal included', () => {
    expect(savedChoice({ density: 'normal', densityChosen: true })).toBe('normal');
    expect(savedChoice({ density: 'compact', densityChosen: true })).toBe('compact');
  });

  it('reads an older saved normal as no choice, but keeps compact and comfortable', () => {
    expect(savedChoice({ density: 'normal' })).toBeUndefined();
    expect(savedChoice({ density: 'comfortable' })).toBe('comfortable');
    expect(savedChoice(undefined)).toBeUndefined();
    expect(savedChoice({ density: 'dense' as never, densityChosen: true })).toBeUndefined();
  });
});
