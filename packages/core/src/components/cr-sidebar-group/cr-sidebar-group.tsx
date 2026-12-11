import { AttachInternals, Build, Component, Element, Listen, Prop, Watch, h } from '@stencil/core';
import { setStates } from '../../utils/states';
import { afterEnd } from '../../utils/dir';
import { narrowQuery } from '../../utils/sidebar';
import { iconChevronDown } from '../../icons/paths';

/**
 * Rubrique de la barre latérale qui regroupe des sous-rubriques : un en-tête qui les montre ou les masque.
 * Le groupe est ouvert au chargement s'il contient la page courante (un lien aria-current="page").
 * Barre repliée, l'en-tête n'est plus qu'une icône, et les sous-rubriques s'ouvrent dans un panneau flottant à côté.
 * @slot - Les sous-rubriques : des liens a href.
 * @slot icon - L'icône de la rubrique, seule visible quand la barre latérale est repliée.
 * @part header - L'en-tête, un bouton qui ouvre et ferme le groupe.
 * @part items - La zone des sous-rubriques, panneau flottant quand la barre est repliée.
 */
@Component({
  tag: 'cr-sidebar-group',
  styleUrls: ['../../global/nav-link.css', 'cr-sidebar-group.css'],
  shadow: true,
})
export class CrSidebarGroup {
  @Element() el!: HTMLElement;
  @AttachInternals() internals!: ElementInternals;

  /** Libellé de l'en-tête (obligatoire). */
  @Prop() label!: string;
  /** Sous-rubriques affichées. */
  @Prop({ mutable: true, reflect: true }) open = false;
  /** Barre latérale repliée : posé par cr-sidebar. */
  @Prop({ mutable: true, reflect: true }) collapsed = false;

  private header?: HTMLButtonElement;
  private items?: HTMLElement;

  componentWillLoad() {
    if (this.el.querySelector('a[aria-current="page"]')) this.open = true;
    // Avant que la barre ne le pose, au premier rendu : pas d'en-tête complet affiché un instant dans une barre repliée.
    const sidebar = this.el.closest('cr-sidebar');
    if (Build.isBrowser && sidebar?.hasAttribute('collapsed')) this.collapsed = !matchMedia(narrowQuery(Number(sidebar.getAttribute('breakpoint')) || 768)).matches;
    if (this.collapsed) this.open = false;
  }

  disconnectedCallback() {
    document.removeEventListener('pointerdown', this.outside, true);
  }

  @Watch('collapsed')
  collapsedChanged() {
    this.open = !this.collapsed && !!this.el.querySelector('a[aria-current="page"]');
  }

  componentDidRender() {
    setStates(this.internals, { open: this.open });
    const items = this.items;
    if (!items) return;
    const floating = this.collapsed && this.open;
    if (floating && !items.matches(':popover-open')) {
      items.showPopover();
      const box = this.header!.getBoundingClientRect();
      items.style.insetInlineStart = afterEnd(box, items, 8);
      items.style.top = `${box.top}px`;
      document.addEventListener('pointerdown', this.outside, true);
    } else if (!floating && items.matches(':popover-open')) {
      items.hidePopover();
      document.removeEventListener('pointerdown', this.outside, true);
    }
  }

  /** Panneau flottant : Échap le ferme et rend le focus à l'en-tête. */
  @Listen('keydown')
  onKeyDown(event: KeyboardEvent) {
    if (!this.collapsed || !this.open || event.key !== 'Escape') return;
    event.stopPropagation();
    this.open = false;
    this.header?.focus();
  }

  private outside = (event: PointerEvent) => {
    if (!event.composedPath().includes(this.el)) this.open = false;
  };

  private onItemsClick = (event: MouseEvent) => {
    if (this.collapsed && (event.target as Element).closest?.('a')) this.open = false;
  };

  render() {
    return [
      <button ref={(el) => (this.header = el)} class="header" part="header" type="button" aria-expanded={this.open ? 'true' : 'false'} aria-controls="items" onClick={() => (this.open = !this.open)}>
        <slot name="icon" />
        <span class="label">{this.label}</span>
        <svg class="chevron" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d={iconChevronDown.join('')} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>,
      <div ref={(el) => (this.items = el)} id="items" class="items" part="items" hidden={!this.open} popover={this.collapsed ? 'manual' : undefined} onClick={this.onItemsClick}>
        <slot />
      </div>,
    ];
  }
}
