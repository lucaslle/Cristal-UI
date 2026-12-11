import { cleanHtml } from './rich-text-clean';
import { FORMATS } from './rich-text-view';

/** Sélection dans le shadow DOM : getSelection de la racine sous Chromium, celle du document ailleurs. */
export const selectionIn = (root: ShadowRoot) => (root as ShadowRoot & { getSelection?: () => Selection | null }).getSelection?.() ?? document.getSelection();

/** La sélection courante si elle est dans la zone de texte. */
export const rangeIn = (root: ShadowRoot, area?: HTMLElement) => {
  const selection = selectionIn(root);
  const range = selection?.rangeCount ? selection.getRangeAt(0) : undefined;
  return range && area?.contains(range.commonAncestorContainer) ? range.cloneRange() : undefined;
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
  const selection = selectionIn(root);
  if (range && selection) selection.removeAllRanges(), selection.addRange(range);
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
  if (html) insert(cleanHtml(html));
};
