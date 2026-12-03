'use client';

import type { CSSProperties } from 'react';
import { CrBox, CrButton, CrDatePicker, CrInput, CrSelect, CrSwitch } from '@cristal-ui/react';

// Une ligne alignée sur le bas : champs et bouton partagent la même ligne de base.
const row: CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 8 };

export default function FieldsSizes() {
  return (
    <CrBox display="flex" direction="column" gap="xl">
      {(['s', 'm', 'l'] as const).map((size) => (
        <div key={size} style={row}>
          <CrInput size={size} label={`Ville (taille ${size})`} />
          <CrDatePicker size={size} label="Date" />
          <CrButton size={size}>Rechercher</CrButton>
        </div>
      ))}
      <div style={{ ...row, '--cr-field-height': 'var(--cr-control-s)' } as CSSProperties}>
        <CrSelect label="Tous les champs du bloc en taille s" placeholder="Choisir">
          <option value="fr">France</option>
          <option value="be">Belgique</option>
        </CrSelect>
        <CrSwitch label="Livraison express" />
      </div>
    </CrBox>
  );
}
