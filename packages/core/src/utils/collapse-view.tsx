import { FunctionalComponent, h } from '@stencil/core';
import { iconChevronDown } from '../icons/paths';

interface CollapseItemProps {
  label: string;
  level: number;
  open: boolean;
  disabled: boolean;
  /** Panneau affiché : ouvert, ou en train de se fermer. */
  shown: boolean;
  chevron?: boolean;
  onToggle: () => void;
  panelRef: (el?: HTMLElement) => void;
  boxRef?: (el?: HTMLElement) => void;
  slotRef?: (el?: HTMLSlotElement) => void;
}

/** En-tête (titre et bouton) et panneau d'une section repliable ; les enfants s'affichent avant le libellé. */
export const CollapseItem: FunctionalComponent<CollapseItemProps> = (props, children) => (
  <div class="item">
    <div role="heading" aria-level={props.level}>
      <button
        id="header"
        class="header"
        part="header"
        type="button"
        aria-expanded={props.open ? 'true' : 'false'}
        aria-controls="panel"
        disabled={props.disabled}
        onClick={props.onToggle}
      >
        {children}
        <span class="label">{props.label}</span>
        <span class="meta">
          <slot name="meta" />
        </span>
        {props.chevron !== false && (
          <svg class="chevron" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d={iconChevronDown.join('')} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        )}
      </button>
    </div>
    <div ref={props.panelRef} id="panel" class="panel" part="panel" role="region" aria-labelledby="header" hidden={!props.shown}>
      <div ref={props.boxRef} class="content">
        <slot ref={(el) => props.slotRef?.(el as HTMLSlotElement)} />
      </div>
    </div>
  </div>
);
