import { Build, Component, Element, Event, EventEmitter, Host, Prop, State, h } from '@stencil/core';
import { logicalKey, isRtl } from '../../utils/dir';
import { followPointer } from '../../utils/drawer-move';
import { PanelOrientation, initialSizes, panelKey, resizeAt, toggleAt } from '../../utils/panels';

type Panel = HTMLCrPanelElement;

// Avant sa définition (rendu serveur, chargement), un panneau n'a que ses attributs : on les lit en repli.
const num = (p: Panel, name: 'size' | 'min' | 'max') => p[name] ?? (p.hasAttribute(name) ? Number(p.getAttribute(name)) : undefined);
const flag = (p: Panel, name: 'collapsed' | 'collapsible') => (typeof p[name] === 'boolean' ? p[name] : p.hasAttribute(name));

/**
 * Panneaux redimensionnables : une zone partagée entre deux panneaux ou plus, séparés par une barre que l'on déplace
 * à la souris, au toucher ou au clavier (modèle APG « Window Splitter »). Les tailles sont en pourcentage, posées dès
 * le rendu serveur ; crResize les donne à la fin de chaque geste, pour que l'application les garde.
 * @slot - Les panneaux, des cr-panel. Un cr-panel peut contenir un autre cr-panel-group.
 * @part separator - Une barre de séparation.
 * @prop --cr-panel-separator-size: Épaisseur visible de la barre (défaut : 1px) ; elle se saisit sur 24px.
 * @prop --cr-panel-separator-color: Couleur de la barre (défaut : var(--cr-color-border)).
 */
@Component({
  tag: 'cr-panel-group',
  styleUrl: 'cr-panel-group.css',
  shadow: true,
})
export class CrPanelGroup {
  @Element() el!: HTMLCrPanelGroupElement;

  /** Panneaux côte à côte (horizontal) ou l'un au-dessus de l'autre (vertical). */
  @Prop({ reflect: true }) orientation: PanelOrientation = 'horizontal';

  /** Émis à la fin d'un glissement, au relâchement d'une touche et à chaque repli ; detail : la taille de chaque panneau, en %. */
  @Event() crResize: EventEmitter<number[]>;

  @State() panels: Panel[] = [];
  @State() sizes: number[] = [];

  private observer?: MutationObserver;
  private before = new Map<Panel, number>();
  private keyed = false;

  connectedCallback() {
    this.read();
    if (!Build.isBrowser) return;
    this.observer = new MutationObserver((records) => this.onMutation(records));
    this.observer.observe(this.el, { childList: true, subtree: true, attributes: true, attributeFilter: ['size', 'min', 'max', 'collapsed'] });
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  componentDidLoad() {
    if (this.panels.length < 2) console.warn('cr-panel-group : il faut au moins deux cr-panel.');
  }

  private limits() {
    return this.panels.map((p) => ({ min: flag(p, 'collapsed') ? 0 : (num(p, 'min') ?? 0), max: num(p, 'max') ?? 100 }));
  }

  private read() {
    this.panels = Array.from(this.el.children).filter((child) => child.localName === 'cr-panel') as Panel[];
    this.sizes = initialSizes(
      this.panels.map((p) => (flag(p, 'collapsed') ? 0 : num(p, 'size'))),
      this.limits(),
    );
  }

  // Seuls les panneaux de ce groupe comptent : ceux d'un groupe imbriqué sont gérés par lui.
  private onMutation(records: MutationRecord[]) {
    const own = records.filter((r) => r.target === this.el || (r.target as Element).parentElement === this.el);
    if (own.some((r) => r.type === 'childList' || r.attributeName !== 'collapsed')) return this.read();
    for (const r of own) {
      const index = this.panels.indexOf(r.target as Panel);
      if (index >= 0 && flag(this.panels[index], 'collapsed') !== (this.sizes[index] === 0)) this.toggle(index);
    }
  }

  /** Le panneau qu'une barre contrôle : celui d'avant, sauf si seul celui d'après est repliable. */
  private controlled(boundary: number) {
    return !flag(this.panels[boundary], 'collapsible') && flag(this.panels[boundary + 1], 'collapsible') ? boundary + 1 : boundary;
  }

  private commit(sizes: number[]) {
    this.sizes = sizes;
    this.crResize.emit(sizes.map((size) => Math.round(size * 100) / 100));
  }

  private toggle(index: number) {
    const panel = this.panels[index];
    const neighbour = index + 1 < this.panels.length ? index + 1 : index - 1;
    const folding = this.sizes[index] > 0;
    if (folding) this.before.set(panel, this.sizes[index]);
    panel.collapsed = folding;
    const previous = this.before.get(panel) ?? num(panel, 'size') ?? 100 / this.panels.length;
    this.commit(toggleAt(this.sizes, this.limits(), index, neighbour, previous));
  }

  private onKeyDown = (event: KeyboardEvent, boundary: number) => {
    const controlled = this.controlled(boundary);
    if (event.key === 'Enter' && flag(this.panels[controlled], 'collapsible')) {
      event.preventDefault();
      return this.toggle(controlled);
    }
    const key = this.orientation === 'horizontal' ? logicalKey(event.key, this.el) : event.key;
    let delta = panelKey(key, event.shiftKey, this.orientation);
    if (delta === undefined) return;
    event.preventDefault();
    // Début et Fin amènent le panneau contrôlé à ses limites, qu'il soit avant ou après la barre.
    if (!Number.isFinite(delta) && controlled !== boundary) delta = -delta;
    this.sizes = resizeAt(this.sizes, this.limits(), boundary, delta);
    this.keyed = true;
  };

  private onKeyUp = () => {
    if (!this.keyed) return;
    this.keyed = false;
    this.commit(this.sizes);
  };

  // crResize ne part qu'à la fin du geste ; pendant le glissement, seules les tailles affichées suivent.
  private onPointerDown = (event: PointerEvent, boundary: number) => {
    const start = this.sizes;
    const horizontal = this.orientation === 'horizontal';
    const area = (horizontal ? this.el.clientWidth : this.el.clientHeight) || 1;
    const sign = horizontal && isRtl(this.el) ? -1 : 1;
    let moved = 0;
    const separator = event.currentTarget as HTMLElement;
    separator.addEventListener('lostpointercapture', () => this.commit(this.sizes), { once: true });
    followPointer(this.el, event, (dx, dy) => {
      moved += ((horizontal ? dx : dy) * sign * 100) / area;
      this.sizes = resizeAt(start, this.limits(), boundary, moved);
    });
  };

  // Les tailles passent par une feuille de style du shadow DOM, rendue dès le serveur : les panneaux, dans le DOM léger,
  // n'y gardent aucun attribut posé par le groupe. Chaque barre est posée sur la frontière, sans prendre de place.
  render() {
    const vertical = this.orientation === 'vertical';
    const limits = this.limits();
    const rules = this.sizes.map((size, i) => `::slotted(cr-panel:nth-of-type(${i + 1})){flex-grow:${size}}`).join('');
    let edge = 0;
    return (
      <Host>
        <style>{rules}</style>
        <slot onSlotchange={() => this.read()} />
        {this.panels.slice(0, -1).map((_, i) => {
          edge += this.sizes[i] ?? 0;
          const controlled = this.controlled(i);
          const panel = this.panels[controlled];
          return (
            <div
              class="separator"
              part="separator"
              role="separator"
              tabindex="0"
              style={{ [vertical ? 'insetBlockStart' : 'insetInlineStart']: `${edge}%` }}
              aria-orientation={vertical ? 'horizontal' : 'vertical'}
              aria-label={panel.getAttribute('label') ?? panel.label}
              aria-valuenow={Math.round(this.sizes[controlled] ?? 0)}
              aria-valuemin={Math.round(limits[controlled].min)}
              aria-valuemax={Math.round(limits[controlled].max)}
              onKeyDown={(event) => this.onKeyDown(event, i)}
              onKeyUp={this.onKeyUp}
              onPointerDown={(event) => this.onPointerDown(event, i)}
            />
          );
        })}
      </Host>
    );
  }
}
