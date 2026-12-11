export type PanelOrientation = 'horizontal' | 'vertical';

export interface PanelLimits {
  min: number;
  max: number;
}

const total = (sizes: number[]) => sizes.reduce((a, b) => a + b, 0);
const clamp = (value: number, { min, max }: PanelLimits) => Math.min(Math.max(value, min), max);

/** Répartit l'écart avec 100 entre les panneaux qui peuvent encore grandir (ou rétrécir), sans sortir de leurs limites. */
const fit = (sizes: number[], limits: PanelLimits[]) => {
  const next = [...sizes];
  for (let pass = 0; pass < next.length; pass++) {
    const gap = 100 - total(next);
    if (Math.abs(gap) < 0.001) break;
    const open = next.map((_, i) => i).filter((i) => (gap > 0 ? next[i] < limits[i].max : next[i] > limits[i].min));
    if (!open.length) break;
    for (const i of open) next[i] = clamp(next[i] + gap / open.length, limits[i]);
  }
  return next;
};

/**
 * Tailles de départ, en % : celles données, ramenées dans leurs limites ; le reste partagé à parts égales entre
 * les panneaux sans taille ; puis un total de 100. Des minimums qui dépassent 100 à eux tous sont réduits en proportion.
 */
export const initialSizes = (wanted: (number | undefined)[], limits: PanelLimits[]) => {
  const minimums = total(limits.map((l) => l.min));
  const scaled = limits.map((l) => {
    const min = minimums > 100 ? (l.min * 100) / minimums : l.min;
    return { min, max: Math.max(l.max, min) };
  });
  const given = total(wanted.map((size, i) => (size === undefined ? 0 : clamp(size, scaled[i]))));
  const free = wanted.filter((size) => size === undefined).length;
  const sizes = wanted.map((size, i) => clamp(size ?? Math.max(0, 100 - given) / free, scaled[i]));
  return fit(sizes, scaled);
};

/** Déplace de delta % la frontière entre les panneaux boundary et boundary + 1 ; elle s'arrête à la première limite atteinte. */
export const resizeAt = (sizes: number[], limits: PanelLimits[], boundary: number, delta: number) => {
  const [a, b] = [boundary, boundary + 1];
  const grow = Math.min(limits[a].max - sizes[a], sizes[b] - limits[b].min);
  const shrink = Math.min(sizes[a] - limits[a].min, limits[b].max - sizes[b]);
  const moved = Math.min(Math.max(delta, -Math.max(0, shrink)), Math.max(0, grow));
  const next = [...sizes];
  next[a] += moved;
  next[b] -= moved;
  return next;
};

/**
 * Replie le panneau index à 0 et donne sa place à neighbour ; replié, le rend à la taille previous,
 * prise sur neighbour sans le faire passer sous son minimum.
 */
export const toggleAt = (sizes: number[], limits: PanelLimits[], index: number, neighbour: number, previous: number) => {
  const next = [...sizes];
  const amount = sizes[index] > 0 ? -sizes[index] : Math.min(previous, sizes[neighbour] - limits[neighbour].min);
  next[index] += amount;
  next[neighbour] -= amount;
  return next;
};

const STEPS: Record<PanelOrientation, Record<string, number>> = {
  horizontal: { ArrowRight: 1, ArrowLeft: -1 },
  vertical: { ArrowDown: 1, ArrowUp: -1 },
};

/** Déplacement de la frontière, en %, pour une touche : 1 par flèche de l'axe, 10 avec Maj, jusqu'au bout avec Début et Fin. */
export const panelKey = (key: string, shift: boolean, orientation: PanelOrientation) => {
  if (key === 'Home') return -Infinity;
  if (key === 'End') return Infinity;
  const step = STEPS[orientation][key];
  return step && step * (shift ? 10 : 1);
};
