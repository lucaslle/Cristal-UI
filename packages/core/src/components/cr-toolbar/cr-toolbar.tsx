import { Build, Component, Element, Host, Prop, h } from '@stencil/core';
import { ToolbarOrientation, focusControl, isControl, isDisabled, isTyping, toolbarMove } from '../../utils/toolbar';
import { logicalKey } from '../../utils/dir';

/**
 * Barre d'outils : un seul arrêt de Tab pour ses contrôles, que les flèches parcourent (modèle APG « Toolbar »).
 * En revenant dans la barre, le focus retrouve le dernier contrôle focalisé. Un contrôle qui utilise lui-même
 * les flèches de l'axe (champ, contrôle segmenté) les garde : placez-le en dernier.
 * @slot - Les contrôles : boutons, boutons-icônes, menus, listes, séparateurs verticaux.
 * @prop --cr-toolbar-gap - Écart entre les contrôles (--cr-spacing-xs).
 */
@Component({
  tag: 'cr-toolbar',
  styleUrl: 'cr-toolbar.css',
  shadow: true,
})
export class CrToolbar {
  @Element() el!: HTMLCrToolbarElement;

  /** Nom de la barre, annoncé par les lecteurs d'écran (« Mise en forme »). */
  @Prop() label!: string;

  /** Sens de la barre : les flèches droite et gauche en horizontal, bas et haut en vertical. */
  @Prop({ reflect: true }) orientation: ToolbarOrientation = 'horizontal';

  private current?: HTMLElement;
  private observer?: MutationObserver;

  connectedCallback() {
    if (!Build.isBrowser) return;
    this.observer = new MutationObserver(() => this.refresh());
    this.observer.observe(this.el, { childList: true, subtree: true, attributeFilter: ['disabled', 'aria-disabled'] });
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  componentDidLoad() {
    if (!this.label) console.warn('cr-toolbar : la barre d’outils n’a pas de label.');
    this.refresh();
  }

  private controls() {
    return Array.from(this.el.children).filter(isControl) as HTMLElement[];
  }

  /** Le contrôle courant est le seul arrêt de Tab ; s'il n'est plus là ou plus actif, c'est le premier actif. */
  private refresh() {
    const controls = this.controls();
    if (!this.current || !controls.includes(this.current) || isDisabled(this.current)) this.current = controls.find((el) => !isDisabled(el));
    for (const el of controls) {
      if (el === this.current) el.removeAttribute('tabindex');
      else if (el.getAttribute('tabindex') !== '-1') el.setAttribute('tabindex', '-1');
    }
  }

  private onFocusIn = (event: FocusEvent) => {
    const control = this.controls().find((el) => el.contains(event.target as Node));
    if (!control || control === this.current) return;
    this.current = control;
    this.refresh();
  };

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) return;
    const path = event.composedPath();
    if (isTyping(path)) return;
    const controls = this.controls();
    const from = controls.findIndex((el) => path.includes(el));
    if (from < 0) return;
    const to = toolbarMove(logicalKey(event.key, this.el), this.orientation === 'vertical' ? 'vertical' : 'horizontal', controls.map(isDisabled), from);
    if (to === undefined) return;
    event.preventDefault();
    focusControl(controls[to]);
  };

  render() {
    return (
      <Host role="toolbar" aria-label={this.label} aria-orientation={this.orientation === 'vertical' ? 'vertical' : 'horizontal'} onFocusin={this.onFocusIn} onKeyDown={this.onKeyDown}>
        <slot onSlotchange={() => this.refresh()} />
      </Host>
    );
  }
}
