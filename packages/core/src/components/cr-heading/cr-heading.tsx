import { Component, Host, Prop, h } from '@stencil/core';
import { headingLevel, headingSize } from '../../utils/heading';

/**
 * Titre de niveau level (h1 à h6), dont la taille visible se règle à part avec size.
 * @slot - Texte du titre.
 * @part heading - L'élément h1 à h6.
 */
@Component({
  tag: 'cr-heading',
  styleUrl: 'cr-heading.css',
  shadow: true,
})
export class CrHeading {
  /** Niveau du titre, de 1 à 6 ; toute autre valeur vaut 2. */
  @Prop() level = 2;

  /** Taille visible, de 1 (la plus grande) à 6 ; sans valeur, celle du niveau. */
  @Prop() size?: number;

  render() {
    const Tag = `h${headingLevel(this.level)}`;
    return (
      <Host>
        <Tag part="heading" style={{ fontSize: `var(--cr-font-size-heading-${headingSize(this.level, this.size)})` }}>
          <slot />
        </Tag>
      </Host>
    );
  }
}
