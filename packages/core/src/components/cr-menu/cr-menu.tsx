import { AttachInternals, Build, Component, Element, Event, EventEmitter, Prop, State, h } from '@stencil/core';
import { ListOption, edgeIndex, readOptions, revealInList, watchOptions } from '../../utils/listbox';
import { menuKey } from '../../utils/menu-keys';
import { MenuPanel } from '../../utils/menu-view';
import { Popup, PopupAnimation, createPopup } from '../../utils/popup';
import { setStates } from '../../utils/states';
import { iconChevronDown } from '../../icons/paths';
import { inSlot } from '../../utils/children';

/**
 * Menu d'actions. Les actions sont des éléments option enfants.
 * Le slot trigger remplace le libellé visible du bouton, par exemple par un avatar et un nom (zone utilisateur de cr-topbar).
 * @slot trigger - Contenu du bouton à la place du libellé ; label (ou accessible-label) reste son nom.
 * @part trigger - Le bouton qui ouvre le menu.
 * @part menu - Le panneau du menu.
 * @part item - Une action.
 */
@Component({
  tag: 'cr-menu',
  styleUrls: ['../../global/dir.css', '../../global/popup.css', '../../global/popup-animations.css', '../../global/popup-keyframes.css', 'cr-menu.css'],
  shadow: { delegatesFocus: true },
})
export class CrMenu {
  @Element() el!: HTMLElement;
  @AttachInternals() internals!: ElementInternals;

  /** Libellé du bouton qui ouvre le menu. */
  @Prop() label!: string;
  /** Nom complet annoncé par les lecteurs d'écran quand le libellé seul est ambigu ; doit contenir le libellé visible (« Actions pour Clavier »). */
  @Prop() accessibleLabel?: string;
  /** Animation d'ouverture et de fermeture du menu. */
  @Prop() animation: PopupAnimation = 'fade';
  /** Désactive le bouton. */
  @Prop({ reflect: true }) disabled = false;

  /** Émis quand une action est choisie ; detail : sa valeur. */
  @Event() crSelect: EventEmitter<string>;

  @State() items: ListOption[] = [];
  @State() open = false;
  @State() active = -1;

  private trigger?: HTMLButtonElement;
  private panel?: HTMLElement;
  private popup?: Popup;
  private unwatch?: () => void;
  private typed = { text: '', at: 0 };

  connectedCallback() {
    if (Build.isBrowser) this.unwatch = watchOptions(this.el, (items) => (this.items = items));
  }

  disconnectedCallback() {
    this.unwatch?.();
    this.popup?.destroy();
  }

  componentWillLoad() {
    this.items = readOptions(this.el);
    // Dans le bouton, l'avatar répéterait le nom (et ses initiales) : le bouton est déjà nommé par label.
    inSlot(this.el, 'trigger').filter((child) => child.localName === 'cr-avatar').forEach((avatar) => avatar.setAttribute('aria-hidden', 'true'));
  }

  componentDidRender() {
    setStates(this.internals, { open: this.open });
    if (this.popup || !this.panel || !this.trigger) return;
    this.popup = createPopup({
      popup: this.panel,
      anchor: this.trigger,
      host: this.el,
      onOpen: () => (this.open = true),
      onClose: () => (this.open = false),
    });
  }

  private item(index: number) {
    return this.panel?.querySelector<HTMLElement>(`#item-${index}`) ?? undefined;
  }

  private focusItem(index: number) {
    if (index < 0) return;
    this.active = index;
    this.item(index)?.focus({ preventScroll: true });
    revealInList(this.item(index));
  }

  private openAt(edge: 'first' | 'last') {
    this.popup?.open();
    this.focusItem(edgeIndex(this.items, edge));
  }

  private close(focusTrigger: boolean, picked?: HTMLElement) {
    this.popup?.close(picked);
    if (focusTrigger) this.trigger?.focus();
  }

  private activate(index: number) {
    const item = this.items[index];
    if (!item || item.disabled) return;
    this.crSelect.emit(item.value);
    this.close(true, this.item(index));
  }

  private onTriggerKeyDown = (event: KeyboardEvent) => {
    if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      this.openAt(event.key === 'ArrowUp' ? 'last' : 'first');
    }
  };

  private onMenuKeyDown = (event: KeyboardEvent) => {
    const action = menuKey(event.key, event, this.items, this.active, this.typed);
    if (!action) return;
    if (action.kind === 'type') {
      this.typed = action.typed;
      return this.focusItem(action.index);
    }
    if (action.kind === 'tab') return this.close(false);
    event.preventDefault();
    if (action.kind === 'move') this.focusItem(action.index);
    else if (action.kind === 'pick') this.activate(this.active);
    else {
      event.stopPropagation();
      this.close(true);
    }
  };

  render() {
    // shortcut: lu au rendu, un déclencheur ajouté après coup n'est pris qu'au rendu suivant.
    const custom = inSlot(this.el, 'trigger').length > 0;
    return [
      <button
        ref={(el) => (this.trigger = el)}
        id="trigger"
        class={{ 'menu-trigger': true, custom }}
        part="trigger"
        type="button"
        aria-haspopup="menu"
        aria-expanded={this.open ? 'true' : 'false'}
        aria-controls="menu"
        aria-label={this.accessibleLabel ?? (custom ? this.label : undefined)}
        disabled={this.disabled}
        onClick={() => (this.popup?.isOpen() ? this.close(false) : this.openAt('first'))}
        onKeyDown={this.onTriggerKeyDown}
        onKeyUp={(event: KeyboardEvent) => event.key === ' ' && event.preventDefault()}
      >
        {custom ? <slot name="trigger" /> : <span>{this.label}</span>}
        <svg class="chevron" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d={iconChevronDown.join('')} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>,
      <MenuPanel
        items={this.items}
        active={this.active}
        open={this.open}
        animation={this.animation}
        labelledBy="trigger"
        panelRef={(el) => (this.panel = el)}
        onKeyDown={this.onMenuKeyDown}
        onHover={(index) => this.focusItem(index)}
        onPick={(index) => this.activate(index)}
      />,
    ];
  }
}
