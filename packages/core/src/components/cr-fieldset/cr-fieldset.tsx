import { Build, Component, Element, Prop, Watch, h } from '@stencil/core';
import { FieldText, RequiredMark, describedBy } from '../../utils/field';
import { setGroupDisabled } from '../../utils/field-control';
import { t } from '../../utils/i18n';

/**
 * Groupe de champs titré : une adresse, une date en trois parties, un ensemble de cases à cocher.
 * Le titre est annoncé quand la personne entre dans le groupe, avec l'aide et l'erreur commune.
 * Désactivé, il désactive tous les champs qu'il contient (Cristal, natifs ou habillés par cr-field).
 * @slot - Les champs du groupe.
 * @part group - Le cadre du groupe.
 * @part label - Le titre.
 * @part hint - Le texte d'aide.
 * @part error - L'erreur commune.
 */
@Component({
  tag: 'cr-fieldset',
  styleUrls: ['../../global/field.css', '../../global/field-text.css', 'cr-fieldset.css'],
  shadow: true,
})
export class CrFieldset {
  @Element() el!: HTMLElement;

  /** Titre du groupe, annoncé à l'entrée dans le groupe (obligatoire). */
  @Prop() label!: string;
  /** Texte d'aide sous le titre. */
  @Prop() hint?: string;
  /** Erreur commune au groupe (« La date de naissance est incomplète ») ; elle figure dans le récapitulatif des erreurs. */
  @Prop() error?: string;
  /** Affiche et annonce la marque obligatoire ; la validation reste celle des champs du groupe. */
  @Prop({ reflect: true }) required = false;
  /** Désactive tous les champs du groupe : ni focus, ni modification, ni envoi. */
  @Prop({ reflect: true }) disabled = false;

  @Watch('disabled')
  disabledChanged() {
    if (Build.isBrowser) setGroupDisabled(this.el, this.disabled);
  }

  componentDidLoad() {
    if (this.disabled) this.disabledChanged();
  }

  render() {
    const id = 'group';
    return (
      <fieldset class="group" part="group" aria-describedby={describedBy({ id, hint: this.hint, error: this.error })}>
        <legend class="label" part="label">
          {this.label}
          <RequiredMark required={this.required} />
          {/* Un groupe n'accepte pas aria-required : l'obligation est dite dans son nom. */}
          {this.required && <span class="sr-only"> {t(this.el).requiredGroup}</span>}
        </legend>
        <div class="texts">
          <FieldText id={id} hint={this.hint} error={this.error} />
        </div>
        <div class="fields">
          <slot />
        </div>
      </fieldset>
    );
  }
}
