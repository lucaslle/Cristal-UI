export type ToolbarOrientation = 'horizontal' | 'vertical';

const STEPS: Record<ToolbarOrientation, Record<string, 1 | -1>> = {
  horizontal: { ArrowRight: 1, ArrowLeft: -1 },
  vertical: { ArrowDown: 1, ArrowUp: -1 },
};

/**
 * Contrôle visé par une touche dans une barre d'outils : flèches de l'axe avec bouclage, Début et Fin,
 * contrôles désactivés sautés. undefined pour une autre touche, ou sans contrôle actif.
 */
export const toolbarMove = (key: string, orientation: ToolbarOrientation, disabled: boolean[], current: number) => {
  const enabled = [...disabled.keys()].filter((index) => !disabled[index]);
  if (!enabled.length) return undefined;
  if (key === 'Home') return enabled[0];
  if (key === 'End') return enabled.at(-1);
  const step = STEPS[orientation][key];
  if (!step) return undefined;
  const count = disabled.length;
  for (let offset = 1; offset <= count; offset++) {
    const index = (((current + step * offset) % count) + count) % count;
    if (!disabled[index]) return index;
  }
  return undefined;
};

const NATIVE = 'button, a[href], input, select, textarea, [tabindex]';
const TYPING = 'input, textarea, [contenteditable]:not([contenteditable="false"]), [popover]';

/** Contrôle d'une barre : bouton, lien, champ ou composant Cristal, sauf le séparateur. */
export const isControl = (el: Element) => (el.localName.startsWith('cr-') && el.localName !== 'cr-divider') || (el.matches(NATIVE) && el.getAttribute('role') !== 'separator');

export const isDisabled = (el: Element) => el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true';

/** Vrai si la touche vient d'un champ de saisie ou d'un panneau ouvert (menu) : ils gardent leurs flèches. */
export const isTyping = (path: EventTarget[]) => path.some((el) => el instanceof Element && el.matches(TYPING));

const TARGET = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])';

/**
 * Focalise un contrôle comme Tab le ferait : son arrêt de Tab intérieur s'il en a un (l'option cochée d'un contrôle
 * segmenté, que la délégation du focus ne choisit pas), sinon le contrôle, sinon son premier élément focalisable.
 */
export const focusControl = (el: HTMLElement) => {
  const stop = el.shadowRoot?.querySelector<HTMLElement>('[tabindex="0"]');
  if (stop) return stop.focus();
  el.focus();
  if (!el.shadowRoot || el.shadowRoot.activeElement) return;
  el.shadowRoot.querySelector<HTMLElement>(TARGET)?.focus();
};
