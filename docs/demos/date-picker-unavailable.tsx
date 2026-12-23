'use client';

import { CrBox, CrDatePicker } from '@cristal-ui/react';

// L'application fournit ses jours fériés.
const holidays = ['2026-12-25', '2027-01-01'];

export default function DatePickerUnavailable() {
  return (
    <CrBox display="flex" direction="column" gap="lg" style={{ width: '100%', maxWidth: 320 }}>
      <CrDatePicker label="Sans les week-ends" unavailable="saturday sunday" />
      <CrDatePicker label="Ni week-ends ni jours fériés" value="2026-12-18" unavailable={['saturday', 'sunday', ...holidays].join(' ')} />
    </CrBox>
  );
}
