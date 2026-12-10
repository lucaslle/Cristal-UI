'use client';

import { CrBadge, CrDescriptionItem, CrDescriptionList, CrLink } from '@cristal-ui/react';

export default function DescriptionListOrder() {
  return (
    <div style={{ width: '100%' }}>
      <CrDescriptionList>
        <CrDescriptionItem label="Client">Mia Laurent</CrDescriptionItem>
        <CrDescriptionItem label="Date">3 décembre 2026</CrDescriptionItem>
        <CrDescriptionItem label="Statut">
          <CrBadge variant="success">Expédiée</CrBadge>
        </CrDescriptionItem>
        <CrDescriptionItem label="Suivi">
          <CrLink href="#suivi">Colis 8841</CrLink>
        </CrDescriptionItem>
        <CrDescriptionItem label="Total">128,40 €</CrDescriptionItem>
        <CrDescriptionItem label="Note interne" />
      </CrDescriptionList>
    </div>
  );
}
