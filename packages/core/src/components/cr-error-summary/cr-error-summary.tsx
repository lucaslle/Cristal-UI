import { Component, Element, Host, Method, State, h } from '@stencil/core';
import { byDocument, entryOf, ordered, titleOf, type SummaryEntry } from '../../utils/error-summary';
import { controlOf, isNative } from '../../utils/field-control';
import { t } from '../../utils/i18n';

const focusable = 'input, select, textarea, button, [tabindex], [contenteditable], cr-input, cr-textarea, cr-select, cr-checkbox, cr-switch, cr-radio-group, cr-segmented, cr-slider, cr-rating, cr-quantity, cr-otp, cr-date-picker, cr-file-upload, cr-tag-input, cr-card-input, cr-search';

/**
 * Récapitulatif des erreurs, placé dans un formulaire (en haut, en général). Masqué tant qu'il n'y a rien à récapituler.
 * À un envoi refusé, il liste les champs en erreur dans l'ordre du formulaire, avec un lien vers chacun, et prend le focus.
 * Les messages restent aussi affichés à côté des champs. Il ne change qu'au prochain envoi ou au prochain show().
 * @part summary - L'encadré.
 * @part title - Le titre, avec le nombre d'erreurs.
 * @part link - Un lien vers un champ en erreur.
 */
@Component({
  tag: 'cr-error-summary',
  styleUrl: 'cr-error-summary.css',
  shadow: true,
})
export class CrErrorSummary {
  @Element() el!: HTMLElement;

  @State() entries: SummaryEntry[] = [];

  private form?: HTMLFormElement | null;
  private invalid: Element[] = [];
  private pending = false;
  private box?: HTMLElement;

  connectedCallback() {
    this.form = this.el.closest('form');
    this.form?.addEventListener('invalid', this.onInvalid, true);
    this.form?.addEventListener('submit', this.clear);
    this.form?.addEventListener('reset', this.clear);
  }

  disconnectedCallback() {
    this.form?.removeEventListener('invalid', this.onInvalid, true);
    this.form?.removeEventListener('submit', this.clear);
    this.form?.removeEventListener('reset', this.clear);
  }

  /** Présente les erreurs actuelles du formulaire (par exemple celles renvoyées par le serveur), puis prend le focus. */
  @Method()
  async show() {
    // Les champs rendent à l'image suivante une erreur posée juste avant l'appel.
    await new Promise(requestAnimationFrame);
    this.invalid = [];
    // Les champs invalides programment la collecte ; sinon (seulement des erreurs de groupe), on la fait ici.
    this.form?.checkValidity();
    if (!this.pending) this.collect();
  }

  private onInvalid = (event: Event) => {
    this.invalid.push(event.target as Element);
    if (this.pending) return;
    this.pending = true;
    // Le navigateur valide tous les champs d'un coup : on rassemble la vague, puis on l'affiche à l'image suivante.
    requestAnimationFrame(() => this.collect());
  };

  private collect() {
    this.pending = false;
    const form = this.form;
    if (!form) return;
    const entries = this.invalid.map((element) => entryOf(element));
    // Ni un groupe ni un contrôle d'une autre bibliothèque ne sont validés par le navigateur : leur erreur est lue sur eux.
    form.querySelectorAll<HTMLElement & { error?: string }>('cr-fieldset, cr-field').forEach((holder) => {
      if (!holder.error) return;
      const control = holder.localName === 'cr-field' ? controlOf(holder) : undefined;
      if (control && isNative(control)) return;
      const target = control ?? holder.querySelector<HTMLElement>(focusable) ?? holder;
      entries.push({ ...entryOf(holder, target), message: holder.error ?? '' });
    });
    this.invalid = [];
    this.entries = ordered(entries.filter((entry) => entry.message), byDocument);
    if (this.entries.length) requestAnimationFrame(() => this.box?.focus());
  }

  private clear = () => {
    this.entries = [];
  };

  private go = (event: MouseEvent, target: HTMLElement) => {
    event.preventDefault();
    target.scrollIntoView({ block: 'center' });
    target.focus();
  };

  render() {
    const count = this.entries.length;
    return (
      <Host hidden={!count}>
        {count > 0 && (
          <div class="summary" part="summary" tabIndex={-1} role="group" aria-labelledby="title" ref={(el) => (this.box = el)}>
            <h2 class="title" id="title" part="title">
              {titleOf(count, t(this.el))}
            </h2>
            <ul class="list">
              {this.entries.map((entry) => (
                <li>
                  <a href="#" part="link" onClick={(event) => this.go(event, entry.target)}>
                    {entry.label} : {entry.message}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Host>
    );
  }
}
