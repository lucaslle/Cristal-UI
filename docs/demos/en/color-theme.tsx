'use client';

import { useState } from 'react';
import { CrButton, CrColorPicker } from '@cristal-ui/react';

export default function ColorTheme() {
  const [color, setColor] = useState('#0f766e');
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <CrColorPicker
        label="Brand color"
        hint="Button text is white."
        value={color}
        swatches="#0f766e, #1d4ed8, #7c3aed, #be123c, #b45309, #334155"
        contrastWith="#ffffff"
        onCrInput={(event) => setColor(event.detail)}
      />
      <CrButton style={{ '--cr-color-primary': color } as React.CSSProperties}>Button preview</CrButton>
    </div>
  );
}
