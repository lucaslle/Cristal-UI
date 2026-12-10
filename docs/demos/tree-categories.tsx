'use client';

import { useState } from 'react';
import { CrText, CrTree, CrTreeItem } from '@cristal-ui/react';

export default function TreeCategories() {
  const [checked, setChecked] = useState<string[]>(['laptops']);
  return (
    <div style={{ display: 'grid', gap: 'var(--cr-spacing-sm)', width: '100%' }}>
      <CrTree label="Catégories" selection="multiple" value={checked} onCrChange={(event) => setChecked(event.detail as string[])}>
        <CrTreeItem label="Informatique" value="it" expanded>
          <CrTreeItem label="Ordinateurs" value="computers" expanded>
            <CrTreeItem label="Portables" value="laptops" />
            <CrTreeItem label="Fixes" value="desktops" />
          </CrTreeItem>
          <CrTreeItem label="Écrans" value="screens" />
          <CrTreeItem label="Accessoires" value="accessories" disabled>
            <CrTreeItem label="Claviers" value="keyboards" />
          </CrTreeItem>
        </CrTreeItem>
        <CrTreeItem label="Maison" value="home">
          <CrTreeItem label="Cuisine" value="kitchen" />
          <CrTreeItem label="Jardin" value="garden" />
        </CrTreeItem>
      </CrTree>
      <CrText size="s" muted role="status">
        {checked.length ? `Cochées : ${checked.join(', ')}` : 'Aucune catégorie cochée'}
      </CrText>
    </div>
  );
}
