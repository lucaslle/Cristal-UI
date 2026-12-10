import { Component, Host, Prop, h } from '@stencil/core';

/**
 * Une paire de la liste libellés/valeurs : son libellé (rendu par cr-description-list) et sa valeur, son contenu.
 * Sans contenu, la liste affiche un tiret, annoncé « non renseigné ».
 * @slot - La valeur : du texte ou n'importe quel composant.
 */
@Component({
  tag: 'cr-description-item',
  styleUrl: 'cr-description-item.css',
  shadow: true,
})
export class CrDescriptionItem {
  /** Le libellé de la paire (« Client »). */
  @Prop({ reflect: true }) label!: string;

  render() {
    return (
      <Host>
        <slot />
      </Host>
    );
  }
}
