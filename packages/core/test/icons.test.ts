import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { iconName } from '../src/icons/define';
import * as paths from '../src/icons/paths';

describe('icons', () => {
  it('names the HTML elements in kebab case', () => {
    expect(iconName('iconSearch')).toBe('search');
    expect(iconName('iconChevronDown')).toBe('chevron-down');
    expect(iconName('iconExternalLink')).toBe('external-link');
  });

  it('gives every icon its React component', () => {
    const react = readFileSync(new URL('../../react/src/icons.tsx', import.meta.url), 'utf8');
    for (const key of Object.keys(paths)) {
      const name = `CrIcon${key.slice('icon'.length)}`;
      expect(react).toContain(`export const ${name} = /* @__PURE__ */ icon('${name}', ${key});`);
    }
  });

  it('draws every icon inside the 24 × 24 grid', () => {
    for (const [key, ds] of Object.entries(paths)) {
      const absolute = ds.flatMap((d) => [...d.matchAll(/[ML]\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/g)].flatMap((m) => [Number(m[1]), Number(m[2])]));
      for (const value of absolute) {
        expect(value, key).toBeGreaterThanOrEqual(0);
        expect(value, key).toBeLessThanOrEqual(24);
      }
    }
  });

  it('no component copies a path of the set', () => {
    const src = new URL('../src/', import.meta.url);
    const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((file) => /\.(tsx?|css)$/.test(file) && !file.startsWith('icons/') && file !== 'components.d.ts');
    // Un tracé court (M5 12h14) peut appartenir à un autre dessin : seuls les tracés d'au moins 10 caractères sont cherchés.
    const traces = Object.entries(paths).flatMap(([key, ds]) => [...ds, ...(ds.length > 1 ? [ds.join('')] : [])].filter((d) => d.length >= 10).map((d) => [key, d]));
    const copies = new Set(files.flatMap((file) => traces.filter(([, d]) => readFileSync(new URL(file, src), 'utf8').includes(d)).map(([key]) => `${file}: ${key}`)));
    expect([...copies]).toEqual([]);
  });
});
