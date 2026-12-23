'use client';

import { CrDateRange, CrDateTime } from '@cristal-ui/react';
import { Frame } from './frame';

/** Date et heure, jours indisponibles et deux mois (spec 019), en fin de page : les cadres d'avant ne bougent pas. */
export function DateTimes() {
  return [
    ...(['s', 'm', 'l'] as const).map((size) => (
      <Frame key={size} name={`cr-date-time--${size}`}>
        <CrDateTime size={size} label="Rendez-vous" value="2026-06-15T14:30" minTime="09:00" maxTime="19:00" unavailable="saturday sunday 2026-06-24" />
      </Frame>
    )),
    <Frame key="mois" name="cr-date-range--deux-mois">
      <CrDateRange label="Congés" start="2026-06-24" end="2026-07-08" months={2} unavailable="saturday sunday" />
    </Frame>,
  ];
}
