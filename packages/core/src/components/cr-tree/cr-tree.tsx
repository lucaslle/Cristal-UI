import { AttachInternals, Build, Component, Element, Event, EventEmitter, Host, Prop, State, h } from '@stencil/core';
import { tData } from '../../utils/i18n-data';
import { setStates } from '../../utils/states';
import { checkState, descendantsOf, readTree, treeCheck, treeKey, visibleNodes, type TreeNode, type Typed } from '../../utils/tree';
import { TreeRow } from '../../utils/tree-view';
import { logicalKey } from '../../utils/dir';

/**
 * Arborescence : des éléments imbriqués à déplier, selon le modèle « Tree View » des ARIA Authoring Practices.
 * Les nœuds sont des cr-tree-item imbriqués ; l'arbre est un seul arrêt de Tab, parcouru aux flèches.
 * Sélection simple, ou multiple par cases à cocher (une branche cochée coche ses descendants actifs).
 * @slot - Les nœuds, des cr-tree-item (non affichés tels quels : l'arbre les dessine).
 * @part tree - L'arbre.
 * @part item - Chaque nœud.
 * @part chevron - Le chevron d'une branche.
 * @part check - La coche ou le tiret d'une case (sélection multiple).
 * @part empty - Le texte d'un arbre vide.
 * @prop --cr-tree-indent: Retrait par niveau (défaut : var(--cr-spacing-lg)).
 * @prop --cr-tree-item-height: Hauteur d'un nœud (défaut : var(--cr-control-s)).
 */
@Component({
  tag: 'cr-tree',
  styleUrls: ['../../global/dir-icon.css', 'cr-tree.css'],
  shadow: true,
})
export class CrTree {
  @Element() el!: HTMLElement;
  @AttachInternals() internals!: ElementInternals;

  /** Nom de l'arbre pour les lecteurs d'écran (« Catégories ») ; obligatoire. */
  @Prop() label!: string;
  /** single (un nœud sélectionné, par défaut) ou multiple (cases à cocher). */
  @Prop({ reflect: true }) selection: 'single' | 'multiple' = 'single';
  /** Valeur sélectionnée (single) ou valeurs cochées (multiple, un tableau). Changée par le code : aucun signal. */
  @Prop({ mutable: true }) value?: string | string[];

  /** Choix de la personne : la valeur sélectionnée (single) ou toutes les valeurs cochées (multiple). */
  @Event() crChange!: EventEmitter<string | string[]>;

  @State() nodes: TreeNode[] = [];
  /** Le nœud qui porte l'arrêt de Tab et reçoit les touches. */
  @State() active = -1;
  /** Le focus est dans l'arbre : l'arrêt de Tab suit le nœud actif. */
  @State() inside = false;

  private observer?: MutationObserver;
  private typed: Typed = { text: '', at: 0 };
  private focusPending = false;

  connectedCallback() {
    this.read();
    if (!Build.isBrowser) return;
    this.observer = new MutationObserver(() => this.read());
    this.observer.observe(this.el, { childList: true, subtree: true, attributes: true, attributeFilter: ['label', 'value', 'expanded', 'disabled'] });
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  componentDidLoad() {
    if (!this.label) console.warn("cr-tree : l'arbre n'a pas de label.");
  }

  componentDidRender() {
    setStates(this.internals, { empty: !this.nodes.length });
    if (!this.focusPending) return;
    this.focusPending = false;
    this.el.shadowRoot?.querySelector<HTMLElement>(`[data-index="${this.active}"]`)?.focus();
  }

  private read() {
    this.nodes = readTree(this.el, 'cr-tree-item');
  }

  private get multiple() {
    return this.selection === 'multiple';
  }

  private get checked() {
    return new Set(Array.isArray(this.value) ? this.value : this.value ? [this.value] : []);
  }

  /**
   * Le nœud qui porte l'arrêt de Tab. Focus dans l'arbre : le nœud actif. En y entrant : le sélectionné visible,
   * sinon le dernier actif, sinon le premier (modèle « Tree View »).
   */
  private stop(visible: number[]) {
    const active = visible.includes(this.active) ? this.active : undefined;
    if (this.inside && active !== undefined) return active;
    const checked = this.checked;
    return visible.find((index) => checked.has(this.nodes[index].value)) ?? active ?? visible[0];
  }

  private focus(index: number) {
    this.active = index;
    this.focusPending = true;
  }

  private setExpanded(index: number, expanded: boolean) {
    this.nodes[index].el?.toggleAttribute('expanded', expanded);
    // Une branche refermée sur le nœud focalisé lui reprend le focus.
    if (!expanded && descendantsOf(this.nodes, index).includes(this.active)) this.focus(index);
  }

  private select = (index: number) => {
    this.focus(index);
    const node = this.nodes[index];
    if (node.disabled) return;
    if (this.multiple) {
      const checked = treeCheck(this.nodes, this.checked, index);
      this.value = this.nodes.filter((item) => checked.has(item.value)).map((item) => item.value);
    } else this.value = node.value;
    this.crChange.emit(this.value);
  };

  private toggle = (index: number) => {
    this.focus(index);
    this.setExpanded(index, !this.nodes[index].expanded);
  };

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const visible = visibleNodes(this.nodes);
    const action = treeKey(logicalKey(event.key, this.el), this.nodes, visible, this.stop(visible), this.typed);
    if (!action) return;
    event.preventDefault();
    if (action.kind === 'type') this.typed = action.typed;
    if (action.kind === 'focus' || action.kind === 'type') this.focus(action.index);
    else if (action.kind === 'expand' || action.kind === 'collapse') this.setExpanded(action.index, action.kind === 'expand');
    else if (action.kind === 'select') this.select(action.index);
    else {
      const parent = this.nodes[action.index].parent;
      this.nodes.forEach((node, index) => node.parent === parent && node.children.length && this.setExpanded(index, true));
    }
  };

  private onFocusIn = (event: FocusEvent) => {
    this.inside = true;
    const index = Number((event.target as HTMLElement).dataset?.index);
    if (!Number.isNaN(index)) this.active = index;
  };

  private onFocusOut = (event: FocusEvent) => {
    if (!this.el.shadowRoot?.contains(event.relatedTarget as Node | null)) this.inside = false;
  };

  render() {
    if (!this.nodes.length)
      return (
        <p class="empty" part="empty">
          {tData(this.el).treeEmpty}
        </p>
      );
    const visible = visibleNodes(this.nodes);
    const stop = this.stop(visible);
    const checked = this.checked;
    return (
      <Host>
        <div class="tree" part="tree" role="tree" aria-label={this.label} aria-multiselectable={this.multiple ? 'true' : null} onKeyDown={this.onKeyDown} onFocusin={this.onFocusIn} onFocusout={this.onFocusOut}>
          {visible.map((index) => (
            <TreeRow
              nodes={this.nodes}
              index={index}
              stop={index === stop}
              multiple={this.multiple}
              selected={checked.has(this.nodes[index].value)}
              checked={this.multiple ? checkState(this.nodes, checked, index) : false}
              onSelect={this.select}
              onToggle={this.toggle}
            />
          ))}
        </div>
      </Host>
    );
  }
}
