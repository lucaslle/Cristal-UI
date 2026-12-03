import { MixedInCtor, Prop, State } from '@stencil/core';
import type { ErrorAnimation } from './field';

export type FieldSize = 's' | 'm' | 'l';

/** Réglages communs aux 16 champs de formulaire, déclarés une seule fois : `export class CrX extends Mixin(fieldProps)`. */
export const fieldProps = <B extends MixedInCtor>(Base: B) => {
  class FieldProps extends Base {
    /** Nom envoyé avec le formulaire. */
    @Prop({ reflect: true }) name?: string;
    /** Texte d'aide affiché sous le champ, lu par les lecteurs d'écran. */
    @Prop() hint?: string;
    /** Message d'erreur : rend le champ invalide et remplace le message automatique de validation ; vide, la validation automatique reprend. */
    @Prop() error?: string;
    /** Rend la saisie obligatoire : un champ vide bloque l'envoi du formulaire. */
    @Prop({ reflect: true }) required = false;
    /** Désactive le champ : ni focus, ni modification, ni envoi. */
    @Prop({ reflect: true }) disabled = false;
    /** Lecture seule : le champ reste atteignable au clavier et envoie sa valeur, mais ne se modifie pas. */
    @Prop({ reflect: true }) readonly = false;
    /** Taille : s, m ou l, alignée sur les boutons. Sans elle, la variable --cr-field-height héritée, sinon m. */
    @Prop({ reflect: true }) size?: FieldSize;
    /** Animation de l'erreur quand elle apparaît et à chaque envoi refusé : none (par défaut), zigzag, pop, drop, echo, jitter ou wobble. */
    @Prop({ reflect: true }) errorAnimation: ErrorAnimation = 'none';
    /** Désactivé par un groupe de champs (fieldset) : tenu à part de `disabled`, dont l'attribut empêcherait le groupe de le réactiver. */
    @State() groupDisabled = false;

    /** Validité du champ, comme sur un champ natif (lecture seule). */
    get validity(): ValidityState | undefined {
      return (this as { internals?: ElementInternals }).internals?.validity;
    }

    /** Message de validation du champ, vide s'il est valide, comme sur un champ natif (lecture seule). */
    get validationMessage(): string {
      return (this as { internals?: ElementInternals }).internals?.validationMessage ?? '';
    }

    /** Désactivé par sa propriété ou par son groupe. */
    get isDisabled() {
      return this.disabled || this.groupDisabled;
    }

    /** Appelé par le navigateur quand le groupe de champs (fieldset) qui contient le champ est désactivé ou réactivé. */
    formDisabledCallback(disabled: boolean) {
      this.groupDisabled = disabled;
    }
  }
  return FieldProps;
};
