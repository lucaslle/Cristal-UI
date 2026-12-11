'use client';

import { Hydrated } from '../hydrated';
import { Carousels } from './carousels';
import { Colors } from './colors';
import { Panels } from './panels';

/** Composants avancés (spec 017) : tests carousel, panels, color-picker, rich-text, advanced-a11y. */
export default function AdvancedPage() {
  return (
    <main style={{ display: 'grid', gap: 32, maxWidth: 960 }}>
      <Carousels />
      <Panels />
      <Colors />
      <Hydrated />
    </main>
  );
}
