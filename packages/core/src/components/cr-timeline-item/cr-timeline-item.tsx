import { Component, Element, Host, Prop, h } from '@stencil/core';
import { AlertIcon } from '../../utils/alert';
import { t } from '../../utils/i18n';
import { formatEventDate } from '../../utils/timeline';

export type TimelineStatus = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

/**
 * Un événement de la frise chronologique : sa date, son titre, son état et son texte.
 * L'état se voit par une icône et une couleur, et il est annoncé en texte (« Erreur : »).
 * @slot - Le texte de l'événement.
 * @part marker - La pastille sur la ligne.
 * @part date - La date.
 * @part heading - Le titre.
 * @part body - Le texte.
 */
@Component({
  tag: 'cr-timeline-item',
  styleUrl: 'cr-timeline-item.css',
  shadow: true,
})
export class CrTimelineItem {
  @Element() el!: HTMLElement;

  /** Date de l'événement, au format ISO (2026-12-03 ou 2026-12-03T09:12) : lisible par les machines, et formatée dans la langue de la page. */
  @Prop() date?: string;
  /** Texte affiché à la place de la date formatée (« Hier ») ; la date ISO reste lisible par les machines. */
  @Prop() dateText?: string;
  /** Titre de l'événement (« Commande passée »). */
  @Prop() heading!: string;
  /** État : neutral (par défaut), info, success, warning ou danger (affiché « Erreur »). */
  @Prop({ reflect: true }) status: TimelineStatus = 'neutral';

  render() {
    const m = t(this.el);
    const shown = this.dateText || (this.date ? formatEventDate(this.date, m.locale) : undefined);
    const status = this.status in m.alertPrefix ? (this.status as keyof typeof m.alertPrefix) : undefined;
    return (
      <Host>
        <span class="marker" part="marker">
          {status ? <AlertIcon variant={status} /> : <span class="dot" />}
        </span>
        <div class="content">
          {shown &&
            (this.date ? (
              <time class="date" part="date" dateTime={this.date}>
                {shown}
              </time>
            ) : (
              <span class="date" part="date">
                {shown}
              </span>
            ))}
          <p class="heading" part="heading">
            {status && <span class="sr-only">{m.alertPrefix[status]}</span>}
            {this.heading}
          </p>
          <div class="body" part="body">
            <slot />
          </div>
        </div>
      </Host>
    );
  }
}
