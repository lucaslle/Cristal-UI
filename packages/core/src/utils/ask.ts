import { t } from './i18n';

export interface AskOptions {
  /** Question posée, courte et précise : titre de la modale et nom annoncé (obligatoire). */
  question: string;
  /** Explication, annoncée comme description. */
  description?: string;
  /** Libellé du bouton qui confirme, le verbe de l'action ; « Confirmer » par défaut. */
  confirmLabel?: string;
  /** Libellé du bouton qui annule ; « Annuler » par défaut. */
  cancelLabel?: string;
}

type Dialog = HTMLElement & { open: boolean; componentOnReady?: () => Promise<unknown> };

let queue: Promise<unknown> = Promise.resolve();

const deepActive = () => {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active as HTMLElement | null;
};

/** Rend le focus à l'élément d'avant ; s'il a disparu, au début du contenu principal plutôt que de le perdre. */
const refocus = (before: HTMLElement | null) => {
  if (before?.isConnected) return before.focus();
  const main = document.querySelector('main');
  if (!main) return document.body.focus();
  if (!main.hasAttribute('tabindex')) {
    main.setAttribute('tabindex', '-1');
    main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true });
  }
  main.focus();
};

const button = (label: string, variant?: string) => {
  const element = document.createElement('cr-button');
  element.slot = 'footer';
  if (variant) element.setAttribute('variant', variant);
  element.textContent = label;
  return element;
};

const open = async ({ question, description, confirmLabel, cancelLabel }: AskOptions) => {
  const before = deepActive();
  const m = t(document.documentElement);
  const dialog = document.createElement('cr-dialog') as Dialog;
  dialog.setAttribute('label', question);
  dialog.setAttribute('alert', '');
  if (description) dialog.setAttribute('description', description);
  const cancel = button(cancelLabel ?? m.cancel, 'secondary');
  const confirm = button(confirmLabel ?? m.confirm);
  dialog.append(cancel, confirm);
  document.body.append(dialog);
  await customElements.whenDefined('cr-dialog');
  await dialog.componentOnReady?.();
  const confirmed = await new Promise<boolean>((resolve) => {
    let answer = false;
    confirm.addEventListener('click', () => ((answer = true), (dialog.open = false)));
    cancel.addEventListener('click', () => (dialog.open = false));
    // Échap, clic à côté ou toute autre fermeture : la réponse est non.
    dialog.addEventListener('crClose', () => resolve(answer), { once: true });
    dialog.open = true;
    requestAnimationFrame(() => cancel.focus());
  });
  dialog.remove();
  refocus(before);
  return confirmed;
};

/** Demande une confirmation dans une modale et répond oui ou non ; une seule à la fois, les suivantes attendent. */
export const ask = (options: AskOptions): Promise<boolean> => {
  if (typeof document === 'undefined') return Promise.resolve(false);
  const answer = queue.then(() => open(options));
  queue = answer.catch(() => undefined);
  return answer;
};
