'use client';

import { useState } from 'react';
import { CrBox, CrText, CrTimePicker } from '@cristal-ui/react';

export default function TimePickerBasic() {
  const [time, setTime] = useState('');
  return (
    <CrBox display="flex" direction="column" gap="lg">
      <CrTimePicker label="Heure de retrait" name="retrait" min="09:00" max="19:00" onCrChange={(event) => setTime(event.detail)} />
      <CrText>
        Valeur envoyée : <code>{time || '—'}</code>
      </CrText>
    </CrBox>
  );
}
