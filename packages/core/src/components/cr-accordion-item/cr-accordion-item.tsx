import { AttachInternals, Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { AccordionAnimation, AccordionVariant, EASE, reveal } from '../../utils/accordion';
import { slide } from '../../utils/collapse';
import { CollapseItem } from '../../utils/collapse-view';
import { reducedMotion } from '../../utils/popup';
import { setStates } from '../../utils/states';

/**
 * Section d'un accordéon, à placer dans cr-accordion.
 * @slot - Le contenu de la section.
 * @slot meta - Valeur affichée à droite de l'en-tête (total, statistique…).
 * @part header - Le bouton de l'en-tête.
 * @part panel - Le contenu.
 */
@Component({
  tag: 'cr-accordion-item',
  styleUrls: ['cr-accordion-item.css', 'panels.css'],
  shadow: { delegatesFocus: true },
})
export class CrAccordionItem {
  @Element() el!: HTMLCrAccordionItemElement;
  @AttachInternals() internals!: ElementInternals;

  /** Titre de la section. */
  @Prop() label!: string;
  /** Section ouverte. */
  @Prop({ mutable: true, reflect: true }) open = false;
  /** Désactive la section. */
  @Prop({ reflect: true }) disabled = false;

  /** Émis quand la section s'ouvre ou se ferme ; detail : true si ouverte. */
  @Event() crToggle: EventEmitter<boolean>;

  @State() closing = false;

  private panel?: HTMLElement;
  private content?: HTMLSlotElement;
  private box?: HTMLElement;
  private pending?: boolean;
  private running?: Animation;

  @Watch('open')
  onOpenChange(open: boolean) {
    this.closing = !open;
    this.pending = open;
    this.crToggle.emit(open);
  }

  private config() {
    const parent = this.el.parentElement;
    const accordion = parent?.tagName === 'CR-ACCORDION' ? (parent as HTMLCrAccordionElement) : undefined;
    const siblings = accordion ? Array.from(accordion.children).filter((child) => child.tagName === 'CR-ACCORDION-ITEM') : [this.el];
    return {
      variant: (accordion?.variant ?? accordion?.getAttribute('variant') ?? 'list') as AccordionVariant,
      animation: (accordion?.animation ?? accordion?.getAttribute('animation') ?? 'slide') as AccordionAnimation,
      numbered: accordion?.numbered ?? accordion?.hasAttribute('numbered') ?? false,
      level: accordion?.headingLevel ?? Number(accordion?.getAttribute('heading-level') ?? 3),
      index: siblings.indexOf(this.el),
    };
  }

  componentDidRender() {
    setStates(this.internals, { open: this.open });
    const panel = this.panel;
    if (this.pending === undefined || !panel) return;
    const open = this.pending;
    this.pending = undefined;
    this.running?.cancel();
    const { variant, animation } = this.config();
    if (open && animation === 'cascade') reveal(this.content?.assignedElements({ flatten: true }) ?? []);
    if (variant === 'panels') return this.widen(panel, open);
    this.running = slide(panel, open, () => (this.closing = false));
  }

  /** Panneaux : pendant l'élargissement, le contenu ne défile pas et reste invisible, puis apparaît en fondu. */
  private widen(panel: HTMLElement, open: boolean) {
    this.closing = false;
    if (!open || reducedMotion() || this.el.hasAttribute('data-instant') || !this.box) return;
    panel.style.overflow = 'hidden';
    this.running = this.box.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 400, easing: EASE, fill: 'backwards' });
    this.running.onfinish = this.running.oncancel = () => (panel.style.overflow = '');
  }

  private toggle = () => {
    if (this.config().variant === 'panels' && this.open) return;
    this.open = !this.open;
  };

  render() {
    const { variant, animation, numbered, level, index } = this.config();
    return (
      <Host data-variant={variant} data-animation={animation}>
        <CollapseItem
          label={this.label}
          level={level}
          open={this.open}
          disabled={this.disabled}
          shown={this.open || this.closing}
          chevron={variant !== 'panels'}
          onToggle={this.toggle}
          panelRef={(el) => (this.panel = el)}
          boxRef={(el) => (this.box = el)}
          slotRef={(el) => (this.content = el)}
        >
          {numbered && <span class="number">{String(index + 1).padStart(2, '0')}</span>}
        </CollapseItem>
      </Host>
    );
  }
}
