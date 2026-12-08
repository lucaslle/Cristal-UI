'use client';

import { CrButton, CrCard, CrDivider, CrText } from '@cristal-ui/react';

export default function DividerBasic() {
  return (
    <CrCard>
      <CrText>Sous-total : 59,70 €</CrText>
      <CrDivider />
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <CrButton variant="secondary">Modifier</CrButton>
        <CrDivider orientation="vertical" />
        <CrButton>Payer</CrButton>
      </div>
    </CrCard>
  );
}
