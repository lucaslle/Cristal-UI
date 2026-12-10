import { Component, Prop } from '@stencil/core';

/**
 * Un nœud de l'arborescence : des données lues par cr-tree, qui dessine l'arbre. Les nœuds enfants s'écrivent dedans.
 * @slot - Les nœuds enfants, des cr-tree-item.
 */
@Component({
  tag: 'cr-tree-item',
  shadow: true,
})
export class CrTreeItem {
  /** Le libellé du nœud. */
  @Prop({ reflect: true }) label!: string;
  /** La valeur donnée par crChange de cr-tree. */
  @Prop({ reflect: true }) value!: string;
  /** Branche ouverte ; posé par cr-tree quand la personne l'ouvre ou la ferme. */
  @Prop({ reflect: true, mutable: true }) expanded = false;
  /** Visible et atteint aux flèches, mais jamais sélectionné ni coché. */
  @Prop({ reflect: true }) disabled = false;

  render() {
    return null;
  }
}
