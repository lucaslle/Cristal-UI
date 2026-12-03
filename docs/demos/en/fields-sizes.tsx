'use client';

import type { CSSProperties } from 'react';
import { CrBox, CrButton, CrDatePicker, CrInput, CrSelect, CrSwitch } from '@cristal-ui/react';

// One row aligned at the bottom: fields and button share the same baseline.
const row: CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 8 };

export default function FieldsSizes() {
  return (
    <CrBox display="flex" direction="column" gap="xl">
      {(['s', 'm', 'l'] as const).map((size) => (
        <div key={size} style={row}>
          <CrInput size={size} label={`City (size ${size})`} />
          <CrDatePicker size={size} label="Date" />
          <CrButton size={size}>Search</CrButton>
        </div>
      ))}
      <div style={{ ...row, '--cr-field-height': 'var(--cr-control-s)' } as CSSProperties}>
        <CrSelect label="Every field of the block in size s" placeholder="Choose">
          <option value="fr">France</option>
          <option value="be">Belgium</option>
        </CrSelect>
        <CrSwitch label="Express delivery" />
      </div>
    </CrBox>
  );
}
