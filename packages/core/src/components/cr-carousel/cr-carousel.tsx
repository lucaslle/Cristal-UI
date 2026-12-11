import { Build, Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { CarouselStop, canRun, carouselStep, slideLabel } from '../../utils/carousel';
import { CarouselControls } from '../../utils/carousel-view';
import { isRtl } from '../../utils/dir';
import { tAdvanced } from '../../utils/i18n-advanced';
import { PauseToggle } from '../../utils/pause-toggle';
import { reducedMotion } from '../../utils/popup';

/**
 * Carrousel : une diapositive à la fois, des boutons « précédente » et « suivante », des indicateurs facultatifs
 * et le glissement au toucher (modèle APG « Carousel »). Rien ne défile seul par défaut ; avec `autoplay`, un bouton
 * pause vient en premier, et le défilement s'arrête au survol, au focus et quand l'onglet est masqué.
 * @slot - Les diapositives, des cr-carousel-item.
 * @part viewport - La zone qui fait défiler les diapositives ; focalisable, ses flèches passent d'une diapositive à l'autre.
 * @part controls - La rangée des boutons et des indicateurs.
 * @part previous - Le bouton « précédente ».
 * @part next - Le bouton « suivante ».
 * @part indicators - Le groupe des indicateurs.
 * @part indicator - Un indicateur de position.
 * @part toggle - Le bouton pause du défilement automatique.
 * @prop --cr-carousel-indicator-size: Diamètre d'un indicateur (défaut : 8px).
 */
@Component({
  tag: 'cr-carousel',
  styleUrls: ['../../global/dir.css', '../../global/dir-icon.css', 'cr-carousel.css'],
  shadow: true,
})
export class CrCarousel {
  @Element() el!: HTMLCrCarouselElement;

  /** Nom du carrousel, annoncé par les lecteurs d'écran (« Photos du produit »), obligatoire. */
  @Prop() label!: string;
  /** Affiche les indicateurs de position sous les diapositives. */
  @Prop() indicators = false;
  /** Défilement automatique, désactivé par défaut. Il ne démarre jamais avec « réduire les animations ». */
  @Prop() autoplay = false;
  /** Délai entre deux diapositives du défilement automatique, en millisecondes. */
  @Prop() interval = 5000;
  /** Diapositive affichée, à partir de 0. La changer par le code n'émet pas crChange. */
  @Prop({ mutable: true }) index = 0;

  /** Émis quand la diapositive change par une action de la personne ou le défilement automatique ; detail : le nouvel index. */
  @Event() crChange: EventEmitter<number>;

  @State() items: HTMLElement[] = [];
  @State() stopped: CarouselStop = 'none';
  @State() announce = '';

  private viewport?: HTMLElement;
  private observer?: MutationObserver;
  private timer?: ReturnType<typeof setTimeout>;
  private settleTimer?: ReturnType<typeof setTimeout>;
  private hovering = false;

  connectedCallback() {
    this.read();
    if (!Build.isBrowser) return;
    this.observer = new MutationObserver(() => this.read());
    this.observer.observe(this.el, { childList: true, subtree: true, attributeFilter: ['label'] });
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
    clearTimeout(this.timer);
  }

  componentWillLoad() {
    if (Build.isBrowser && this.autoplay && reducedMotion()) this.stopped = 'user';
  }

  componentDidLoad() {
    if (!this.label) console.warn('cr-carousel : le carrousel n’a pas de label.');
    this.viewport?.addEventListener('scrollend', this.settle);
    this.scrollTo(this.index, false);
    this.schedule();
  }

  @Watch('index')
  indexChanged() {
    if (!Number.isInteger(this.index)) return void (this.index = 0);
    this.mark();
    this.scrollTo(this.index, true);
    this.schedule();
  }

  @Watch('stopped')
  @Watch('autoplay')
  @Watch('interval')
  stateChanged() {
    this.schedule();
  }

  private read() {
    const children = Array.from(this.el.children) as HTMLElement[];
    this.items = children.filter((child) => child.localName === 'cr-carousel-item');
    if (Build.isBrowser && this.items.length < children.length) console.warn('cr-carousel : seuls les cr-carousel-item sont des diapositives.');
    if (this.index >= this.items.length) this.index = Math.max(0, this.items.length - 1);
    this.mark();
    this.schedule();
  }

  /** Rôle, nom et inertie de chaque diapositive : seule la diapositive affichée est atteignable. */
  private mark() {
    const m = tAdvanced(this.el);
    this.items.forEach((item, i) => {
      item.setAttribute('role', 'group');
      item.setAttribute('aria-roledescription', m.slide);
      item.setAttribute('aria-label', slideLabel(i + 1, this.items.length, item.getAttribute('label') ?? (item as { label?: string }).label, m));
      if (i === this.index) item.removeAttribute('inert');
      else item.setAttribute('inert', '');
    });
  }

  private scrollTo(index: number, smooth: boolean) {
    const viewport = this.viewport;
    if (!viewport) return;
    viewport.scrollTo({ left: index * viewport.clientWidth * (isRtl(this.el) ? -1 : 1), behavior: smooth && !reducedMotion() ? 'smooth' : 'auto' });
  }

  private schedule() {
    clearTimeout(this.timer);
    if (!Build.isBrowser || !canRun(this.stopped, this.autoplay, this.items.length)) return;
    this.timer = setTimeout(() => this.go(carouselStep(this.index, this.items.length, 1, true), false), this.interval);
  }

  /** Changement venu de la personne (annoncé) ou du défilement automatique (muet). */
  private go = (next: number, announce = true) => {
    if (next === this.index) return;
    this.index = next;
    this.crChange.emit(next);
    if (announce) this.announce = this.items[next]?.getAttribute('aria-label') ?? '';
  };

  // Fin d'un glissement : la diapositive sous l'accroche. Une position entre deux diapositives vient d'un défilement interrompu par un autre.
  private settle = () => {
    const viewport = this.viewport;
    if (!viewport || !viewport.clientWidth) return;
    const ratio = Math.abs(viewport.scrollLeft) / viewport.clientWidth;
    const shown = Math.round(ratio);
    if (Math.abs(ratio - shown) < 0.05 && shown < this.items.length) this.go(shown);
  };

  // scrollend manque dans certains navigateurs : 100 ms sans défilement le remplacent.
  private onScroll = () => {
    if ('onscrollend' in window) return;
    clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(this.settle, 100);
  };

  private onVisibility = () => {
    if (document.hidden && (this.stopped === 'none' || this.stopped === 'hover')) this.stopped = 'hidden';
    else if (!document.hidden && this.stopped === 'hidden') this.stopped = this.hovering ? 'hover' : 'none';
  };

  private onEnter = () => {
    this.hovering = true;
    if (this.stopped === 'none') this.stopped = 'hover';
  };

  private onLeave = () => {
    this.hovering = false;
    if (this.stopped === 'hover') this.stopped = 'none';
  };

  // Le focus au clavier arrête le défilement jusqu'au bouton ; un clic de souris ne compte pas comme focus.
  private onFocusIn = (event: FocusEvent) => {
    const target = event.composedPath()[0] as Element;
    if (this.autoplay && this.stopped !== 'user' && target.matches?.(':focus-visible')) this.stopped = 'focus';
  };

  private toggle = () => {
    const paused = this.stopped === 'user' || this.stopped === 'focus';
    this.stopped = paused ? (this.hovering ? 'hover' : 'none') : 'user';
  };

  render() {
    const m = tAdvanced(this.el);
    const count = this.items.length;
    const paused = this.stopped === 'user' || this.stopped === 'focus';
    const rotating = canRun(this.stopped, this.autoplay, count);
    return (
      <Host role="region" aria-roledescription={m.carousel} aria-label={this.label} onPointerEnter={this.onEnter} onPointerLeave={this.onLeave} onFocusin={this.onFocusIn}>
        {this.autoplay && count > 1 && <PauseToggle host={this.el} paused={paused} onToggle={this.toggle} label={m.stopRotation} />}
        <div class="viewport" part="viewport" role="group" aria-label={m.slides} tabindex="0" ref={(el) => (this.viewport = el)} onScroll={this.onScroll}>
          <slot onSlotchange={() => this.read()} />
        </div>
        {count > 1 && <CarouselControls m={m} index={this.index} count={count} loop={this.autoplay} indicators={this.indicators} onGo={this.go} />}
        <div class="sr-only" aria-live={rotating ? 'off' : 'polite'} aria-atomic="true">
          {this.announce}
        </div>
      </Host>
    );
  }
}
