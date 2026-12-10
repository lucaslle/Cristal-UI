import { inlineShift } from './dir';
import { ListOption, readOptions } from './listbox';

const COUNT_MS = 500;

type Panel = HTMLElement & { label?: string; value?: string };

export const tabPanels = (host: HTMLElement) => Array.from(host.children).filter((child): child is Panel => child.tagName === 'CR-TAB-PANEL');

/** Segments de cr-segmented : un par cr-tab-panel enfant (mode onglets), sinon un par option. */
export const readSegments = (host: HTMLElement): ListOption[] => {
  const panels = tabPanels(host);
  if (!panels.length) return readOptions(host);
  return panels.map((panel, index) => ({
    value: panel.value ?? panel.getAttribute('value') ?? String(index),
    label: panel.label ?? panel.getAttribute('label') ?? '',
    disabled: false,
  }));
};

/** Fait compter un nombre de from (0 par défaut) à count (ralenti à la fin) ; renvoie de quoi l'arrêter. */
export const countUp = (count: number, onFrame: (value?: number) => void, from = 0) => {
  const start = performance.now();
  let frame = 0;
  const tick = (now: number) => {
    const progress = Math.min(1, (now - start) / COUNT_MS);
    onFrame(progress < 1 ? from + (count - from) * (1 - (1 - progress) ** 3) : undefined);
    if (progress < 1) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
};

/** Pose la pastille (ou le trait) sous le segment choisi, et découpe le calque du variant clip à sa largeur. */
export const placeThumb = (group?: HTMLElement, thumb?: HTMLElement, overlay?: HTMLElement) => {
  const button = group?.querySelector<HTMLElement>('button.checked');
  if (!button || !group) return;
  const left = button.offsetLeft;
  const right = group.clientWidth - left - button.offsetWidth;
  if (thumb) Object.assign(thumb.style, { transform: `translateX(${inlineShift(button, group)}px)`, width: `${button.offsetWidth}px` });
  if (overlay) overlay.style.clipPath = `inset(0 ${right}px 0 ${left}px round var(--cr-radius-pill))`;
};

/** Replace la pastille quand le groupe change de taille ; une image plus tard, marque le contrôle prêt (la première position est posée sans glissement). */
export const observeThumb = (host: HTMLElement, group: HTMLElement, place: () => void) => {
  const resize = new ResizeObserver(place);
  resize.observe(group);
  requestAnimationFrame(() => host.setAttribute('data-ready', ''));
  return resize;
};

/** Le compteur du segment choisi (data-count) monte depuis 0 ; rien sans compteur ou avec moins d'animations. Renvoie l'arrêt. */
export const countFor = (options: { value: string; count?: string }[], value: string, onFrame: (value?: number) => void) => {
  onFrame(undefined);
  const count = Number(options.find((option) => option.value === value)?.count);
  if (!Number.isFinite(count) || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
  return countUp(count, onFrame);
};
