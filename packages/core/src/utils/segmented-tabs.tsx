import { h } from '@stencil/core';
import { describedBy } from './field';
import type { ListOption } from './listbox';

/** Rôle et état d'un segment : onglet en mode onglets, bouton radio sinon. */
export const segmentRole = (tabs: boolean, index: number, checked: boolean) =>
  tabs
    ? { role: 'tab', id: `tab-${index}`, 'aria-selected': checked ? 'true' : 'false', 'aria-controls': 'panel' }
    : { role: 'radio', 'aria-checked': checked ? 'true' : 'false' };

/** Panneau de l'onglet choisi, nommé par son onglet. */
export const tabPanel = (current: number, direction?: 'next' | 'prev') => [
  // Masque les autres panneaux depuis le shadow DOM : le rendu serveur les cache déjà, sans toucher aux enfants.
  <style>{`::slotted(:not(:nth-of-type(${current + 1}))) { display: none; }`}</style>,
  <div key={current} class="panel" part="panel" role="tabpanel" id="panel" aria-labelledby={`tab-${current}`} tabIndex={0} data-direction={direction}>
    <slot />
  </div>,
];

/** Libellé d'un segment, et son compteur qui défile (`counting`) quand le segment vient d'être choisi. */
export const SegmentContent = ({ option, counting }: { option: ListOption; counting?: number }) => [
  <span class="label" data-label={option.label}>
    {option.label}
  </span>,
  option.count !== undefined && <span class="count">{counting !== undefined ? Math.round(counting) : option.count}</span>,
];

/** États de formulaire du groupe, hors mode onglets : obligatoire, lecture seule, invalide, aide et erreur reliées. */
export const fieldAria = (f: { required: boolean; readonly: boolean; hint?: string; error?: string }) => ({
  'aria-required': f.required ? 'true' : undefined,
  'aria-readonly': f.readonly ? 'true' : undefined,
  'aria-invalid': f.error ? 'true' : undefined,
  'aria-describedby': describedBy({ id: 'group', hint: f.hint, error: f.error }),
});
