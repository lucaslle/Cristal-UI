import { Suspense } from 'react';
import { Hydrated } from '../hydrated';
import { Actions } from './actions';
import { Data } from './data';
import { Display } from './display';
import { Fields } from './fields';
import { Navigation } from './navigation';
import { Text } from './text';
import { Tools } from './tools';
import { DataDisplay } from './data-display';
import { Advanced } from './advanced';
import { TimeFields } from './time-fields';
import { DateTimes } from './date-times';

export const metadata = { title: 'Cristal — captures' };

type Params = Promise<{ dir?: string }>;

/**
 * Chaque composant dans son état par défaut, figé, pour les comparaisons d'images (tests/visual).
 * ?dir=rtl pose le sens de lecture dès le rendu serveur (spec 010).
 */
export default function CapturesPage({ searchParams }: { searchParams: Params }) {
  return (
    <Suspense>
      <Captures params={searchParams} />
    </Suspense>
  );
}

async function Captures({ params }: { params: Params }) {
  const { dir } = await params;
  return (
    <main dir={dir === 'rtl' ? 'rtl' : undefined} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 8 }}>
      <Fields />
      <Display />
      <Data />
      <Actions />
      <Navigation />
      <TimeFields />
      <Text />
      <DataDisplay />
      <Advanced />
      <Tools />
      <DateTimes />
      <Hydrated />
    </main>
  );
}
