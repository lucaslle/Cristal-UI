import { escapeHtml, isEmptyHtml, safeHref } from './rich-text';

/** Balises gardées, sous leur nom de sortie : b et i deviennent strong et em ; les blocs deviennent des paragraphes. */
const KEEP: Record<string, string> = {
  P: 'p', DIV: 'p', H1: 'p', H2: 'p', H3: 'p', H4: 'p', H5: 'p', H6: 'p', BLOCKQUOTE: 'p', PRE: 'p', TR: 'p',
  BR: 'br', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', UL: 'ul', OL: 'ol', LI: 'li', A: 'a',
};
/** Retirées avec leur contenu, qui n'est pas du texte à lire. */
const DROP = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'IFRAME', 'OBJECT', 'EMBED', 'NOSCRIPT', 'TITLE', 'HEAD', 'META', 'LINK', 'SVG', 'MATH', 'SELECT', 'TEXTAREA']);
const BLOCK = /<\/(p|ul|ol)>/;
const INLINE = ['strong', 'em', 'a'];

/** Gras et italique posés par un style (Google Docs : <span style="font-weight:700">). */
const styled = (el: Element, inner: string) => {
  const style = el.getAttribute('style') ?? '';
  const bold = /font-weight:\s*(bold|[6-9]00)/.test(style) ? `<strong>${inner}</strong>` : inner;
  return /font-style:\s*italic/.test(style) ? `<em>${bold}</em>` : bold;
};

const walk = (node: Node): string => {
  if (node.nodeType === 3) return escapeHtml(node.textContent ?? '');
  if (node.nodeType !== 1) return '';
  const el = node as Element;
  const tag = el.tagName.toUpperCase();
  if (DROP.has(tag)) return '';
  const inner = Array.from(el.childNodes, walk).join('');
  const name = KEEP[tag];
  if (name === 'br') return '<br>';
  // Un format ou un paragraphe qui contient des blocs s'efface : pas de <strong><p>, pas de <p><ul>.
  if (BLOCK.test(inner) && (name === 'p' || INLINE.includes(name))) return inner;
  if (name === 'a') {
    const href = safeHref(el.getAttribute('href') ?? '');
    return href ? `<a href="${escapeHtml(href)}">${inner}</a>` : inner;
  }
  // Les cellules d'un tableau gardent un espace entre elles.
  if (tag === 'TD' || tag === 'TH') return `${inner} `;
  if (tag === 'SPAN') return styled(el, inner);
  // Paragraphe vide laissé par le navigateur autour d'une liste ; une ligne vide voulue garde son <br>.
  if (name === 'p' && !inner.trim()) return '';
  // Google Docs enveloppe tout le collage dans un <b style="font-weight:normal">.
  if (tag === 'B' && /font-weight:\s*(normal|[1-5]00)/.test(el.getAttribute('style') ?? '')) return inner;
  return name ? `<${name}>${inner}</${name}>` : inner;
};

/**
 * HTML réduit aux formats de l'éditeur : p, br, strong, em, ul, ol, li et a avec un href sûr, sans aucun autre attribut.
 * Le HTML est lu dans un <template>, qui ne charge ni n'exécute rien. Toute autre balise est retirée, son texte gardé.
 */
export const cleanHtml = (html: string) => {
  const template = document.createElement('template');
  template.innerHTML = html;
  const out = Array.from(template.content.childNodes, walk).join('').trim();
  return isEmptyHtml(out) ? '' : out;
};
