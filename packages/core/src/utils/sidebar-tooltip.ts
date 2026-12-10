import { afterEnd } from './dir';

type Group = HTMLElement & { label: string; open: boolean };

/**
 * Rubrique visée par un survol ou un focus, barre repliée : un lien, ou l'en-tête d'un groupe fermé.
 * Les sous-rubriques d'un groupe ouvert sont dans son panneau, avec leur libellé : pas d'infobulle.
 */
export const tooltipTarget = (event: Event) => {
  const path = event.composedPath() as HTMLElement[];
  const link = path.find((node) => node.localName === 'a');
  if (link) return link.closest('cr-sidebar-group') ? undefined : { anchor: link, text: link.textContent?.trim() ?? '' };
  const group = path.find((node) => node.localName === 'cr-sidebar-group') as Group | undefined;
  const header = path[0]?.closest?.('button');
  return group && header && !group.open ? { anchor: header, text: group.label } : undefined;
};

/** Affiche l'infobulle (un popover, au-dessus de tout) après la rubrique dans le sens de lecture, centrée sur elle. */
export const showTooltip = (tip: HTMLElement, anchor: HTMLElement, text: string) => {
  tip.textContent = text;
  if (!tip.matches(':popover-open')) tip.showPopover();
  const box = anchor.getBoundingClientRect();
  tip.style.insetInlineStart = afterEnd(box, tip, 8);
  tip.style.top = `${box.top + box.height / 2}px`;
};

export const hideTooltip = (tip?: HTMLElement) => {
  if (tip?.matches(':popover-open')) tip.hidePopover();
};
