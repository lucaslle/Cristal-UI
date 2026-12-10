import { afterEach, describe, expect, it } from 'vitest';
import { formatEventDate } from '../src/utils/timeline';

const zone = process.env.TZ;
const plain = (text: string) => text.replace(/\s/g, ' ');

describe('formatEventDate', () => {
  afterEach(() => {
    process.env.TZ = zone;
  });

  it('formats a date alone without shifting the day, even west of Greenwich', () => {
    process.env.TZ = 'America/New_York';
    expect(formatEventDate('2026-12-03', 'fr-FR')).toBe('3 décembre 2026');
    expect(formatEventDate('2026-12-03', 'en-US')).toBe('December 3, 2026');
  });

  it('adds the time when there is one', () => {
    process.env.TZ = 'Europe/Paris';
    expect(plain(formatEventDate('2026-12-01T09:12', 'fr-FR'))).toBe('1 décembre 2026 à 09:12');
    expect(plain(formatEventDate('2026-12-01T09:12', 'en-US'))).toBe('December 1, 2026 at 9:12 AM');
  });

  it('gives back a string it cannot read', () => {
    expect(formatEventDate('hier', 'fr-FR')).toBe('hier');
  });
});
