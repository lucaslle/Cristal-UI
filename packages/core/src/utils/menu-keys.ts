import { ListOption, keyMove, matchIndex } from './listbox';
import { nextTyped } from './selection';

export type Typed = { text: string; at: number };

export type MenuKey =
  | { kind: 'move'; index: number }
  | { kind: 'type'; index: number; typed: Typed }
  | { kind: 'pick' }
  | { kind: 'escape' }
  | { kind: 'tab' };

/** Effet d'une touche dans un menu ouvert (tableau des touches de cr-menu) ; undefined si elle ne le concerne pas. */
export const menuKey = (key: string, modifiers: Pick<KeyboardEvent, 'ctrlKey' | 'metaKey' | 'altKey'>, items: ListOption[], active: number, typed: Typed): MenuKey | undefined => {
  const move = keyMove(key, items, active);
  if (move !== undefined) return { kind: 'move', index: move };
  if (key === 'Enter' || key === ' ') return { kind: 'pick' };
  if (key === 'Escape') return { kind: 'escape' };
  if (key === 'Tab') return { kind: 'tab' };
  if (key.length !== 1 || modifiers.ctrlKey || modifiers.metaKey || modifiers.altKey) return undefined;
  const next = nextTyped(typed, key);
  return { kind: 'type', index: matchIndex(items, next.text, next.text.length > 1 ? active - 1 : active), typed: next };
};
