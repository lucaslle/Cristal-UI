/**
 * États stylables depuis la page, par les états personnalisés du navigateur : `cr-input:state(user-invalid) { … }`.
 * Sans `internals.states` (rendu serveur, navigateur ancien), rien n'est posé et les règles de la page ne s'appliquent pas.
 */
export const setStates = (internals: ElementInternals | undefined, states: Record<string, boolean>) => {
  // Le typage DOM de Stencil ne déclare pas encore add et delete sur CustomStateSet, qui se comporte comme un Set.
  const set = internals?.states as unknown as Set<string> | undefined;
  if (!set) return;
  for (const [name, on] of Object.entries(states)) {
    if (on) set.add(name);
    else set.delete(name);
  }
};

interface Valued {
  el?: { localName: string };
  checked?: boolean;
  multiple?: boolean;
  values?: unknown[];
  files?: unknown[];
  value?: unknown;
  digits?: string;
  expiry?: string;
  cvc?: string;
  start?: string;
  end?: string;
}

/** Le champ n'a pas de valeur : rien ne serait envoyé ou rien n'est choisi (data-model, « Vide »). */
export const isEmpty = (field: Valued) => {
  const tag = field.el?.localName;
  // Un curseur a toujours une valeur, un contrôle segmenté envoie sa première option sans choix : jamais vides.
  if (tag === 'cr-slider' || tag === 'cr-segmented') return false;
  if (typeof field.checked === 'boolean') return !field.checked;
  if (Array.isArray(field.files)) return field.files.length === 0;
  if (Array.isArray(field.values) && (field.multiple || !('value' in field))) return field.values.length === 0;
  if (typeof field.digits === 'string') return !field.digits && !field.expiry && !field.cvc;
  if (tag === 'cr-rating') return !field.value;
  if (tag === 'cr-date-range') return !field.start && !field.end;
  const value = field.value;
  return value === '' || value === null || value === undefined || Number.isNaN(value);
};

interface Field extends Valued {
  internals?: ElementInternals;
  open?: boolean;
  /** Liste d'horaires ouverte (cr-time-picker, cr-date-time). */
  listOpen?: boolean;
  indeterminate?: boolean;
  required?: boolean;
  isDisabled?: boolean;
  readonly?: boolean;
  touched?: boolean;
}

/** Les six états communs des champs, à jour après chaque calcul de validité. */
export const fieldStates = (field: Field) => {
  const invalid = field.internals?.validity ? !field.internals.validity.valid : false;
  setStates(field.internals, {
    invalid,
    'user-invalid': invalid && !!field.touched,
    required: !!field.required,
    disabled: !!field.isDisabled,
    readonly: !!field.readonly,
    empty: isEmpty(field),
    // Liste déroulante et sélecteur de date (ouvert), case à cocher et interrupteur (coché, indéterminé).
    ...(typeof (field.open ?? field.listOpen) === 'boolean' && { open: !!(field.open || field.listOpen) }),
    ...(typeof field.checked === 'boolean' && { checked: field.checked && !field.indeterminate }),
    ...(typeof field.indeterminate === 'boolean' && { indeterminate: field.indeterminate }),
  });
};
