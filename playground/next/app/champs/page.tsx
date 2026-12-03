import { FieldsCommonDemo } from '../fields-common-demo';
import { Hydrated } from '../hydrated';

export const metadata = { title: 'Cristal — champs de formulaire' };

/** Page à part : les 16 champs n'y croisent pas les démos de l'accueil, que les autres tests ciblent par nom. */
export default function FieldsPage() {
  return (
    <main>
      <h1>Champs : réglages communs</h1>
      <FieldsCommonDemo />
      <Hydrated />
    </main>
  );
}
