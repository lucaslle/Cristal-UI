import { describe, expect, it } from 'vitest';
import { areaKey, colorWords, contrastRatio, formatRatio, hexToHsv, hsvToHex, parseHex } from '../src/utils/color';
import { advancedEn } from '../src/utils/messages-advanced-en';
import { advancedFr } from '../src/utils/messages-advanced-fr';

describe('parseHex', () => {
  it('accepts 3 or 6 digits, with or without #, in any case', () => {
    expect(parseHex('#0F766E')).toBe('#0f766e');
    expect(parseHex(' 0f766e ')).toBe('#0f766e');
    expect(parseHex('#0f7')).toBe('#00ff77');
  });

  it('refuses transparency, names and anything else', () => {
    for (const text of ['#0f766e80', 'teal', '#xyz', '', '#12345']) expect(parseHex(text), text).toBeUndefined();
  });
});

describe('hexToHsv and hsvToHex', () => {
  it('go back and forth without loss, to one unit per channel', () => {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1000; i++) {
      const hex = `#${Math.floor(random() * 0xffffff).toString(16).padStart(6, '0')}`;
      const { h, s, v } = hexToHsv(hex);
      const back = hsvToHex(h, s, v);
      for (let c = 1; c < 7; c += 2) expect(Math.abs(parseInt(back.slice(c, c + 2), 16) - parseInt(hex.slice(c, c + 2), 16)), hex).toBeLessThanOrEqual(1);
    }
  });

  it('reads the primary colors', () => {
    expect(hexToHsv('#ff0000')).toEqual({ h: 0, s: 100, v: 100 });
    expect(hsvToHex(240, 100, 100)).toBe('#0000ff');
  });
});

describe('contrastRatio', () => {
  it('follows the WCAG formula, in both orders', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 2);
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
    expect(contrastRatio('#ffffff', '#0f766e')).toBeCloseTo(5.47, 2);
  });

  it('is shown rounded to one decimal, in the language', () => {
    expect(formatRatio(5.473, 'fr-FR')).toBe('5,5:1');
    expect(formatRatio(4.44, 'en-US')).toBe('4.4:1');
    expect(formatRatio(21, 'en-US')).toBe('21.0:1');
  });
});

describe('colorWords', () => {
  it('names the hue, then dark, light or grey', () => {
    expect(colorWords('#ff0000', advancedFr)).toBe('rouge');
    expect(colorWords('#0f766e', advancedFr)).toBe('cyan foncé');
    expect(colorWords('#0f766e', advancedEn)).toBe('dark cyan');
    expect(colorWords('#808080', advancedFr)).toBe('gris');
    expect(colorWords('#000000', advancedEn)).toBe('black');
    expect(colorWords('#ffffff', advancedFr)).toBe('blanc');
    expect(colorWords('#bfdbfe', advancedEn)).toBe('light blue');
    expect(colorWords('#6b8e8a', advancedFr)).toBe('cyan grisé');
  });
});

describe('areaKey', () => {
  it('moves saturation sideways and brightness up and down, by 1 or 10, within 0 and 100', () => {
    expect(areaKey('ArrowRight', false, 50, 50)).toEqual([51, 50]);
    expect(areaKey('ArrowLeft', true, 50, 50)).toEqual([40, 50]);
    expect(areaKey('ArrowUp', false, 50, 100)).toEqual([50, 100]);
    expect(areaKey('ArrowDown', true, 50, 5)).toEqual([50, 0]);
    expect(areaKey('Home', false, 50, 50)).toEqual([0, 50]);
    expect(areaKey('End', false, 50, 50)).toEqual([100, 50]);
    expect(areaKey('a', false, 50, 50)).toBeUndefined();
  });
});
