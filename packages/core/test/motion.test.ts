import { describe, expect, it } from 'vitest';
import { toMs } from '../src/utils/motion';

describe('toMs', () => {
  it('reads seconds and milliseconds', () => {
    expect(toMs('0.2s')).toBe(200);
    expect(toMs(' .15s ')).toBe(150);
    expect(toMs('300ms')).toBe(300);
  });

  it('returns undefined for anything else, so the caller keeps its value', () => {
    expect(toMs('')).toBeUndefined();
    expect(toMs('var(--x)')).toBeUndefined();
    expect(toMs('fast')).toBeUndefined();
  });
});
