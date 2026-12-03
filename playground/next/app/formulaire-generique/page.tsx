import { GenericFormDemo } from '../generic-form-demo';
import { Hydrated } from '../hydrated';

export const metadata = { title: 'Cristal — champ générique, groupe et récapitulatif' };

export default function GenericFormPage() {
  return (
    <main>
      <h1>Champ générique, groupe et récapitulatif</h1>
      <GenericFormDemo />
      <Hydrated />
    </main>
  );
}
