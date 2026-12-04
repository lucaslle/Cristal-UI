/** Animations pilotées par le code : elles suivent les tokens de durée et de courbe, comme les transitions CSS. */

/** `0.2s` ou `200ms` en millisecondes ; undefined pour une autre valeur. */
export const toMs = (value: string) => {
  const match = /^(\d*\.?\d+)(ms|s)$/.exec(value.trim());
  return match ? Number(match[1]) * (match[2] === 's' ? 1000 : 1) : undefined;
};

/** Le token de durée (`fast`, `medium`, `slow`) lu sur l'élément, en millisecondes ; la valeur donnée s'il manque. */
export const durationOf = (el: Element, name: 'fast' | 'medium' | 'slow', fallback: number) =>
  toMs(getComputedStyle(el).getPropertyValue(`--cr-duration-${name}`)) ?? fallback;

/** Le token de courbe (`standard`, `in`, `out`, `bounce`) lu sur l'élément ; la valeur donnée s'il manque. */
export const easeOf = (el: Element, name: 'standard' | 'in' | 'out' | 'bounce', fallback: string) =>
  getComputedStyle(el).getPropertyValue(`--cr-ease-${name}`).trim() || fallback;
