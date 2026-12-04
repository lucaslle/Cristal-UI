import { Hydrated } from '../hydrated';
import { Fields } from './fields';
import { Others } from './others';
import { Panels } from './panels';

export const metadata = { title: 'Cristal — états et zones' };

/** États stylables (:state) et zones (::part) : page des tests field-states, component-states et parts. */
export default function StatesPage() {
  return (
    <main>
      <h1>États et zones</h1>
      <Fields />
      <Panels />
      <Others />
      <Hydrated />
    </main>
  );
}
