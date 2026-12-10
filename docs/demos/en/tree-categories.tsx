'use client';

import { useState } from 'react';
import { CrText, CrTree, CrTreeItem } from '@cristal-ui/react';

export default function TreeCategories() {
  const [checked, setChecked] = useState<string[]>(['laptops']);
  return (
    <div style={{ display: 'grid', gap: 'var(--cr-spacing-sm)', width: '100%' }}>
      <CrTree label="Categories" selection="multiple" value={checked} onCrChange={(event) => setChecked(event.detail as string[])}>
        <CrTreeItem label="Computing" value="it" expanded>
          <CrTreeItem label="Computers" value="computers" expanded>
            <CrTreeItem label="Laptops" value="laptops" />
            <CrTreeItem label="Desktops" value="desktops" />
          </CrTreeItem>
          <CrTreeItem label="Screens" value="screens" />
          <CrTreeItem label="Accessories" value="accessories" disabled>
            <CrTreeItem label="Keyboards" value="keyboards" />
          </CrTreeItem>
        </CrTreeItem>
        <CrTreeItem label="Home" value="home">
          <CrTreeItem label="Kitchen" value="kitchen" />
          <CrTreeItem label="Garden" value="garden" />
        </CrTreeItem>
      </CrTree>
      <CrText size="s" muted role="status">
        {checked.length ? `Checked: ${checked.join(', ')}` : 'No category checked'}
      </CrText>
    </div>
  );
}
