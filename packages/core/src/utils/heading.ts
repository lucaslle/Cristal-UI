const level = (value: unknown) => {
  const number = typeof value === 'string' && value.trim() ? Number(value) : value;
  return typeof number === 'number' && Number.isInteger(number) && number >= 1 && number <= 6 ? number : undefined;
};

/** Niveau de titre de 1 à 6 ; toute autre valeur vaut 2. */
export const headingLevel = (value: unknown) => level(value) ?? 2;

/** Taille visible de 1 à 6 ; absente ou inconnue, celle du niveau. */
export const headingSize = (value: unknown, size: unknown) => level(size) ?? headingLevel(value);
