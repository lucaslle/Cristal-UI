import { AttachInternals, Build, Component, Element, Event, EventEmitter, Host, Prop, State, h } from '@stencil/core';
import { fromTyping, hasFocusable, isMenuKey, longPress, originOf, pointAnchor } from '../../utils/context-gestures';
import { Anchor, ListOption, edgeIndex, readOptions, revealInList, watchOptions } from '../../utils/listbox';
import { menuKey } from '../../utils/menu-keys';
import { MenuPanel } from '../../utils/menu-view';
import { Popup, PopupAnimation, createPopup } from '../../utils/popup';
import { setStates } from '../../utils/states';

const readActions = (host: HTMLElement) => readOptions(host, true);

/**
 * Menu contextuel : le menu de Cristal sur une zone, ouvert au clic droit (au pointeur), à la touche Menu
 * et à Maj+F10 (contre l'élément focalisé), et à l'appui long au doigt. Le menu du navigateur reste dans les champs.
 * Les actions sont des éléments option enfants directs, comme pour cr-menu. Rendez-les aussi atteignables
 * par un bouton ou un menu visible.
 * @slot - La zone : son contenu s'affiche, les option enfants directs sont les actions.
 * @part menu - Le panneau du menu.
 * @part item - Une action.
 */
@Component({
  tag: 'cr-context-menu',
  styleUrls: ['../../global/dir.css', '../../global/popup.css', '../../global/popup-animations.css', '../../global/popup-keyframes.css', '../cr-menu/cr-menu.css', 'cr-context-menu.css'],
  shadow: true,
})
export class CrContextMenu {
  @Element() el!: HTMLElement;
  @AttachInternals() internals!: ElementInternals;

  /** Nom du menu, annoncé par les lecteurs d'écran (« Actions de la commande »). */
  @Prop() label!: string;
  /** Animation d'ouverture et de fermeture du menu. */
  @Prop() animation: PopupAnimation = 'fade';

  /** Émis quand une action est choisie ; detail : sa valeur et l'élément sur lequel le menu a été ouvert. */
  @Event() crSelect: EventEmitter<{ value: string; origin: HTMLElement }>;

  @State() items: ListOption[] = [];
  @State() open = false;
  @State() active = -1;

  private panel?: HTMLElement;
  private popup?: Popup;
  private anchor: Anchor = pointAnchor(0, 0);
  private origin?: HTMLElement;
  private openedAt = 0;
  private typed = { text: '', at: 0 };
  private cleanups: (() => void)[] = [];

  connectedCallback() {
    if (!Build.isBrowser) return;
    this.cleanups = [watchOptions(this.el, (items) => (this.items = items), readActions), longPress(this.el, (x, y, origin) => this.openAt(pointAnchor(x, y), origin))];
  }

  disconnectedCallback() {
    this.cleanups.forEach((cleanup) => cleanup());
    this.popup?.destroy();
    window.removeEventListener('scroll', this.onScroll, true);
  }

  componentWillLoad() {
    this.items = readActions(this.el);
  }

  componentDidLoad() {
    if (!hasFocusable(this.el)) console.warn('cr-context-menu : la zone n’a aucun élément focalisable, le clavier ne peut pas ouvrir le menu.');
  }

  componentDidRender() {
    setStates(this.internals, { open: this.open });
    if (this.popup || !this.panel) return;
    // Le panneau sert d'hôte : un clic dans la zone, hors du menu, le ferme aussi.
    this.popup = createPopup({
      popup: this.panel,
      anchor: { getBoundingClientRect: () => this.anchor.getBoundingClientRect() },
      host: this.panel,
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

  private openAt(anchor: Anchor, origin: HTMLElement | undefined) {
    this.anchor = anchor;
    this.origin = origin;
    this.openedAt = Date.now();
    this.popup?.open();
    this.focusItem(edgeIndex(this.items, 'first'));
    // Un défilement déjà lancé (l'élément amené à l'écran avant le clic) n'arrive qu'à l'image suivante : il ne ferme pas le menu.
    requestAnimationFrame(() => this.popup?.isOpen() && window.addEventListener('scroll', this.onScroll, true));
  }

  private close(focusOrigin: boolean, picked?: HTMLElement) {
    window.removeEventListener('scroll', this.onScroll, true);
    this.popup?.close(picked);
    if (focusOrigin) this.origin?.focus();
  }

  private onScroll = () => this.close(false);

  private activate(index: number) {
    const item = this.items[index];
    if (!item || item.disabled) return;
    if (this.origin) this.crSelect.emit({ value: item.value, origin: this.origin });
    this.close(true, this.item(index));
  }

  private onContextMenu = (event: MouseEvent) => {
    if (event.defaultPrevented || fromTyping(event)) return;
    event.preventDefault();
    // La touche Menu, Maj+F10 et l'appui long envoient aussi un contextmenu : le menu est déjà ouvert.
    if (this.popup?.isOpen() && Date.now() - this.openedAt < 500) return;
    this.openAt(pointAnchor(event.clientX, event.clientY), originOf(event, this.el, true));
  };

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || !isMenuKey(event) || fromTyping(event) || (this.panel && event.composedPath().includes(this.panel))) return;
    const origin = originOf(event, this.el, false);
    if (!origin) return;
    event.preventDefault();
    this.openAt(origin, origin);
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
    event.stopPropagation();
    if (action.kind === 'move') this.focusItem(action.index);
    else if (action.kind === 'pick') this.activate(this.active);
    else this.close(true);
  };

  render() {
    return (
      <Host onContextMenu={this.onContextMenu} onKeyDown={this.onKeyDown}>
        <slot />
        <MenuPanel
          items={this.items}
          active={this.active}
          open={this.open}
          animation={this.animation}
          label={this.label}
          panelRef={(el) => (this.panel = el)}
          onKeyDown={this.onMenuKeyDown}
          onHover={(index) => this.focusItem(index)}
          onPick={(index) => this.activate(index)}
        />
      </Host>
    );
  }
}
