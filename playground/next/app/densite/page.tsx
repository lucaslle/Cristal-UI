'use client';

import { useState } from 'react';
import { CrButton, CrCardInput, CrCheckbox, CrInput } from '@cristal-ui/react';
import { Hydrated } from '../hydrated';
import { BackOffice } from './back-office';

const densities = ['', 'compact', 'normal', 'comfortable'] as const;

/** Mode densité : un sélecteur pose la classe sur l'écran ; tests density et density-a11y. */
export default function DensityPage() {
  const [density, setDensity] = useState<(typeof densities)[number]>('');
  return (
    <main>
      <h1>Densité</h1>
      <div data-testid="density" style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {densities.map((name) => (
          <CrButton key={name || 'none'} data-testid={`density-${name || 'none'}`} variant={density === name ? 'primary' : 'secondary'} onClick={() => setDensity(name)}>
            {name || 'aucune'}
          </CrButton>
        ))}
      </div>
      <div data-testid="screen" className={density ? `cr-density-${density}` : undefined} style={{ display: 'grid', gap: 32 }}>
        <BackOffice />
        <form data-testid="payment" onSubmit={(event) => event.preventDefault()} style={{ display: 'grid', gap: 16, maxWidth: 480 }}>
          <CrInput label="Nom sur la carte" name="name" />
          <CrInput label="Adresse e-mail" name="email" type="email" />
          <CrCardInput label="Carte bancaire" name="card" />
          <CrCheckbox label="Enregistrer la carte" name="save" />
          <CrButton type="submit">Payer 42,00 €</CrButton>
        </form>
      </div>
      <CrInput data-testid="outside-field" label="Hors de l'écran" />
      <Hydrated />
    </main>
  );
}
