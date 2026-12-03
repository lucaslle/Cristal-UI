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
