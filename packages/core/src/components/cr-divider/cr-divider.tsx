import { Component, Host, Prop, h } from '@stencil/core';

export type DividerOrientation = 'horizontal' | 'vertical';

/**
 * Séparateur entre deux zones, horizontal ou vertical, annoncé comme tel et jamais focalisable.
 * @prop --cr-divider-color - Couleur du trait (--cr-color-border).
 * @prop --cr-divider-spacing - Marge de part et d'autre du trait (--cr-spacing-lg en horizontal, --cr-spacing-sm en vertical).
 */
@Component({
  tag: 'cr-divider',
  styleUrl: 'cr-divider.css',
  shadow: true,
})
export class CrDivider {
  /** Sens du trait : horizontal entre deux blocs, vertical entre deux éléments d'une ligne. */
  @Prop({ reflect: true }) orientation: DividerOrientation = 'horizontal';

  render() {
    return <Host role="separator" aria-orientation={this.orientation === 'vertical' ? 'vertical' : 'horizontal'} />;
  }
}
