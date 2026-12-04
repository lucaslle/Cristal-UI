import { Hydrated } from '../hydrated';
import { Layers } from './layers';
import { Sample } from './sample';

export const metadata = { title: 'Cristal — tokens et variables' };

/** Tokens d'empilement face à un en-tête collant, et variables posées sur un conteneur (tests tokens et component-variables). */
export default function TokensPage() {
  return (
    <main>
      <Layers />
      <h2>Réglé par le conteneur</h2>
      <Sample id="tuned" />
      <h2>Sans réglage</h2>
      <Sample id="plain" />
      <Hydrated />
    </main>
  );
}
