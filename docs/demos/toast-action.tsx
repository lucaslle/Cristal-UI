'use client';

import { useState } from 'react';
import { CrBox, CrButton, toast } from '@cristal-ui/react';

export default function ToastAction() {
  const [addresses, setAddresses] = useState(2);

  const remove = () => {
    setAddresses((count) => count - 1);
    toast({ heading: 'Adresse supprimée', variant: 'success', action: { label: 'Annuler', onAction: () => setAddresses((count) => count + 1) } });
  };

  return (
    <CrBox display="flex" gap="sm" align="center">
      <CrButton variant="secondary" disabled={!addresses} onClick={remove}>
        Supprimer une adresse
      </CrButton>
      <span>{addresses} adresse(s) enregistrée(s)</span>
    </CrBox>
  );
}
