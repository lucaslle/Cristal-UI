import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '../fixtures';
import { FIELDS, OPENED_ONLY, PARTS, frames, open } from './capture';

const components = JSON.parse(readFileSync(resolve(__dirname, '../../../../docs/generated/components.json'), 'utf8')).components as { tag: string }[];

test('every public component has a capture, and every field has its three sizes', async ({ page }) => {
  await open(page, 'light');
  const names = await frames(page);
  const captured = new Set(names.map((name) => name.split('--')[0]));
  const missing = components.map(({ tag }) => tag).filter((tag) => !captured.has(tag) && !(tag in PARTS) && !OPENED_ONLY.includes(tag));
  expect(missing, 'composants sans capture sur /captures').toEqual([]);
  const sizes = FIELDS.flatMap((tag) => ['s', 'm', 'l'].map((size) => `${tag}--${size}`));
  expect(sizes.filter((name) => !names.includes(name)), 'tailles de champ sans capture').toEqual([]);
});
