import { Component, Prop, h } from '@stencil/core';

/**
 * Une diapositive du carrousel. Le carrousel lui donne son rôle, son nom (« Face, 2 sur 5 ») et la rend inerte
 * tant qu'elle n'est pas affichée : ses liens et boutons ne sont atteignables que lorsqu'elle est visible.
 * @slot - Le contenu de la diapositive (image, texte, liens).
 */
@Component({
  tag: 'cr-carousel-item',
  styleUrl: 'cr-carousel-item.css',
  shadow: true,
})
export class CrCarouselItem {
  /** Titre de la diapositive, annoncé avant sa position (« Face, 2 sur 5 »), facultatif. */
  @Prop() label?: string;

  render() {
    return <slot />;
  }
}
