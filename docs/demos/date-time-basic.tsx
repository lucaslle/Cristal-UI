'use client';

import { useState } from 'react';
import { CrBox, CrDateTime, CrText } from '@cristal-ui/react';

export default function DateTimeBasic() {
  const [slot, setSlot] = useState('');

  return (
    <CrBox display="flex" direction="column" gap="lg" style={{ width: '100%', maxWidth: 420 }}>
      <CrDateTime label="Rendez-vous" name="rendez-vous" min="2027-01-12T14:00" minTime="09:00" maxTime="19:00" unavailable="sunday" onCrChange={(event) => setSlot(event.detail)} />
      <CrText>
        Valeur envoyée : <code>{slot || '(aucune)'}</code>
      </CrText>
    </CrBox>
  );
}
