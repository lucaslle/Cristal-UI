'use client';

import { Hydrated } from '../hydrated';
import { Descriptions } from './descriptions';
import { Stats } from './stats';
import { Timelines } from './timelines';
import { Trees } from './trees';

/** Composants d'affichage de données (spec 016) : tests stat, description-list, tree, timeline, data-a11y. */
export default function DataPage() {
  return (
    <main style={{ display: 'grid', gap: 32, maxWidth: 960 }}>
      <Stats />
      <Descriptions />
      <Trees />
      <Timelines />
      <Hydrated />
    </main>
  );
}
