'use client';

import { CrButton, CrCard, CrDivider, CrText } from '@cristal-ui/react';

export default function DividerBasic() {
  return (
    <CrCard>
      <CrText>Subtotal: €59.70</CrText>
      <CrDivider />
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <CrButton variant="secondary">Edit</CrButton>
        <CrDivider orientation="vertical" />
        <CrButton>Pay</CrButton>
      </div>
    </CrCard>
  );
}
