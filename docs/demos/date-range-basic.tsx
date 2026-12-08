'use client';

import { useState } from 'react';
import { CrBox, CrDateRange, CrText } from '@cristal-ui/react';

export default function DateRangeBasic() {
  const [period, setPeriod] = useState({ start: '', end: '' });
  return (
    <CrBox display="flex" direction="column" gap="lg">
      <CrDateRange label="Période de commande" name="periode" presets="today last-7-days last-30-days this-month last-month" onCrChange={(event) => setPeriod(event.detail)}>
        <option value="2026-01-07/2026-02-03">Soldes d'hiver</option>
      </CrDateRange>
      <CrText>
        Du <code>{period.start || '—'}</code> au <code>{period.end || '—'}</code>
      </CrText>
    </CrBox>
  );
}
