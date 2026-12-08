'use client';

import { CrAvatar, CrBox, CrHoverCard, CrLink, CrText } from '@cristal-ui/react';

export default function HoverCardBasic() {
  return (
    <div>
      Last edited by{' '}
      <CrHoverCard>
        <CrLink href="#mia">Mia Laurent</CrLink>
        <CrBox slot="card" display="flex" gap="lg" align="start">
          <CrAvatar name="Mia Laurent" status="online" />
          <div>
            <strong>Mia Laurent</strong>
            <CrText muted>Product designer · Lyon</CrText>
            <CrText>Owns the design system, 48 contributions this month.</CrText>
          </div>
        </CrBox>
      </CrHoverCard>
      , 3 hours ago.
    </div>
  );
}
