'use client';

import { CrAvatar, CrBox, CrHoverCard, CrLink, CrText } from '@cristal-ui/react';

export default function HoverCardBasic() {
  return (
    <div>
      Dernière modification par{' '}
      <CrHoverCard>
        <CrLink href="#mia">Mia Laurent</CrLink>
        <CrBox slot="card" display="flex" gap="lg" align="start">
          <CrAvatar name="Mia Laurent" status="online" />
          <div>
            <strong>Mia Laurent</strong>
            <CrText muted>Designer produit · Lyon</CrText>
            <CrText>Responsable du design system, 48 contributions ce mois-ci.</CrText>
          </div>
        </CrBox>
      </CrHoverCard>
      , il y a 3 heures.
    </div>
  );
}
