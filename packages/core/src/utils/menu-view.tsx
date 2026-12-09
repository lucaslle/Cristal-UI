import { FunctionalComponent, h } from '@stencil/core';
import { ListOption } from './listbox';
import { PopupAnimation } from './popup';
import { PopupPanel } from './popup-view';

interface MenuPanelProps {
  items: ListOption[];
  active: number;
  open: boolean;
  animation: PopupAnimation;
  /** Nom du menu : l'id de son bouton, ou un libellé. */
  labelledBy?: string;
  label?: string;
  panelRef: (el?: HTMLElement) => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onHover: (index: number) => void;
  onPick: (index: number) => void;
}

/** Panneau d'un menu d'actions, au-dessus de la page : role="menu" et ses actions (cr-menu, cr-context-menu). */
export const MenuPanel: FunctionalComponent<MenuPanelProps> = (props) => (
  <PopupPanel panelRef={props.panelRef} part="menu" animation={props.animation}>
    <div class="list" id="menu" role="menu" aria-labelledby={props.labelledBy} aria-label={props.label} onKeyDown={props.onKeyDown}>
      {props.items.map((item, index) => (
        <div
          id={`item-${index}`}
          class="item"
          part="item"
          role="menuitem"
          tabindex="-1"
          style={{ '--i': `${index}` }}
          aria-disabled={item.disabled ? 'true' : undefined}
          data-active={props.open && index === props.active ? '' : undefined}
          onMouseMove={() => !item.disabled && index !== props.active && props.onHover(index)}
          onClick={() => props.onPick(index)}
        >
          {item.label}
        </div>
      ))}
    </div>
  </PopupPanel>
);
