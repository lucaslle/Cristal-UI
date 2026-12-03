'use client';

import { CrBox, CrDatePicker, CrInput, CrRadioGroup } from '@cristal-ui/react';

export default function FieldsStates() {
  return (
    <CrBox display="flex" direction="column" gap="lg">
      <CrInput label="Email address" type="email" hint="We only use it to track the order." required />
      <CrDatePicker label="Delivery date" value="2026-12-24" error="No slot left that day: choose another date." />
      <CrRadioGroup label="Delivery method" value="relais" hint="Can be changed until shipping." readonly>
        <option value="domicile">To your door</option>
        <option value="relais">At a pickup point</option>
      </CrRadioGroup>
      <CrInput label="Amount" type="number" value="120">
        <span slot="end" aria-hidden="true">€</span>
      </CrInput>
    </CrBox>
  );
}
