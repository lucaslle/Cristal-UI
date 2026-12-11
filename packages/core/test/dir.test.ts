import { describe, expect, it, vi } from 'vitest';
import { afterEnd, inlineShift, isRtl, logicalKey } from '../src/utils/dir';

// Vitest tourne sans DOM : le sens calculé est simulé.
const el = (direction: string) => ({ direction }) as unknown as Element;
vi.stubGlobal('getComputedStyle', (element: { direction: string }) => ({ direction: element.direction }));

describe('isRtl', () => {
  it('reads the computed direction', () => {
    expect(isRtl(el('rtl'))).toBe(true);
    expect(isRtl(el('ltr'))).toBe(false);
  });
});

describe('logicalKey', () => {
  it('swaps left and right arrows right to left', () => {
    expect(logicalKey('ArrowLeft', el('rtl'))).toBe('ArrowRight');
    expect(logicalKey('ArrowRight', el('rtl'))).toBe('ArrowLeft');
  });

  it('keeps every other key, and every key left to right', () => {
    for (const key of ['ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', 'a'])
      expect(logicalKey(key, el('rtl'))).toBe(key);
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp']) expect(logicalKey(key, el('ltr'))).toBe(key);
  });
});

describe('inlineShift', () => {
  // Un segment de 60 px placé à 40 px du bord gauche d'un groupe de 200 px.
  const target = (direction: string) => ({ offsetLeft: 40, offsetWidth: 60, direction }) as unknown as HTMLElement;
  const container = (direction: string) => ({ clientWidth: 200, direction }) as unknown as HTMLElement;

  it('moves from the left edge left to right', () => expect(inlineShift(target('ltr'), container('ltr'))).toBe(40));
  it('moves from the right edge, toward the left, right to left', () => expect(inlineShift(target('rtl'), container('rtl'))).toBe(-100));
});

describe('afterEnd', () => {
  const box = { left: 10, right: 70 } as DOMRect;
  vi.stubGlobal('innerWidth', 1000);

  it('starts after the right edge left to right', () => expect(afterEnd(box, el('ltr'), 8)).toBe('78px'));
  it('starts after the left edge, counted from the right, right to left', () => expect(afterEnd(box, el('rtl'), 8)).toBe('998px'));
});
