import { t } from './i18n';
import { announceInModal } from './overlay';
import { admit, defaultDuration, type ToastCloseReason, type ToastOptions } from './toast-queue';

export type { ToastCloseReason, ToastOptions, ToastVariant } from './toast-queue';

export interface ToastHandle {
  /** Ferme la notification, affichée ou encore en attente. */
  close(): void;
  /** Se résout une seule fois, avec la raison de la fermeture. */
  closed: Promise<ToastCloseReason>;
}

type Alert = HTMLElement & { open: boolean };
type Entry = { options: ToastOptions; alert?: Alert; reason?: ToastCloseReason; settled: boolean; done: (reason: ToastCloseReason) => void };

let visible: Entry[] = [];
let waiting: Entry[] = [];

const zone = () => {
  let toaster = document.querySelector('cr-toaster');
  if (!toaster) toaster = document.body.appendChild(document.createElement('cr-toaster'));
  return toaster as HTMLElement & { raise?: () => Promise<void> };
};

const finish = (entry: Entry, reason: ToastCloseReason) => {
  if (entry.settled) return;
  entry.settled = true;
  entry.done(reason);
};

// Le texte passe par des attributs, textContent et des nœuds texte : il n'est jamais interprété comme du contenu de page.
const build = (entry: Entry) => {
  const { heading, message, variant = 'info', action } = entry.options;
  const alert = document.createElement('cr-alert') as Alert;
  alert.setAttribute('variant', variant);
  alert.setAttribute('duration', String(defaultDuration(entry.options)));
  if (heading) alert.setAttribute('heading', heading);
  if (message) alert.append(document.createTextNode(message));
  if (action) {
    const button = document.createElement('cr-button');
    button.slot = 'action';
    button.setAttribute('size', 's');
    button.setAttribute('variant', 'secondary');
    button.textContent = action.label;
    button.addEventListener('click', () => {
      entry.reason = 'action';
      alert.open = false;
      action.onAction();
    });
    alert.append(button);
  }
  alert.addEventListener('crClose', (event) => {
    alert.remove();
    visible = visible.filter((other) => other !== entry);
    finish(entry, entry.reason ?? (event as CustomEvent<ToastCloseReason>).detail ?? 'code');
    pump();
  });
  return alert;
};

const show = (entry: Entry) => {
  const toaster = zone();
  entry.alert = build(entry);
  visible.push(entry);
  toaster.append(entry.alert);
  // Repasse au-dessus d'une modale ouverte depuis ; dans une modale de Cristal, le texte y est aussi annoncé.
  toaster.raise?.();
  const { heading = '', message = '', variant = 'info' } = entry.options;
  announceInModal(`${t(toaster).alertPrefix[variant]}${[heading, message].filter(Boolean).join(' ')}`, variant === 'danger');
};

const pump = () => {
  const { enter, wait } = admit(visible.length, waiting);
  waiting = wait;
  enter.forEach(show);
};

/** Affiche une notification en un appel, depuis n'importe quel code de la page ; sans effet pendant le rendu côté serveur. */
export const toast = (options: ToastOptions): ToastHandle => {
  let done!: (reason: ToastCloseReason) => void;
  const closed = new Promise<ToastCloseReason>((resolve) => (done = resolve));
  const entry: Entry = { options, settled: false, done };
  const close = () => {
    if (entry.settled) return;
    if (!entry.alert) {
      waiting = waiting.filter((other) => other !== entry);
      return finish(entry, 'code');
    }
    entry.reason ??= 'code';
    entry.alert.open = false;
  };
  if (typeof document === 'undefined') finish(entry, 'code');
  else {
    waiting.push(entry);
    pump();
  }
  return { close, closed };
};
