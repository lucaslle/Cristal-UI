import { h } from '@stencil/core';
import { iconClose } from '../icons/paths';

let openOverlays = 0;
let previousOverflow = '';
/** Modales ouvertes, la plus récente à la fin : seule celle du dessus n'est pas inerte. */
let modals: HTMLDialogElement[] = [];
const regions = new WeakMap<HTMLDialogElement, HTMLElement[]>();
const HIDDEN = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';

/** Zones annoncées (polie, puis immédiate) posées dans la modale à la première notification : rien n'est ajouté aux autres. */
const liveRegions = (dialog: HTMLDialogElement) => {
  let pair = regions.get(dialog);
  if (!pair) {
    pair = ['status', 'alert'].map((role) => {
      const region = document.createElement('div');
      region.setAttribute('role', role);
      region.style.cssText = HIDDEN;
      return dialog.appendChild(region);
    });
    regions.set(dialog, pair);
  }
  return pair;
};

/**
 * Une modale ouverte rend le reste de la page inerte : une notification arrivée pendant ce temps est visible mais pas lue.
 * Son texte est donc aussi annoncé depuis la modale du dessus. Sans modale de Cristal ouverte, rien à faire.
 */
export const announceInModal = (text: string, urgent: boolean) => {
  const top = modals[modals.length - 1];
  if (!top?.open) return;
  const region = liveRegions(top)[urgent ? 1 : 0];
  // Une zone créée à l'instant doit exister vide avant le message, sinon les lecteurs d'écran ne le lisent pas.
  setTimeout(() => (region.textContent = text), 100);
};

export const syncDialog = (dialog: HTMLDialogElement | undefined, open: boolean) => {
  if (!dialog) return;
  if (open && !dialog.open) {
    dialog.showModal();
    modals.push(dialog);
    if (openOverlays++ === 0) {
      previousOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
    }
  }
  if (!open && dialog.open) dialog.close();
  if (!open) modals = modals.filter((other) => other !== dialog);
};

// Le fond (::backdrop) appartient au dialog : la cible est le dialog lui-même. Un menu ou un calendrier ouvert
// depuis le contenu peut déborder de la boîte, mais sa cible est un descendant, donc il ne ferme rien.
const outside = (event: MouseEvent) => {
  if (event.target !== event.currentTarget) return false;
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
  return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
};

/**
 * Clic sur le fond assombri d'un dialog modal. L'appui doit aussi commencer dehors : une sélection de texte qui déborde
 * de la boîte ne ferme rien, et un clic clavier (sans pointeur) non plus.
 */
export const backdropClick = (onBackdrop: () => void) => {
  let pressedOutside = false;
  return {
    onPointerDown: (event: PointerEvent) => (pressedOutside = outside(event)),
    onClick: (event: MouseEvent) => {
      if (pressedOutside && outside(event)) onBackdrop();
      pressedOutside = false;
    },
  };
};

export const releaseScroll = () => {
  if (openOverlays > 0 && --openOverlays === 0) document.documentElement.style.overflow = previousOverflow;
};

interface OverlayContentProps {
  label: string;
  /** Explication sous le titre, reliée à la fenêtre par aria-describedby="description". */
  description?: string;
  /** Élément placé avant le titre, comme la poignée d'un panneau déplaçable. */
  handle?: unknown;
  onHeaderPointerDown?: (event: PointerEvent) => void;
  closeLabel: string;
  hasFooter: boolean;
  onCloseClick: () => void;
}

export const OverlayContent = ({ label, description, handle, onHeaderPointerDown, closeLabel, hasFooter, onCloseClick }: OverlayContentProps) => [
  <div class="header" part="header" onPointerDown={onHeaderPointerDown}>
    {handle}
    <h2 class="title" id="title" part="title">
      {label}
    </h2>
    <button class="close" part="close" type="button" aria-label={closeLabel} onClick={onCloseClick}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path d={iconClose.join('')} stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </button>
  </div>,
  <div class="body" part="body">
    {description && (
      <p class="description" id="description" part="description">
        {description}
      </p>
    )}
    <slot />
  </div>,
  hasFooter && (
    <div class="footer" part="footer">
      <slot name="footer" />
    </div>
  ),
];
