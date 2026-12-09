/**
 * Enfants directs de host placés dans le slot nommé. Remplace `:scope > [slot="…"]`, que le DOM simulé
 * du rendu serveur de Stencil ne connaît pas.
 */
export const inSlot = (host: Element, slot: string) => Array.from(host.children).filter((child) => child.getAttribute('slot') === slot);
