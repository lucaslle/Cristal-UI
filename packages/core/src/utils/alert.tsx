import { h } from '@stencil/core';
import { iconError, iconInfo, iconSuccess, iconWarning } from '../icons/paths';
import { durationOf, easeOf } from './motion';

const icons = { info: iconInfo, success: iconSuccess, warning: iconWarning, danger: iconError };

/** Cercle avec i, ✓ ou !, triangle avec ! pour warning : le type ne repose pas que sur la couleur. pathLength sert au tracé. */
export const AlertIcon = ({ variant }: { variant: keyof typeof icons }) => (
  <svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    {icons[variant].map((d) => (
      <path d={d} pathLength="1" />
    ))}
  </svg>
);

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Sortie : dans la page, le bandeau se replie ; dans un cr-toaster, la notification part du côté indiqué (fondu seul si moins d'animations). */
export const leave = (host: HTMLElement, box: HTMLElement, toast: boolean, direction: number) =>
  toast
    ? box.animate([reducedMotion() ? { opacity: 0 } : { opacity: 0, transform: `translateX(${direction * 110}%)` }], { duration: durationOf(box, 'medium', 200), easing: easeOf(box, 'in', 'ease-in'), fill: 'forwards' })
    : host.animate({ gridTemplateRows: ['1fr', '0fr'] }, { duration: reducedMotion() ? 0 : 250, easing: 'ease-in', fill: 'forwards' });

/** La notification suit le pointeur à l'horizontale ; lâchée au-delà d'un tiers de sa largeur, elle part de ce côté, sinon elle revient. */
export const swipe = (dismiss: (direction: number) => void) => (down: PointerEvent) => {
  const box = down.currentTarget as HTMLElement;
  if (down.button !== 0 || (down.target as Element).closest('button')) return;
  box.setPointerCapture(down.pointerId);
  let dx = 0;
  const move = (event: PointerEvent) => {
    dx = event.clientX - down.clientX;
    box.style.transform = `translateX(${dx}px)`;
    box.style.opacity = `${1 - Math.min(0.8, Math.abs(dx) / box.offsetWidth)}`;
  };
  const up = () => {
    box.removeEventListener('pointermove', move);
    box.removeEventListener('pointerup', up);
    box.removeEventListener('pointercancel', up);
    if (Math.abs(dx) > box.offsetWidth / 3) return dismiss(Math.sign(dx));
    const from = { transform: box.style.transform, opacity: box.style.opacity };
    box.style.removeProperty('transform');
    box.style.removeProperty('opacity');
    box.animate([from, {}], { duration: durationOf(box, 'medium', 200), easing: easeOf(box, 'out', 'ease-out') });
  };
  box.addEventListener('pointermove', move);
  box.addEventListener('pointerup', up);
  box.addEventListener('pointercancel', up);
};
