import { AttachInternals, Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { slide } from '../../utils/collapse';
import { CollapseItem } from '../../utils/collapse-view';
import { headingLevel } from '../../utils/heading';
import { setStates } from '../../utils/states';

/**
 * Bloc repliable seul (« Options avancées », « Détail de la commande »), avec l'aspect, l'animation et les noms
 * de la section d'accordéon. Pour plusieurs sections liées, préférer cr-accordion.
 * @slot - Le contenu du bloc.
 * @slot meta - Valeur affichée à droite de l'en-tête (total, statistique…).
 * @part header - Le bouton de l'en-tête.
 * @part panel - Le contenu.
 */
@Component({
  tag: 'cr-collapsible',
  styleUrl: '../cr-accordion-item/cr-accordion-item.css',
  shadow: { delegatesFocus: true },
})
export class CrCollapsible {
  @Element() el!: HTMLCrCollapsibleElement;
  @AttachInternals() internals!: ElementInternals;

  /** Titre du bloc. */
  @Prop() label!: string;
  /** Bloc ouvert. */
  @Prop({ mutable: true, reflect: true }) open = false;
  /** Désactive le bloc. */
  @Prop({ reflect: true }) disabled = false;
  /** Niveau de titre de l'en-tête, de 1 à 6. */
  @Prop() headingLevel = 3;

  /** Émis quand le bloc s'ouvre ou se ferme ; detail : true si ouvert. */
  @Event() crToggle: EventEmitter<boolean>;

  @State() closing = false;

  private panel?: HTMLElement;
  private pending?: boolean;
  private running?: Animation;

  @Watch('open')
  onOpenChange(open: boolean) {
    this.closing = !open;
    this.pending = open;
    this.crToggle.emit(open);
  }

  componentDidRender() {
    setStates(this.internals, { open: this.open });
    if (this.pending === undefined || !this.panel) return;
    const open = this.pending;
    this.pending = undefined;
    this.running?.cancel();
    this.running = slide(this.panel, open, () => (this.closing = false));
  }

  private toggle = () => (this.open = !this.open);

  render() {
    return (
      <Host>
        <CollapseItem
          label={this.label}
          level={headingLevel(this.headingLevel)}
          open={this.open}
          disabled={this.disabled}
          shown={this.open || this.closing}
          onToggle={this.toggle}
          panelRef={(el) => (this.panel = el)}
        />
      </Host>
    );
  }
}
