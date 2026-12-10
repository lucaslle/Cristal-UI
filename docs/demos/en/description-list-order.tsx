'use client';

import { CrBadge, CrDescriptionItem, CrDescriptionList, CrLink } from '@cristal-ui/react';

export default function DescriptionListOrder() {
  return (
    <div style={{ width: '100%' }}>
      <CrDescriptionList>
        <CrDescriptionItem label="Customer">Mia Laurent</CrDescriptionItem>
        <CrDescriptionItem label="Date">December 3, 2026</CrDescriptionItem>
        <CrDescriptionItem label="Status">
          <CrBadge variant="success">Shipped</CrBadge>
        </CrDescriptionItem>
        <CrDescriptionItem label="Tracking">
          <CrLink href="#tracking">Parcel 8841</CrLink>
        </CrDescriptionItem>
        <CrDescriptionItem label="Total">$128.40</CrDescriptionItem>
        <CrDescriptionItem label="Internal note" />
      </CrDescriptionList>
    </div>
  );
}
