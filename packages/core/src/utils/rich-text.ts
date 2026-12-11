const ALLOWED = ['http', 'https', 'mailto', 'tel'];

/**
 * Adresse de lien acceptée par l'éditeur, ou undefined : http, https, mailto, tel et les adresses relatives.
 * Le protocole se lit sans les espaces ni les caractères de contrôle, que le navigateur ignore aussi (« java\tscript: »).
 */
export const safeHref = (href: string) => {
  const address = href.trim();
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(address.replace(/[\u0000- ]/g, ''))?.[1].toLowerCase();
  return address && (!scheme || ALLOWED.includes(scheme)) ? address : undefined;
};

/** Vrai sans aucun texte : paragraphes vides, espaces, espaces insécables et retours à la ligne seuls. */
export const isEmptyHtml = (html: string) => !html.replace(/<[^>]*>|&nbsp;|\s/g, '');

/** Le texte d'un nœud, prêt à être écrit dans du HTML. */
export const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
