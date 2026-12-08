'use client';

import { CrCheckbox, CrCollapsible, CrText } from '@cristal-ui/react';

export default function CollapsibleBasic() {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <CrCollapsible label="Advanced options">
        <CrCheckbox label="Include cancelled orders" />
      </CrCollapsible>
      <CrCollapsible label="Order details" headingLevel={2}>
        <span slot="meta">€59.70</span>
        <CrText>Three items, delivered within 48 hours.</CrText>
      </CrCollapsible>
    </div>
  );
}
