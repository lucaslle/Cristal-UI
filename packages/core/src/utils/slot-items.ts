/**
 * Les enfants directs de host qui portent la balise tag, chacun rangé dans le slot `item-i` (comme cr-breadcrumb) :
 * le parent les place dans sa propre structure (`<dl>`, `<ol>`). Lus par `children`, sans `:scope`, inconnu du rendu serveur.
 */
export const slotItems = (host: Element, tag: string) => {
  const items = Array.from(host.children).filter((child) => child.localName === tag);
  items.forEach((item, index) => item.setAttribute('slot', `item-${index}`));
  return items;
};
