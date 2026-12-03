import type { Messages } from './i18n';

/** Une erreur du récapitulatif : le libellé du champ, son message, et l'élément qui reçoit le focus. */
export interface SummaryEntry {
  label: string;
  message: string;
  target: HTMLElement;
  /** L'élément invalide ou le groupe, pour trier et dédoublonner. */
  source: Element;
}

type Labelled = Element & { label?: string; labels?: NodeListOf<HTMLLabelElement> | null; validationMessage?: string; error?: string };

const text = (value?: string | null) => value?.replace(/\s+/g, ' ').trim() ?? '';

/** Le libellé d'un élément invalide : champ Cristal, contrôle d'un cr-field, champ natif ou groupe. */
export const labelOf = (element: Labelled) => {
  const field = element.parentElement?.closest('cr-field') as Labelled | null;
  return text(field?.label ?? element.label ?? element.labels?.[0]?.textContent ?? element.getAttribute('aria-label'));
};

export const entryOf = (element: Labelled, focusTarget: HTMLElement = element as HTMLElement): SummaryEntry => {
  const field = element.parentElement?.closest('cr-field') as Labelled | null;
  return { label: labelOf(element), message: text(field?.validationMessage || element.validationMessage || element.error), target: focusTarget, source: element };
};

/** Dans l'ordre du document, une entrée par élément. */
export const ordered = (entries: SummaryEntry[], compare: (a: Element, b: Element) => number) =>
  entries.filter((entry, index) => entries.findIndex((other) => other.source === entry.source) === index).sort((a, b) => compare(a.source, b.source));

export const byDocument = (a: Element, b: Element) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);

export const titleOf = (count: number, m: Messages) => m.errorSummary(count);
