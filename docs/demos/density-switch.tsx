'use client';

import { useState } from 'react';
import { CrBox, CrButton, CrInput, CrSegmented, CrSelect, CrTable } from '@cristal-ui/react';

const columns = [
  { key: 'order', label: 'Commande', width: 130 },
  { key: 'customer', label: 'Client', width: 170 },
  { key: 'amount', label: 'Montant', width: 110, align: 'end' as const },
];
const rows = [
  { id: 1, order: 'CMD-1040', customer: 'Mia Laurent', amount: '120,00 €' },
  { id: 2, order: 'CMD-1041', customer: 'Karim Benali', amount: '86,50 €' },
  { id: 3, order: 'CMD-1042', customer: 'Léa Martin', amount: '240,00 €' },
];

export default function DensitySwitch() {
  const [density, setDensity] = useState('compact');
  return (
    <CrBox display="flex" direction="column" gap="lg" style={{ width: '100%' }}>
      <CrSegmented label="Densité" value={density} onCrChange={(event) => setDensity(event.detail)}>
        <option value="compact">Compacte</option>
        <option value="normal">Normale</option>
        <option value="comfortable">Confortable</option>
      </CrSegmented>
      <div className={`cr-density-${density}`} style={{ display: 'grid', gap: 16 }}>
        <CrBox display="flex" gap="sm" align="end" wrap>
          <CrInput label="Rechercher" />
          <CrSelect label="Statut" placeholder="Tous">
            <option value="paid">Payée</option>
            <option value="pending">En attente</option>
          </CrSelect>
          <CrButton>Filtrer</CrButton>
        </CrBox>
        <CrTable label="Commandes" columns={columns} rows={rows} />
      </div>
    </CrBox>
  );
}
