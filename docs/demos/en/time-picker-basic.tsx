'use client';

import { useState } from 'react';
import { CrBox, CrTimePicker } from '@cristal-ui/react';

export default function TimePickerBasic() {
  const [time, setTime] = useState('');
  return (
    <CrBox display="flex" direction="column" gap="lg" lang="en">
      <CrTimePicker label="Pickup time" name="pickup" min="09:00" max="19:00" onCrChange={(event) => setTime(event.detail)} />
      <p>
        Value sent: <code>{time || '—'}</code>
      </p>
    </CrBox>
  );
}
