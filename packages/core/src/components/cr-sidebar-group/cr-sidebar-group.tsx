import { AttachInternals, Component, Element, Prop, h } from '@stencil/core';
import { setStates } from '../../utils/states';
import { iconChevronDown } from '../../icons/paths';

/**
 * Rubrique de la barre latérale qui regroupe des sous-rubriques : un en-tête qui les montre ou les masque.
 * Le groupe est ouvert au chargement s'il contient la page courante (un lien aria-current="page").
 * @slot - Les sous-rubriques : des liens a href.
 * @slot icon - L'icône de la rubrique, seule visible quand la barre latérale est repliée.
 * @part header - L'en-tête, un bouton qui ouvre et ferme le groupe.
 * @part items - La zone des sous-rubriques.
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

  componentWillLoad() {
    if (this.el.querySelector('a[aria-current="page"]')) this.open = true;
  }

  componentDidRender() {
    setStates(this.internals, { open: this.open });
  }

  render() {
    return [
      <button class="header" part="header" type="button" aria-expanded={this.open ? 'true' : 'false'} aria-controls="items" onClick={() => (this.open = !this.open)}>
        <slot name="icon" />
        <span class="label">{this.label}</span>
        <svg class="chevron" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d={iconChevronDown.join('')} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>,
      <div id="items" class="items" part="items" hidden={!this.open}>
        <slot />
      </div>,
    ];
  }
}
