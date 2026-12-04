/**
 * Règles écrites dans le rendu de cr-sidebar, sous une @media du seuil : présentes dès le premier rendu.
 * Plus spécifiques que la feuille du composant, qui passe après un élément style dans la cascade.
 */

/** Sous le seuil : la barre n'occupe aucune place, et son dialog n'est visible qu'en modal. */
export const NARROW = ':host(cr-sidebar){position:static;width:0;border:0;overflow:visible}dialog:not(:modal){display:none}';

/** À partir du seuil, repliée : une colonne d'icônes ; le libellé reste dans le lien (son nom) mais déborde, masqué. */
export const COLLAPSED = [
  ':host(cr-sidebar[collapsed]){width:var(--cr-sidebar-collapsed-width,56px)}',
  // L'écart après l'icône pousse le texte hors du lien de 40 px : rien ne dépasse.
  ':host([collapsed]) nav ::slotted(a){white-space:nowrap;overflow:hidden;padding-inline:10px;gap:var(--cr-spacing-lg)}',
  ':host([collapsed]) nav ::slotted(a[data-initial])::before{content:attr(data-initial);flex:none;width:20px;text-align:center;font-weight:var(--cr-font-weight-bold)}',
].join('');
