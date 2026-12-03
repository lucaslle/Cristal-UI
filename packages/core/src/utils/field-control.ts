/** Champ générique : le contrôle qu'il habille et les liens d'accessibilité vers ses textes. */

export type TextSlot = 'label' | 'hint' | 'error';
type Native = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Le contrôle habillé : le premier enfant direct sans emplacement nommé. */
export const controlOf = (host: HTMLElement) => Array.from(host.children).find((child) => !child.hasAttribute('slot')) as HTMLElement | undefined;

export const isNative = (control: Element): control is Native => ['INPUT', 'SELECT', 'TEXTAREA'].includes(control.tagName);

/**
 * Textes du libellé, de l'aide et de l'erreur que le contrôle référence : une référence aria ne traverse pas le shadow DOM,
 * elle relie deux éléments du même arbre. Ils sont masqués, en fin de page et hors du contrôle : un framework qui hydrate
 * le contenu du champ (React) ne doit pas y trouver de nœud qu'il n'a pas rendu. Le texte visible est dans le shadow DOM.
 */
export const ensureTexts = (id: string) => {
  let holder = document.getElementById(id);
  if (!holder) {
    holder = document.createElement('div');
    holder.id = id;
    holder.hidden = true;
    holder.setAttribute('data-cr-field', '');
    for (const slot of ['label', 'hint', 'error'] as const) holder.append(Object.assign(document.createElement('span'), { id: `${id}-${slot}` }));
    document.body.append(holder);
  }
  const [label, hint, error] = Array.from(holder.children) as HTMLElement[];
  return { holder, label, hint, error } satisfies Record<TextSlot | 'holder', HTMLElement>;
};

const attribute = (element: Element, name: string, value: string | null) =>
  value === null ? element.removeAttribute(name) : element.setAttribute(name, value);

/** Pose un état seulement s'il est demandé, et ne retire que ce que le champ a posé lui-même (pas un réglage de la page). */
const ownState = (control: HTMLElement, name: 'required' | 'disabled' | 'readOnly', on: boolean) => {
  const mark = `crField${name}`;
  if (on && !(control as unknown as Record<string, boolean>)[name]) {
    (control as unknown as Record<string, boolean>)[name] = true;
    control.dataset[mark] = '';
  } else if (!on && mark in control.dataset) {
    (control as unknown as Record<string, boolean>)[name] = false;
    delete control.dataset[mark];
  }
};

export interface ControlState {
  id: string;
  hint?: string;
  /** Message affiché : erreur du code, ou message automatique. */
  shown: string;
  /** Erreur posée par le code : elle bloque l'envoi d'un contrôle natif. */
  error?: string;
  required: boolean;
  disabled: boolean;
  readonly: boolean;
}

export const linkControl = (control: HTMLElement, { id, hint, shown, error, required, disabled, readonly }: ControlState) => {
  attribute(control, 'aria-labelledby', `${id}-label`);
  attribute(control, 'aria-describedby', [shown && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || null);
  attribute(control, 'aria-invalid', shown ? 'true' : null);
  if (isNative(control)) {
    ownState(control, 'required', required);
    ownState(control, 'disabled', disabled);
    if (!(control instanceof HTMLSelectElement)) ownState(control, 'readOnly', readonly);
    control.setCustomValidity(error ?? '');
    return;
  }
  attribute(control, 'aria-required', required ? 'true' : null);
  attribute(control, 'aria-disabled', disabled ? 'true' : null);
  attribute(control, 'aria-readonly', readonly ? 'true' : null);
};

const formControls = 'input, select, textarea, button';
const isFormControl = (element: Element) => element.matches(formControls) || !!(element.constructor as { formAssociated?: boolean }).formAssociated;
const byGroup = new WeakMap<HTMLElement, { set: WeakSet<Element>; observer?: MutationObserver }>();

/**
 * Désactive ou réactive tous les champs d'un groupe : un fieldset placé dans le shadow DOM ne désactive pas les champs projetés.
 * Seuls les champs que le groupe a désactivés sont réactivés ; un `disabled` posé par la page reste.
 */
export const setGroupDisabled = (group: HTMLElement, disabled: boolean) => {
  const state = byGroup.get(group) ?? { set: new WeakSet<Element>() };
  byGroup.set(group, state);
  const apply = (root: Element) => {
    for (const element of [root, ...Array.from(root.querySelectorAll('*'))]) {
      if (element === group || !isFormControl(element) || element.hasAttribute('disabled')) continue;
      element.setAttribute('disabled', '');
      state.set.add(element);
    }
  };
  if (disabled) {
    apply(group);
    state.observer ??= new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => node instanceof Element && apply(node))));
    state.observer.observe(group, { childList: true, subtree: true });
    return;
  }
  state.observer?.disconnect();
  state.observer = undefined;
  group.querySelectorAll('*').forEach((element) => {
    if (!state.set.has(element)) return;
    element.removeAttribute('disabled');
    state.set.delete(element);
  });
};
