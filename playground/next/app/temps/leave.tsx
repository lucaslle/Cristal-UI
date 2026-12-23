'use client';

import { CrDatePicker, CrDateRange, CrDateTime } from '@cristal-ui/react';

/** Deux mois côte à côte (spec 019) sur les trois champs de date ; tests date-months. */
export function Leave() {
  return (
    <section data-testid="leave" style={{ display: 'grid', gap: 16 }}>
      <CrDateRange data-testid="months-range" label="Congés" months={2} />
      <CrDateRange data-testid="months-presets" label="Congés et raccourcis" months={2} presets="today last-7-days last-30-days this-month last-month" />
      <CrDatePicker data-testid="months-picker" label="Départ" months={2} />
      <CrDateTime data-testid="months-time" label="Retour" months={2} />
    </section>
  );
}
