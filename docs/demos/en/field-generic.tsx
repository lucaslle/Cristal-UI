'use client';

import { CrBox, CrField } from '@cristal-ui/react';

export default function FieldGeneric() {
  return (
    <CrBox display="flex" direction="column" gap="lg">
      <CrField label="Main color" hint="Used on the product page." required>
        <input type="color" name="color" defaultValue="#2f5bea" />
      </CrField>
      {/* An editor from another library, simulated here by an editable area. */}
      <CrField label="Description" hint="Shown under the product." error="Add at least one sentence.">
        <div role="textbox" contentEditable tabIndex={0} aria-multiline="true" style={{ minHeight: 64, padding: 8, border: '1px solid var(--cr-color-border)', borderRadius: 'var(--cr-radius-m)' }} />
      </CrField>
    </CrBox>
  );
}
