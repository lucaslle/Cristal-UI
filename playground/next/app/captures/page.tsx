import { Hydrated } from '../hydrated';
import { Actions } from './actions';
import { Data } from './data';
import { Display } from './display';
import { Fields } from './fields';
import { Navigation } from './navigation';
import { Text } from './text';
import { Tools } from './tools';
import { DataDisplay } from './data-display';
import { TimeFields } from './time-fields';

export const metadata = { title: 'Cristal — captures' };

/** Chaque composant dans son état par défaut, figé, pour les comparaisons d'images (tests/visual). */
export default function CapturesPage() {
  return (
    <main style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 8 }}>
      <Fields />
      <Display />
      <Data />
      <Actions />
      <Navigation />
      <TimeFields />
      <Text />
      <DataDisplay />
      <Tools />
      <Hydrated />
    </main>
  );
}
