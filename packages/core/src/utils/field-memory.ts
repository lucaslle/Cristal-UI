/** Champ qui distingue une valeur posée par la page d'une valeur venue du champ lui-même (saisie, restauration). */
export type FieldMemory = { fromField: boolean };

/**
 * Applique une modification qui ne vient pas de la page : le @Watch qui retient la valeur de départ l'ignore.
 * À utiliser pour toute saisie de la personne et pour la restauration par le navigateur.
 */
export const byField = (field: object, apply: () => void) => {
  // Le drapeau est un membre privé des composants : on y accède sans exposer de propriété publique.
  const memory = field as FieldMemory;
  memory.fromField = true;
  try {
    apply();
  } finally {
    memory.fromField = false;
  }
};

type Restorable = { el: HTMLElement & { componentOnReady?: () => Promise<unknown> } };

/**
 * Applique une valeur rendue par le navigateur (retour par l'historique). Le navigateur peut l'envoyer avant le premier rendu :
 * on attend que le champ soit prêt, pour que sa valeur de départ reste celle de la page.
 */
export const restore = (field: Restorable, apply: () => void) => {
  const ready = field.el.componentOnReady?.() ?? Promise.resolve();
  return ready.then(() => byField(field, apply));
};

/** État confié au navigateur pour la restauration : toujours une chaîne (booléen en 'true'/'false', liste en JSON). */
export const toState = (value: string | number | boolean | string[] | undefined | null): string | null =>
  value === undefined || value === null ? null : Array.isArray(value) ? JSON.stringify(value) : String(value);

/** Relit une liste mémorisée par `toState` ; undefined si l'état est illisible. */
export const listFromState = (state: unknown): string[] | undefined => {
  try {
    const list = JSON.parse(String(state));
    return Array.isArray(list) && list.every((item) => typeof item === 'string') ? list : undefined;
  } catch {
    return undefined;
  }
};
