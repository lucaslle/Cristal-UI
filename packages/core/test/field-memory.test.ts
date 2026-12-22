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
    const field = { fromField: false, name: 'ville', el: { localName: 'cr-input', componentOnReady: () => new Promise<void>((resolve) => (ready = resolve)) } as any };
    const seen: unknown[] = [];
    const done = restore(field, toState(field, 'Lyon')!, (state) => seen.push(state, field.fromField));
    expect(seen).toEqual([]);
    ready();
    await done;
    expect(seen).toEqual(['Lyon', true]);
    expect(field.fromField).toBe(false);
  });

  it("ignores another field's state, which Firefox can hand over", async () => {
    const field = (localName: string, name?: string) => ({ name, el: { localName } as any });
    const seen: string[] = [];
    const city = field('cr-input', 'ville');
    for (const other of [field('cr-textarea', 'ville'), field('cr-input', 'nom'), field('cr-input')]) await restore(city, toState(other, 'x')!, (state) => seen.push(state));
    expect(seen).toEqual([]);
  });
});

describe('toState and listFromState', () => {
  it.each([
    ['texte', 'cr-input ville=texte'],
    [3, 'cr-input ville=3'],
    [true, 'cr-input ville=true'],
    [false, 'cr-input ville=false'],
    [['a', 'b'], 'cr-input ville=["a","b"]'],
    [undefined, null],
    [null, null],
  ])('%j gives %j', (value, state) => {
    expect(toState({ name: 'ville', el: { localName: 'cr-input' } as any }, value as never)).toBe(state);
  });

  it('reads a list back', async () => {
    const field = { name: 'tags', el: { localName: 'cr-tag-input' } as any };
    let list: string[] | undefined;
    await restore(field, toState(field, ['urgent', 'client'])!, (state) => (list = listFromState(state)));
    expect(list).toEqual(['urgent', 'client']);
  });

  it.each(['pas du json', '{"a":1}', '[1,2]', null])('ignores the unreadable state %j', (state) => {
    expect(listFromState(state)).toBeUndefined();
  });
});
