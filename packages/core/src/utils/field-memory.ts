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

type Restorable = { name?: string; el: HTMLElement & { componentOnReady?: () => Promise<unknown> } };

/**
 * Marque du champ en tête de son état. Firefox retrouve un état par le rang du champ parmi les éléments déjà définis :
 * au chargement, il peut donner à un champ l'état d'un autre. Mieux vaut un champ vide qu'une valeur fausse.
 */
const mark = (field: Restorable) => `${field.el.localName} ${field.name ?? ''}=`;

/**
 * Applique une valeur rendue par le navigateur (retour par l'historique). Le navigateur peut l'envoyer avant le premier rendu :
 * on attend que le champ soit prêt, pour que sa valeur de départ reste celle de la page. L'état d'un autre champ est ignoré.
 */
export const restore = (field: Restorable, state: string, apply: (state: string) => void) => {
  const ready = field.el.componentOnReady?.() ?? Promise.resolve();
  return ready.then(() => {
    const own = mark(field);
    if (state.startsWith(own)) byField(field, () => apply(state.slice(own.length)));
  });
};

/** État confié au navigateur pour la restauration : la marque du champ, puis la valeur (booléen en 'true'/'false', liste en JSON). */
export const toState = (field: Restorable, value: string | number | boolean | string[] | undefined | null): string | null =>
  value === undefined || value === null ? null : mark(field) + (Array.isArray(value) ? JSON.stringify(value) : String(value));

/** Relit une liste mémorisée par `toState` ; undefined si l'état est illisible. */
export const listFromState = (state: unknown): string[] | undefined => {
  try {
    const list = JSON.parse(String(state));
    return Array.isArray(list) && list.every((item) => typeof item === 'string') ? list : undefined;
  } catch {
    return undefined;
  }
};
