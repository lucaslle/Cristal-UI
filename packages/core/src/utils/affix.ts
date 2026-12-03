const watched = new WeakSet<HTMLElement>();

/**
 * Réserve la place du contenu des slots start et end dans la boîte du champ : --cr-field-start et --cr-field-end
 * valent la largeur du contenu (plus un petit écart), pour que la valeur ne passe jamais dessous. À poser en ref, une fois par boîte.
 */
export const watchAffixes = (box?: HTMLElement | null) => {
  if (!box || watched.has(box) || typeof ResizeObserver === 'undefined') return;
  watched.add(box);
  const measure = () => {
    for (const side of ['start', 'end']) {
      const width = box.querySelector(`[data-affix="${side}"]`)?.getBoundingClientRect().width ?? 0;
      box.style.setProperty(`--cr-field-${side}`, width ? `${Math.ceil(width) + 4}px` : '0px');
    }
  };
  const observer = new ResizeObserver(measure);
  box.querySelectorAll('[data-affix]').forEach((affix) => observer.observe(affix));
  measure();
};
