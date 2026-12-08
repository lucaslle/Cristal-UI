import { Component, Host, Prop, h } from '@stencil/core';

export type TextSize = 's' | 'm' | 'l';

/**
 * Paragraphe à la police, la taille et l'interlignage du thème.
 * @slot - Texte du paragraphe.
 * @part text - L'élément p.
 */
@Component({
  tag: 'cr-text',
  styleUrl: 'cr-text.css',
  shadow: true,
})
export class CrText {
  /** Taille du texte : s (12 px), m (14 px) ou l (16 px). */
  @Prop({ reflect: true }) size: TextSize = 'm';

  /** Ton secondaire, plus discret (--cr-color-text-muted). */
  @Prop({ reflect: true }) muted = false;

  render() {
    return (
      <Host>
        <p part="text">
          <slot />
        </p>
      </Host>
    );
  }
}
