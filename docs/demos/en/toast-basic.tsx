'use client';

import { CrBox, CrButton, toast } from '@cristal-ui/react';

export default function ToastBasic() {
  return (
    <CrBox display="flex" gap="sm">
      <CrButton variant="secondary" onClick={() => toast({ message: 'A new version is available.' })}>
        Information
      </CrButton>
      <CrButton onClick={() => toast({ heading: 'Item added to the cart', variant: 'success' })}>Add</CrButton>
      <CrButton variant="outline" onClick={() => toast({ heading: 'Low stock', message: 'Only 2 items left.', variant: 'warning' })}>
        Check the stock
      </CrButton>
      <CrButton variant="outline" onClick={() => toast({ heading: 'Payment declined', message: 'Try another card.', variant: 'danger' })}>
        Pay
      </CrButton>
    </CrBox>
  );
}
