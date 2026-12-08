'use client';

import { useState } from 'react';
import { CrBox, CrButton, CrNumber, CrText } from '@cristal-ui/react';

export default function NumberFormat() {
  const [price, setPrice] = useState(1249.9);

  return (
    <CrBox display="flex" direction="column" align="start">
      <CrText size="l">
        Total: $<CrNumber value={price} decimals={2} />
      </CrText>
      <CrText lang="fr" size="l">
        Total : <CrNumber value={price} decimals={2} /> €
      </CrText>
      <CrText size="l">
        Gap: $<CrNumber value={price - 1300} decimals={1} animation="count" />
      </CrText>
      <CrButton size="s" variant="secondary" onClick={() => setPrice(price === 1249.9 ? 1302.45 : 1249.9)}>
        Change the price
      </CrButton>
    </CrBox>
  );
}
