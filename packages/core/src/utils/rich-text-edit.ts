import { cleanPaste } from './rich-text-clean';
import { FORMATS } from './rich-text-view';

type Composed = Selection & { getComposedRanges?: (from: unknown) => StaticRange[] };

/** Sélection dans le shadow DOM : getSelection de la racine sous Chromium, celle du document ailleurs. */
const selectionIn = (root: ShadowRoot) => (root as ShadowRoot & { getSelection?: () => Selection | null }).getSelection?.() ?? document.getSelection();

/** Hors de Chromium, seul getComposedRanges voit dans le shadow DOM ; les premiers Safari 17 y prennent la racine elle-même. */
const boundsIn = (root: ShadowRoot): AbstractRange | undefined => {
  const selection = selectionIn(root) as Composed | null;
  if (!selection?.rangeCount) return undefined;
  if ('getSelection' in root || !selection.getComposedRanges) return selection.getRangeAt(0);
  try {
    return selection.getComposedRanges({ shadowRoots: [root] })[0];
  } catch {
    return selection.getComposedRanges(root)[0];
  }
};

/** La sélection courante si elle est dans la zone de texte. */
export const rangeIn = (root: ShadowRoot, area?: HTMLElement) => {
  const bounds = boundsIn(root);
  if (!bounds || !area?.contains(bounds.startContainer) || !area.contains(bounds.endContainer)) return undefined;
  const range = document.createRange();
  range.setStart(bounds.startContainer, bounds.startOffset);
  range.setEnd(bounds.endContainer, bounds.endOffset);
  return range;
};

/** Le lien où se trouve le début de la sélection. */
export const linkAt = (range?: Range) => {
  const node = range?.startContainer;
  return (node instanceof Element ? node : node?.parentElement)?.closest('a') ?? undefined;
};

/** État des boutons de la barre à cet endroit du texte. */
export const formatStates = (range: Range) => ({
  ...Object.fromEntries(FORMATS.map(([command]) => [command, document.queryCommandState(command)])),
  link: !!linkAt(range),
});

/**
 * Rend le focus à la zone, avec la sélection gardée. Si la zone a déjà le focus, sa sélection est la bonne :
 * celle gardée peut retarder d'un caractère, selectionchange arrivant après la frappe.
 */
export const resume = (root: ShadowRoot, area: HTMLElement, range?: Range) => {
  if (root.activeElement === area) return;
  area.focus();
  if (range) selectionIn(root)?.setBaseAndExtent(range.startContainer, range.startOffset, range.endContainer, range.endOffset);
};

/** Le seul passage vers execCommand : le navigateur garde ainsi l'annulation et le rétablissement. */
export const exec = (command: string, value?: string) => {
  document.execCommand('defaultParagraphSeparator', false, 'p');
  document.execCommand('styleWithCSS', false, 'false');
  document.execCommand(command, false, value);
};

/**
 * Collage et dépôt : le HTML est nettoyé puis inséré par insertHTML, qui reste annulable ; le texte brut garde le
 * comportement du navigateur ; un fichier seul (image) est refusé.
 */
export const onTransfer = (event: ClipboardEvent | DragEvent, insert: (html: string) => void) => {
  const data = 'clipboardData' in event ? event.clipboardData : event.dataTransfer;
  const html = data?.getData('text/html');
  if (!html && data?.types.includes('text/plain')) return;
  event.preventDefault();
  if (html) insert(cleanPaste(html));
};
