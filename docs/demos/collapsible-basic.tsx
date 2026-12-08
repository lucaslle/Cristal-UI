'use client';

import { CrCheckbox, CrCollapsible, CrText } from '@cristal-ui/react';

export default function CollapsibleBasic() {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <CrCollapsible label="Options avancées">
        <CrCheckbox label="Inclure les commandes annulées" />
      </CrCollapsible>
      <CrCollapsible label="Détail de la commande" headingLevel={2}>
        <span slot="meta">59,70 €</span>
        <CrText>Trois articles, livrés sous 48 heures.</CrText>
      </CrCollapsible>
    </div>
  );
}
