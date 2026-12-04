'use client';

import { useState } from 'react';
import { CrButton, CrCheckbox, CrFileUpload, CrGridItem, CrGridLayout, CrIconButton, CrNumber, CrProgressSteps, CrSwitch, CrTable } from '@cristal-ui/react';

const columns = [
  { key: 'product', label: 'Produit', width: 200, pinned: true },
  { key: 'status', label: 'Statut', width: 140, badges: { Payée: 'success' as const, 'En attente': 'warning' as const } },
  { key: 'amount', label: 'Montant', width: 120, align: 'end' as const },
];
const row = (index: number) => ({ id: index, product: `Produit ${index}`, status: index % 2 ? 'Payée' : 'En attente', amount: `${index * 10} €` });

/** Choix binaires, boutons, glisser, et les composants qui reçoivent des zones (tableau, grille, nombre, étapes). */
export function Others() {
  const [rows, setRows] = useState(() => [1, 2, 3].map(row));
  const [value, setValue] = useState(1200);

  return (
    <section style={{ display: 'grid', gap: 24, marginTop: 32 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
        <CrCheckbox data-testid="binary-checkbox" label="Newsletter" />
        <CrCheckbox data-testid="binary-indeterminate" label="Tout sélectionner" indeterminate />
        <CrSwitch data-testid="binary-switch" label="Mode avion" />
        <CrButton data-testid="button-loading" loading>
          Enregistrer
        </CrButton>
        <CrButton data-testid="button-disabled" disabled>
          Indisponible
        </CrButton>
        <CrIconButton data-testid="button-toggle" label="Favori" toggle>
          ★
        </CrIconButton>
      </div>
      <CrFileUpload data-testid="drop-zone" label="Justificatifs" />
      <CrGridLayout data-testid="grid" label="Tableau de bord" columns={6} rowHeight={60}>
        <CrGridItem id="ventes" label="Ventes" x={0} y={0} w={3} h={2}>
          48 920 €
        </CrGridItem>
        <CrGridItem id="clients" label="Clients" x={3} y={0} w={3} h={2}>
          312
        </CrGridItem>
      </CrGridLayout>
      <CrTable data-testid="table" label="Commandes" columns={columns} rows={rows} rowKey="id" selectable selected={[2]} />
      <CrButton data-testid="more-rows" variant="secondary" onClick={() => setRows((all) => [...all, row(all.length + 1)])}>
        Charger une ligne
      </CrButton>
      <p style={{ fontSize: 24, margin: 0 }}>
        <CrNumber data-testid="number" value={value} /> €
      </p>
      <CrButton data-testid="number-up" variant="secondary" onClick={() => setValue((current) => current + 75)}>
        Augmenter
      </CrButton>
      <CrProgressSteps data-testid="steps" label="Préparation" steps={['Recherche', 'Lecture', 'Rédaction']} current={1} />
    </section>
  );
}
