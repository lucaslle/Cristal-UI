/** Les liens marqués page courante après le premier : un seul reste marqué. */
export const extraCurrents = (links: Element[]) => links.filter((link) => link.getAttribute('aria-current') === 'page').slice(1);

/** Première lettre ou chiffre du libellé, en capitale : l'icône d'une rubrique qui n'en a pas, barre repliée. */
export const initialOf = (label: string) => label.match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() ?? '';

/** Écrans plus étroits que le seuil : la barre latérale y devient un panneau. */
export const narrowQuery = (breakpoint: number) => `(max-width: ${breakpoint - 0.02}px)`;

/** Règle CSS appliquée sous le seuil, écrite dans le rendu pour être là dès le rendu serveur. */
export const narrowRule = (breakpoint: number, css: string) => `@media ${narrowQuery(breakpoint)}{${css}}`;
