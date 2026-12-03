import { describe, expect, it } from 'vitest';
import { byField } from '../src/utils/field-memory';

describe('byField', () => {
  it('raises the flag only while the change is applied', () => {
    const field = { fromField: false };
    let during = false;
    byField(field, () => (during = field.fromField));
    expect(during).toBe(true);
    expect(field.fromField).toBe(false);
  });

  it('lowers the flag even when the change throws', () => {
    const field = { fromField: false };
    expect(() =>
      byField(field, () => {
        throw new Error('boom');
      }),
    ).toThrow('boom');
    expect(field.fromField).toBe(false);
  });
});
