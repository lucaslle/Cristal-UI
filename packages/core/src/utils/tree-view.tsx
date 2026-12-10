import { h } from '@stencil/core';
import { iconCheck, iconChevronRight, iconMinus } from '../icons/paths';
import { positionOf, type TreeNode } from './tree';

const Icon = ({ paths, part }: { paths: string[]; part: string }) => (
  <svg class={part} part={part} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-dir-icon={part === 'chevron' ? '' : undefined}>
    {paths.map((d) => (
      <path d={d} />
    ))}
  </svg>
);

type RowProps = {
  nodes: TreeNode[];
  index: number;
  stop: boolean;
  multiple: boolean;
  selected: boolean;
  checked: boolean | 'mixed';
  onSelect: (index: number) => void;
  onToggle: (index: number) => void;
};

/** Une ligne de l'arbre, à plat : son niveau, sa place et ses états sont donnés par aria-level, aria-posinset et aria-setsize. */
export const TreeRow = ({ nodes, index, stop, multiple, selected, checked, onSelect, onToggle }: RowProps) => {
  const node = nodes[index];
  const branch = node.children.length > 0;
  const { position, size } = positionOf(nodes, index);
  return (
    <div
      class="item"
      part="item"
      role="treeitem"
      data-index={index}
      tabindex={stop ? 0 : -1}
      aria-level={node.level}
      aria-posinset={position}
      aria-setsize={size}
      aria-expanded={branch ? String(node.expanded) : null}
      aria-selected={multiple ? null : String(selected)}
      aria-checked={multiple ? String(checked) : null}
      aria-disabled={node.disabled ? 'true' : null}
      style={{ '--level': String(node.level - 1) }}
      onClick={() => onSelect(index)}
    >
      {branch ? (
        <span
          class="toggle"
          onClick={(event) => {
            event.stopPropagation();
            onToggle(index);
          }}
        >
          <Icon paths={iconChevronRight} part="chevron" />
        </span>
      ) : (
        <span class="toggle" />
      )}
      {multiple && <span class="box">{checked && <Icon paths={checked === 'mixed' ? iconMinus : iconCheck} part="check" />}</span>}
      <span class="label">{node.label}</span>
    </div>
  );
};
