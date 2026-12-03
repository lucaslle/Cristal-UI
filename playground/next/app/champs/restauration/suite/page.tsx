import { Hydrated } from '../../../hydrated';

export const metadata = { title: 'Cristal — étape suivante' };

/** Page d'arrivée du lien de la démo de restauration ; le test revient en arrière depuis ici. */
export default function NextStepPage() {
  return (
    <main>
      <h1>Étape suivante</h1>
      <Hydrated />
    </main>
  );
}
