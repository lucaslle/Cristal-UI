'use client';

import { CrBox, CrDatePicker } from '@cristal-ui/react';

// Your application provides its own public holidays.
const holidays = ['2026-12-25', '2027-01-01'];

export default function DatePickerUnavailable() {
  return (
    <CrBox display="flex" direction="column" gap="lg" lang="en" style={{ width: '100%', maxWidth: 320 }}>
      <CrDatePicker label="No weekends" unavailable="saturday sunday" />
      <CrDatePicker label="No weekends nor public holidays" value="2026-12-18" unavailable={['saturday', 'sunday', ...holidays].join(' ')} />
    </CrBox>
  );
}
