'use client';

import { useState } from 'react';
import { CrBadge, CrButton, CrDescriptionItem, CrDescriptionList } from '@cristal-ui/react';

/** Liste libellés/valeurs (spec 016, US2) : tests description-list, data-a11y. */
export function Descriptions() {
  const [narrow, setNarrow] = useState(false);
  const [extra, setExtra] = useState(false);
  return (
    <section style={{ display: 'grid', gap: 16 }}>
      <CrButton data-testid="descriptions-toggle" variant="secondary" onClick={() => setNarrow((value) => !value)}>
        {narrow ? 'Conteneur large' : 'Conteneur étroit'}
      </CrButton>
      <div data-testid="descriptions-box" style={{ width: narrow ? 375 : '100%', border: '1px solid var(--cr-color-border)', padding: 16, boxSizing: 'border-box' }}>
        <CrDescriptionList data-testid="descriptions">
          <CrDescriptionItem label="Client">Mia Laurent</CrDescriptionItem>
          <CrDescriptionItem label="Date">3 décembre 2026</CrDescriptionItem>
          <CrDescriptionItem label="Statut">
            <CrBadge data-testid="descriptions-badge" variant="success">
              Expédiée
            </CrBadge>
          </CrDescriptionItem>
          <CrDescriptionItem label="Total">128,40 €</CrDescriptionItem>
          <CrDescriptionItem label="Note interne" />
          <CrDescriptionItem label="Adresse de livraison complète, avec le bâtiment, l'étage et le code d'accès">12 rue des Lilas, bâtiment B</CrDescriptionItem>
          {extra && <CrDescriptionItem label="Transporteur">Colis rapide</CrDescriptionItem>}
        </CrDescriptionList>
      </div>
      <CrButton data-testid="descriptions-add" variant="secondary" onClick={() => setExtra(true)}>
        Ajouter le transporteur
      </CrButton>
      <CrBadge data-testid="badge-alone" variant="success">
        Expédiée
      </CrBadge>
      <CrDescriptionList data-testid="descriptions-en" lang="en">
        <CrDescriptionItem label="Customer">Mia Laurent</CrDescriptionItem>
        <CrDescriptionItem label="Internal note" />
      </CrDescriptionList>
    </section>
  );
}
