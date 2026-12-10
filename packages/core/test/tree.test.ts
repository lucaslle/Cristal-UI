import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkState, positionOf, treeCheck, treeKey, visibleNodes, type TreeNode } from '../src/utils/tree';

type Spec = [label: string, options?: { expanded?: boolean; disabled?: boolean; children?: Spec[] }];

/** Construit les nœuds comme readTree, dans l'ordre du document. */
const build = (specs: Spec[]) => {
  const nodes: TreeNode[] = [];
  const walk = (list: Spec[], parent: number, level: number) =>
    list.forEach(([label, options = {}]) => {
      const index = nodes.length;
      nodes.push({ value: label.toLowerCase(), label, level, parent, children: [], expanded: !!options.expanded, disabled: !!options.disabled });
      if (parent >= 0) nodes[parent].children.push(index);
      walk(options.children ?? [], index, level + 1);
    });
  walk(specs, -1, 1);
  return nodes;
};

// 0 Informatique (ouverte) > 1 Ordinateurs (ouverte) > 2 Portables, 3 Fixes (désactivé) ; 4 Écrans ; 5 Maison (fermée) > 6 Cuisine ; 7 Jardin
const nodes = build([
  ['Informatique', { expanded: true, children: [['Ordinateurs', { expanded: true, children: [['Portables'], ['Fixes', { disabled: true }]] }], ['Écrans']] }],
  ['Maison', { children: [['Cuisine']] }],
  ['Jardin'],
]);
const visible = visibleNodes(nodes);
const typed = { text: '', at: 0 };
const key = (name: string, active: number) => treeKey(name, nodes, visible, active, typed);

describe('visibleNodes and positionOf', () => {
  it('lists the nodes whose parents are all open, in document order', () => {
    expect(visible).toEqual([0, 1, 2, 3, 4, 5, 7]);
  });

  it('gives the position among siblings and their count', () => {
    expect(positionOf(nodes, 4)).toEqual({ position: 2, size: 2 });
    expect(positionOf(nodes, 7)).toEqual({ position: 3, size: 3 });
  });
});

describe('treeKey', () => {
  beforeEach(() => vi.useFakeTimers({ now: 10_000 }));

  it('moves among visible nodes, disabled ones included, without wrapping', () => {
    expect(key('ArrowDown', 2)).toEqual({ kind: 'focus', index: 3 });
    expect(key('ArrowUp', 5)).toEqual({ kind: 'focus', index: 4 });
    expect(key('ArrowDown', 7)).toBeUndefined();
    expect(key('Home', 4)).toEqual({ kind: 'focus', index: 0 });
    expect(key('End', 0)).toEqual({ kind: 'focus', index: 7 });
  });

  it('right arrow opens a closed branch, then goes to its first child; nothing on a leaf', () => {
    expect(key('ArrowRight', 5)).toEqual({ kind: 'expand', index: 5 });
    expect(key('ArrowRight', 1)).toEqual({ kind: 'focus', index: 2 });
    expect(key('ArrowRight', 2)).toBeUndefined();
  });

  it('left arrow closes an open branch, or goes to the parent', () => {
    expect(key('ArrowLeft', 1)).toEqual({ kind: 'collapse', index: 1 });
    expect(key('ArrowLeft', 2)).toEqual({ kind: 'focus', index: 1 });
    expect(key('ArrowLeft', 7)).toBeUndefined();
  });

  it('* opens the sibling branches; Enter and Space select', () => {
    expect(key('*', 7)).toEqual({ kind: 'expandSiblings', index: 7 });
    expect(key('Enter', 3)).toEqual({ kind: 'select', index: 3 });
    expect(key(' ', 2)).toEqual({ kind: 'select', index: 2 });
  });

  it('letters find the next visible node, two quick letters making one search', () => {
    expect(key('j', 0)).toMatchObject({ kind: 'type', index: 7 });
    const first = treeKey('f', nodes, visible, 0, typed)!;
    expect(first).toMatchObject({ kind: 'type', index: 3 });
    expect(treeKey('i', nodes, visible, 3, (first as { typed: typeof typed }).typed)).toMatchObject({ kind: 'type', index: 3 });
  });
});

describe('treeCheck and checkState', () => {
  it('checking a branch checks its enabled descendants, not the disabled one', () => {
    const checked = treeCheck(nodes, new Set(), 1);
    expect([...checked].sort()).toEqual(['ordinateurs', 'portables']);
    expect(checkState(nodes, checked, 1)).toBe(true);
    expect(checkState(nodes, checked, 3)).toBe(false);
    expect(checkState(nodes, checked, 0)).toBe('mixed');
  });

  it('a parent becomes checked when all its enabled leaves are, and mixed again when one is unchecked', () => {
    const all = treeCheck(nodes, treeCheck(nodes, new Set(), 1), 4);
    expect(checkState(nodes, all, 0)).toBe(true);
    expect(all.has('informatique')).toBe(true);
    const less = treeCheck(nodes, all, 2);
    expect(checkState(nodes, less, 1)).toBe(false);
    expect(checkState(nodes, less, 0)).toBe('mixed');
    expect(less.has('informatique')).toBe(false);
  });
});
