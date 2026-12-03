'use client';

import { CrBox, CrButton, toast } from '@cristal-ui/react';

export default function ToastBasic() {
  return (
    <CrBox display="flex" gap="sm">
      <CrButton variant="secondary" onClick={() => toast({ message: 'Une nouvelle version est disponible.' })}>
        Information
      </CrButton>
      <CrButton onClick={() => toast({ heading: 'Article ajouté au panier', variant: 'success' })}>Ajouter</CrButton>
      <CrButton variant="outline" onClick={() => toast({ heading: 'Stock faible', message: 'Plus que 2 articles.', variant: 'warning' })}>
        Vérifier le stock
      </CrButton>
      <CrButton variant="outline" onClick={() => toast({ heading: 'Paiement refusé', message: 'Essayez une autre carte.', variant: 'danger' })}>
        Payer
      </CrButton>
    </CrBox>
  );
}
