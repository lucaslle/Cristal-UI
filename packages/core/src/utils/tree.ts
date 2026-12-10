import { matchIndex } from './listbox';
import { nextTyped } from './selection';

export type TreeNode = {
  value: string;
  label: string;
  /** 1 à la racine. */
  level: number;
  /** Index du parent, -1 à la racine. */
  parent: number;
  children: number[];
  expanded: boolean;
  disabled: boolean;
  el?: Element;
};

export type Typed = { text: string; at: number };

export type TreeKey =
  | { kind: 'focus' | 'expand' | 'collapse' | 'expandSiblings' | 'select'; index: number }
  | { kind: 'type'; index: number; typed: Typed };

/** Les nœuds décrits par les tag imbriqués dans host, dans l'ordre du document. Lus par `children`, sans `:scope` (rendu serveur). */
export const readTree = (host: Element, tag: string): TreeNode[] => {
  const nodes: TreeNode[] = [];
  const walk = (parentEl: Element, parent: number, level: number) => {
    for (const el of Array.from(parentEl.children)) {
      if (el.localName !== tag) continue;
      const index = nodes.length;
      // Une branche désactivée désactive tout ce qu'elle contient.
      const disabled = el.hasAttribute('disabled') || (parent >= 0 && nodes[parent].disabled);
      nodes.push({ value: el.getAttribute('value') ?? '', label: el.getAttribute('label') ?? '', level, parent, children: [], expanded: el.hasAttribute('expanded'), disabled, el });
      if (parent >= 0) nodes[parent].children.push(index);
      walk(el, index, level + 1);
    }
  };
  walk(host, -1, 1);
  return nodes;
};

/** Les nœuds dont tous les parents sont ouverts, dans l'ordre du document. */
export const visibleNodes = (nodes: TreeNode[]) => {
  const shown: boolean[] = [];
  return nodes.flatMap((node, index) => ((shown[index] = node.parent < 0 || (shown[node.parent] && nodes[node.parent].expanded)) ? [index] : []));
};

const siblingsOf = (nodes: TreeNode[], index: number) => (nodes[index].parent < 0 ? nodes.flatMap((node, i) => (node.parent < 0 ? [i] : [])) : nodes[nodes[index].parent].children);

/** Position parmi les frères (1 pour le premier) et leur nombre : aria-posinset et aria-setsize. */
export const positionOf = (nodes: TreeNode[], index: number) => {
  const siblings = siblingsOf(nodes, index);
  return { position: siblings.indexOf(index) + 1, size: siblings.length };
};

/** Effet d'une touche sur le nœud active (modèle « Tree View » des ARIA Authoring Practices) ; undefined si elle ne le concerne pas. */
export const treeKey = (key: string, nodes: TreeNode[], visible: number[], active: number, typed: Typed): TreeKey | undefined => {
  const at = visible.indexOf(active);
  const node = nodes[active];
  const focus = (index: number | undefined) => (index === undefined ? undefined : { kind: 'focus' as const, index });
  switch (key) {
    case 'ArrowDown':
      return focus(visible[at + 1]);
    case 'ArrowUp':
      return focus(at > 0 ? visible[at - 1] : undefined);
    case 'Home':
      return focus(visible[0]);
    case 'End':
      return focus(visible[visible.length - 1]);
    case 'ArrowRight':
      if (!node.children.length) return undefined;
      return node.expanded ? focus(node.children[0]) : { kind: 'expand', index: active };
    case 'ArrowLeft':
      if (node.children.length && node.expanded) return { kind: 'collapse', index: active };
      return focus(node.parent >= 0 ? node.parent : undefined);
    case '*':
      return { kind: 'expandSiblings', index: active };
    case 'Enter':
    case ' ':
      return { kind: 'select', index: active };
  }
  if (key.length !== 1) return undefined;
  const next = nextTyped(typed, key);
  // Les nœuds désactivés restent trouvables : la personne doit savoir qu'ils existent.
  const options = visible.map((index) => ({ value: nodes[index].value, label: nodes[index].label, disabled: false }));
  const found = matchIndex(options, next.text, next.text.length > 1 ? at - 1 : at);
  return { kind: 'type', index: found < 0 ? active : visible[found], typed: next };
};

export const descendantsOf = (nodes: TreeNode[], index: number): number[] => nodes[index].children.flatMap((child) => [child, ...descendantsOf(nodes, child)]);

const leavesOf = (nodes: TreeNode[], index: number) => [index, ...descendantsOf(nodes, index)].filter((i) => !nodes[i].children.length && !nodes[i].disabled);

/** Coche d'un nœud : une branche est cochée si toutes ses feuilles actives le sont, partiellement (mixed) si une partie l'est. */
export const checkState = (nodes: TreeNode[], checked: Set<string>, index: number): boolean | 'mixed' => {
  const leaves = leavesOf(nodes, index);
  if (!nodes[index].children.length || !leaves.length) return checked.has(nodes[index].value);
  const count = leaves.filter((leaf) => checked.has(nodes[leaf].value)).length;
  return count === 0 ? false : count === leaves.length ? true : 'mixed';
};

/** Coche ou décoche index et ses descendants actifs, puis range les branches entièrement cochées dans l'ensemble. */
export const treeCheck = (nodes: TreeNode[], checked: Set<string>, index: number) => {
  const next = new Set(checked);
  const on = checkState(nodes, checked, index) !== true;
  for (const i of [index, ...descendantsOf(nodes, index)]) {
    if (nodes[i].disabled) continue;
    if (on) next.add(nodes[i].value);
    else next.delete(nodes[i].value);
  }
  nodes.forEach((node, i) => {
    if (!node.children.length || !leavesOf(nodes, i).length) return;
    if (checkState(nodes, next, i) === true) next.add(node.value);
    else next.delete(node.value);
  });
  return next;
};
