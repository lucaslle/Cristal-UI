'use client';

import { useState } from 'react';
import { CrBox, CrButton, toast } from '@cristal-ui/react';

export default function ToastAction() {
  const [addresses, setAddresses] = useState(2);

  const remove = () => {
    setAddresses((count) => count - 1);
    toast({ heading: 'Address deleted', variant: 'success', action: { label: 'Undo', onAction: () => setAddresses((count) => count + 1) } });
  };

  return (
    <CrBox display="flex" gap="sm" align="center">
      <CrButton variant="secondary" disabled={!addresses} onClick={remove}>
        Delete an address
      </CrButton>
      <span>{addresses} saved address(es)</span>
    </CrBox>
  );
}
