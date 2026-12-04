import { AttachInternals, Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { AccordionAnimation, AccordionVariant, EASE, reveal } from '../../utils/accordion';
import { reducedMotion } from '../../utils/popup';
import { setStates } from '../../utils/states';
import { iconChevronDown } from '../../icons/paths';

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
    if (reducedMotion()) {
      this.closing = false;
      return;
    }
    const height = `${panel.scrollHeight}px`;
    panel.style.overflow = 'hidden';
    this.running = panel.animate({ height: open ? ['0px', height] : [height, '0px'], opacity: open ? [0, 1] : [1, 0] }, { duration: 300, easing: EASE });
    this.running.oncancel = () => (panel.style.overflow = '');
    this.running.onfinish = () => {
      panel.style.overflow = '';
      if (!open) this.closing = false;
    };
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
        <div class="item">
          <div role="heading" aria-level={level}>
            <button
              id="header"
              class="header"
              part="header"
              type="button"
              aria-expanded={this.open ? 'true' : 'false'}
              aria-controls="panel"
              disabled={this.disabled}
              onClick={this.toggle}
            >
              {numbered && <span class="number">{String(index + 1).padStart(2, '0')}</span>}
              <span class="label">{this.label}</span>
              <span class="meta">
                <slot name="meta" />
              </span>
              {variant !== 'panels' && (
                <svg class="chevron" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path d={iconChevronDown.join('')} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                </svg>
              )}
            </button>
          </div>
          <div ref={(el) => (this.panel = el)} id="panel" class="panel" part="panel" role="region" aria-labelledby="header" hidden={!this.open && !this.closing}>
            <div ref={(el) => (this.box = el)} class="content">
              <slot ref={(el) => (this.content = el as HTMLSlotElement)} />
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
