import { describe, expect, it } from 'vitest';
import { extraCurrents, initialOf, narrowQuery, narrowRule } from '../src/utils/sidebar';

const link = (current?: string) => ({ getAttribute: (name: string) => (name === 'aria-current' ? (current ?? null) : null) }) as unknown as Element;

describe('extraCurrents', () => {
  it('keeps the first current page and returns the others', () => {
    const [a, b, c, d] = [link(), link('page'), link(), link('page')];
    expect(extraCurrents([a, b, c, d])).toEqual([d]);
  });

  it('returns nothing with one current page or none', () => {
    expect(extraCurrents([link('page'), link()])).toEqual([]);
    expect(extraCurrents([link(), link('true')])).toEqual([]);
  });
});

describe('initialOf', () => {
  it('gives the first letter or digit, in capitals', () => {
    expect(initialOf('réglages')).toBe('R');
    expect(initialOf('  « Écrans »')).toBe('É');
    expect(initialOf('3 commandes')).toBe('3');
    expect(initialOf('…')).toBe('');
  });
});

describe('narrowQuery and narrowRule', () => {
  it('match screens strictly narrower than the breakpoint', () => {
    expect(narrowQuery(768)).toBe('(max-width: 767.98px)');
    expect(narrowRule(768, ':host{display:none}')).toBe('@media (max-width: 767.98px){:host{display:none}}');
  });
});
