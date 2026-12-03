'use client';

import { CrBox, CrDatePicker, CrInput, CrRadioGroup } from '@cristal-ui/react';

export default function FieldsStates() {
  return (
    <CrBox display="flex" direction="column" gap="lg">
      <CrInput label="Adresse e-mail" type="email" hint="Nous l'utilisons seulement pour le suivi de la commande." required />
      <CrDatePicker label="Date de livraison" value="2026-12-24" error="Plus de créneau ce jour-là : choisissez une autre date." />
      <CrRadioGroup label="Mode de livraison" value="relais" hint="Modifiable jusqu'à l'expédition." readonly>
        <option value="domicile">À domicile</option>
        <option value="relais">En point relais</option>
      </CrRadioGroup>
      <CrInput label="Montant" type="number" value="120">
        <span slot="end" aria-hidden="true">€</span>
      </CrInput>
    </CrBox>
  );
}
