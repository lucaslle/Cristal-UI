/** Sens de lecture calculé de l'élément : celui de son plus proche ancêtre qui porte dir, à travers les shadow DOM (spec 010). */
export const isRtl = (el: Element) => getComputedStyle(el).direction === 'rtl';

/**
 * Touche lue dans le sens de lecture : en droite à gauche, flèches gauche et droite échangées.
 * Pour les composants où elles passent au précédent ou au suivant ; jamais pour un déplacement à l'écran.
 */
/**
 * Décalage à donner par translateX à un élément ancré au début de ligne (inset-inline-start: 0) pour l'amener sur target,
 * dont offsetLeft se mesure depuis la gauche : négatif de droite à gauche.
 */
export const inlineShift = (target: HTMLElement, container: HTMLElement) =>
  isRtl(container) ? target.offsetLeft + target.offsetWidth - container.clientWidth : target.offsetLeft;

/** Écart entre la fin de box et le début d'un popover placé juste après elle, dans le sens de lecture de el. */
export const afterEnd = (box: DOMRect, el: Element, gap: number) => `${(isRtl(el) ? innerWidth - box.left : box.right) + gap}px`;

export const logicalKey = (key: string, el: Element) =>
  (key === 'ArrowLeft' || key === 'ArrowRight') && isRtl(el) ? (key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : key;

/**
 * Curseur natif de droite à gauche : la flèche gauche augmente la valeur. WebKit ne le fait pas, on le fait partout,
 * avec le pas, les bornes et les événements du navigateur.
 */
export const rangeKeys = (event: KeyboardEvent) => {
  const input = event.currentTarget as HTMLInputElement;
  const arrow = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
  if (!arrow || event.altKey || event.ctrlKey || event.metaKey || !isRtl(input)) return;
  event.preventDefault();
  const before = input.value;
  if (event.key === 'ArrowLeft') input.stepUp();
  else input.stepDown();
  if (input.value === before) return;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
};
