import { describe, expect, it } from 'vitest';
import { byField, listFromState, restore, toState } from '../src/utils/field-memory';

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

describe('restore', () => {
  it('waits for the field to be ready, then applies the change with the flag raised', async () => {
    let ready!: () => void;
    const field = { fromField: false, el: { componentOnReady: () => new Promise<void>((resolve) => (ready = resolve)) } as any };
    const seen: boolean[] = [];
    const done = restore(field, () => seen.push(field.fromField));
    expect(seen).toEqual([]);
    ready();
    await done;
    expect(seen).toEqual([true]);
    expect(field.fromField).toBe(false);
  });
});

describe('toState and listFromState', () => {
  it.each([
    ['texte', 'texte'],
    [3, '3'],
    [true, 'true'],
    [false, 'false'],
    [['a', 'b'], '["a","b"]'],
    [undefined, null],
    [null, null],
  ])('%j gives %j', (value, state) => {
    expect(toState(value as never)).toBe(state);
  });

  it('reads a list back', () => {
    expect(listFromState(toState(['urgent', 'client']))).toEqual(['urgent', 'client']);
  });

  it.each(['pas du json', '{"a":1}', '[1,2]', null])('ignores the unreadable state %j', (state) => {
    expect(listFromState(state)).toBeUndefined();
  });
});
