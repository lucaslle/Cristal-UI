'use client';

import { CrDateRange, CrTimePicker } from '@cristal-ui/react';
import { Frame } from './frame';

/** Plage de dates et sélecteur d'heure (spec 006), en fin de page : les cadres d'avant ne bougent pas. */
export function TimeFields() {
  return (['s', 'm', 'l'] as const).flatMap((size) => [
    <Frame key={`cr-date-range--${size}`} name={`cr-date-range--${size}`}>
      <CrDateRange size={size} label="Période de location" start="2026-06-15" end="2026-06-20" presets="today last-7-days this-month" />
    </Frame>,
    <Frame key={`cr-time-picker--${size}`} name={`cr-time-picker--${size}`}>
      <CrTimePicker size={size} label="Heure de retrait" value="14:30" min="09:00" max="19:00" />
    </Frame>,
  ]);
}
