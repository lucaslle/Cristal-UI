const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable]:not([contenteditable="false"])';
const TYPING = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

const focusable = (el: Element) => el.matches(FOCUSABLE) || (el.localName.startsWith('cr-') && el.localName !== 'cr-context-menu');

/** Vrai si l'événement vient d'un champ de saisie : le menu du navigateur y reste (copier, coller, correcteur). */
export const fromTyping = (event: Event) => event.composedPath().some((el) => el instanceof Element && el.matches(TYPING));

/**
 * Élément d'origine : le premier élément du chemin de l'événement dans le DOM léger de la zone,
 * ou, au pointeur, son premier ancêtre focalisable dans la zone (la ligne plutôt que son texte).
 */
export const originOf = (event: Event, zone: HTMLElement, pointer: boolean) => {
  const light = event.composedPath().filter((el): el is HTMLElement => el instanceof HTMLElement && el !== zone && zone.contains(el));
  return (pointer && light.find(focusable)) || light[0];
};

/** Vrai si la zone contient un élément que le clavier peut atteindre. */
export const hasFocusable = (zone: HTMLElement) => Array.from(zone.querySelectorAll('*')).some(focusable);

/** Touche Menu, ou Maj+F10. */
export const isMenuKey = (event: KeyboardEvent) => event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');

/** Un point de la fenêtre, comme ancre du menu. */
export const pointAnchor = (x: number, y: number) => ({ getBoundingClientRect: () => new DOMRect(x, y, 0, 0) });

const HOLD = 500;
const SLOP = 10;

/** Pointeurs déjà pris par une zone plus proche, quand deux zones sont imbriquées. */
const claimed = new WeakSet<Event>();

/**
 * Appui long au doigt : un appui tenu une demi-seconde, sans bouger de plus de 10 px, appelle onHold.
 * Le relâchement qui suit est annulé (touchend) : ni clic, ni focus déplacé sur l'élément sous le doigt.
 */
export const longPress = (zone: HTMLElement, onHold: (x: number, y: number, origin: HTMLElement | undefined) => void) => {
  let press: { x: number; y: number; timer: number } | undefined;
  let held = false;
  const cancel = () => {
    if (press) clearTimeout(press.timer);
    press = undefined;
  };
  const down = (event: PointerEvent) => {
    cancel();
    held = false;
    if (event.pointerType !== 'touch' || claimed.has(event) || fromTyping(event)) return;
    claimed.add(event);
    const { clientX: x, clientY: y } = event;
    const origin = originOf(event, zone, true);
    const timer = window.setTimeout(() => {
      press = undefined;
      held = true;
      window.getSelection()?.removeAllRanges();
      onHold(x, y, origin);
    }, HOLD);
    press = { x, y, timer };
  };
  const release = (event: TouchEvent) => {
    if (held) event.preventDefault();
    held = false;
  };
  const move = (event: PointerEvent) => {
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > SLOP) cancel();
  };
  zone.addEventListener('pointerdown', down);
  zone.addEventListener('pointermove', move);
  zone.addEventListener('pointerup', cancel);
  zone.addEventListener('pointercancel', cancel);
  zone.addEventListener('touchend', release);
  return () => {
    cancel();
    zone.removeEventListener('pointerdown', down);
    zone.removeEventListener('pointermove', move);
    zone.removeEventListener('pointerup', cancel);
    zone.removeEventListener('pointercancel', cancel);
    zone.removeEventListener('touchend', release);
  };
};
