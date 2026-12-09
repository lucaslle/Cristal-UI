import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { menuKey } from '../src/utils/menu-keys';

const items = ['Ouvrir', 'Dupliquer', 'Archiver!', 'Supprimer', 'Dupliquer ailleurs'].map((label) => ({ value: label, label: label.replace('!', ''), disabled: label.endsWith('!') }));
const none = { ctrlKey: false, metaKey: false, altKey: false };
const fresh = { text: '', at: 0 };
const key = (name: string, active = 0, typed = fresh, modifiers = none) => menuKey(name, modifiers, items, active, typed);

beforeEach(() => vi.useFakeTimers({ now: 10_000 }));
afterEach(() => vi.useRealTimers());

describe('menuKey', () => {
  test('arrows move, skipping unavailable actions, without looping', () => {
    expect(key('ArrowDown', 1)).toEqual({ kind: 'move', index: 3 });
    expect(key('ArrowUp', 3)).toEqual({ kind: 'move', index: 1 });
    expect(key('ArrowUp', 0)).toEqual({ kind: 'move', index: 0 });
  });

  test('Home and End go to the first and last available action', () => {
    expect(key('Home', 3)).toEqual({ kind: 'move', index: 0 });
    expect(key('End', 0)).toEqual({ kind: 'move', index: 4 });
  });

  test('Enter and Space pick, Escape closes with focus, Tab closes without it', () => {
    expect(key('Enter')).toEqual({ kind: 'pick' });
    expect(key(' ')).toEqual({ kind: 'pick' });
    expect(key('Escape')).toEqual({ kind: 'escape' });
    expect(key('Tab')).toEqual({ kind: 'tab' });
  });

  test('letters search the next action that starts with them', () => {
    const first = key('d', 0);
    expect(first).toEqual({ kind: 'type', index: 1, typed: { text: 'd', at: 10_000 } });
    vi.advanceTimersByTime(100);
    expect(key('u', 1, (first as { typed: { text: string; at: number } }).typed)).toEqual({ kind: 'type', index: 1, typed: { text: 'du', at: 10_100 } });
    expect(key('d', 1)).toMatchObject({ kind: 'type', index: 4 });
    expect(key('a', 0)).toMatchObject({ kind: 'type', index: -1 });
  });

  test('letters with Ctrl, Cmd or Alt and other keys do nothing', () => {
    expect(key('d', 0, fresh, { ...none, ctrlKey: true })).toBeUndefined();
    expect(key('d', 0, fresh, { ...none, metaKey: true })).toBeUndefined();
    expect(key('d', 0, fresh, { ...none, altKey: true })).toBeUndefined();
    expect(key('F2')).toBeUndefined();
  });
});
