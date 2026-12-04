import { describe, expect, it } from 'vitest';
import { check, closure, importsOf, report, withMissing } from '../scripts/sizes.mjs';

const files: Record<string, string> = {
  'cr-a.js': 'import{a}from"./p-1.js";import"./p-2.js";export const A=1;',
  'cr-b.js': 'import{a}from"./p-1.js";export const B=1;',
  'p-1.js': 'import{c}from"./p-3.js";export const a=1;',
  'p-2.js': 'export const b=1;',
  'p-3.js': 'import{a}from"./p-1.js";export const c=1;',
};
const read = (file: string) => files[file];
const measures = { components: { 'cr-a': 900, 'cr-b': 2000 }, total: 5000, tokens: 300 };

describe('importsOf', () => {
  it('lists the neighbour files a module imports', () => {
    expect(importsOf(files['cr-a.js'])).toEqual(['p-1.js', 'p-2.js']);
  });
});

describe('closure', () => {
  it('follows imports step by step, each file once, even in a cycle', () => {
    expect([...closure('cr-a.js', read)].sort()).toEqual(['cr-a.js', 'p-1.js', 'p-2.js', 'p-3.js']);
    expect([...closure('cr-b.js', read)].sort()).toEqual(['cr-b.js', 'p-1.js', 'p-3.js']);
  });
});

describe('check', () => {
  it('flags a size over its limit and a size without limit', () => {
    const rows = check(measures, { total: 6000, tokens: 300, 'cr-a': 800 });
    expect(rows.find((row) => row.name === 'cr-a')).toMatchObject({ size: 900, limit: 800, state: 'over' });
    expect(rows.find((row) => row.name === 'cr-b')).toMatchObject({ state: 'missing' });
    expect(rows.find((row) => row.name === 'tokens')).toMatchObject({ state: 'ok' });
  });
});

describe('withMissing', () => {
  it('adds size + 10 % rounded up to the hundred, and keeps existing limits', () => {
    expect(withMissing(measures, { 'cr-a': 850 })).toEqual({ 'cr-a': 850, 'cr-b': 2200, total: 5500, tokens: 400 });
  });
});

describe('report', () => {
  it('shows the change against the baseline, and folds the unchanged sizes', () => {
    const limits = withMissing(measures, {});
    const text = report(measures, limits, { components: { 'cr-a': 800, 'cr-b': 2000 }, total: 5000, tokens: 300 });
    const [moved, still] = text.split('<details>');
    expect(moved).toContain('| `cr-a` | 0,9 ko | +0,1 ko |');
    expect(still).toContain('3 mesures sans changement');
    expect(still).toContain('| `cr-b` | 2,0 ko | = |');
  });

  it('has no change column values without a baseline', () => {
    expect(report(measures, withMissing(measures, {}), undefined)).toContain('| `cr-a` | 0,9 ko | — |');
  });
});
