import { FieldsRestoreDemo } from '../../fields-restore-demo';
import { Hydrated } from '../../hydrated';

export const metadata = { title: 'Cristal — restauration des champs' };

/** Les 16 champs à remplir, puis un lien vers une autre page : au retour par l'historique, le navigateur rend les valeurs. */
export default function FieldsRestorePage() {
  return (
    <main>
      <h1>Champs : restauration</h1>
      <FieldsRestoreDemo />
      <Hydrated />
    </main>
  );
}
