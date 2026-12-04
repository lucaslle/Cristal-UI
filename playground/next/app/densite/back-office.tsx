'use client';

import type { CSSProperties } from 'react';
import {
  CrAccordion,
  CrAccordionItem,
  CrAlert,
  CrButton,
  CrCard,
  CrDatePicker,
  CrInput,
  CrMenu,
  CrPagination,
  CrPopover,
  CrSearch,
  CrSelect,
  CrTable,
} from '@cristal-ui/react';

const columns = [
  { key: 'order', label: 'Commande', width: 140 },
  { key: 'customer', label: 'Client', width: 200 },
  { key: 'status', label: 'Statut', width: 140, badges: { Payée: 'success' as const, 'En attente': 'warning' as const } },
  { key: 'amount', label: 'Montant', width: 120, align: 'end' as const },
];
const rows = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  order: `CMD-${1040 + index}`,
  customer: ['Mia Laurent', 'Karim Benali', 'Léa Martin', 'Tom Petit'][index % 4],
  status: index % 3 ? 'Payée' : 'En attente',
  amount: `${(index + 1) * 37},00 €`,
}));
const row: CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 8 };

/** Écran de back-office : barre de filtres, tableau, menu, pagination, et des panneaux qui ont des marges. */
export function BackOffice() {
  return (
    <section data-testid="back-office" style={{ display: 'grid', gap: 16 }}>
      <div data-testid="filters" style={row}>
        <CrSearch data-testid="search" label="Rechercher une commande" />
        <CrSelect data-testid="status" label="Statut" placeholder="Tous">
          <option value="paid">Payée</option>
          <option value="pending">En attente</option>
        </CrSelect>
        <CrDatePicker data-testid="date" label="Depuis le" />
        <CrButton data-testid="filter">Filtrer</CrButton>
        <CrButton data-testid="big-button" size="l">
          Nouvelle commande
        </CrButton>
        <CrInput data-testid="sized-field" size="m" label="Code promo" />
        <CrMenu data-testid="menu" label="Actions">
          <option value="export">Exporter</option>
          <option value="print">Imprimer</option>
        </CrMenu>
      </div>
      <div data-testid="block" style={{ '--cr-field-height': 'var(--cr-control-l)' } as CSSProperties}>
        <CrInput data-testid="block-field" label="Référence client" />
      </div>
      <CrTable data-testid="table" label="Commandes" columns={columns} rows={rows} rowKey="id" storageKey="densite-commandes" />
      <CrPagination data-testid="pagination" page={2} total={12} />
      <CrAlert data-testid="alert" heading="Export prêt">
        Le fichier est disponible pendant 24 heures.
      </CrAlert>
      <CrCard data-testid="card">Chiffre du jour : 4 820 €</CrCard>
      <CrPopover data-testid="popover" label="Aide">
        Les commandes en attente sont relancées chaque matin.
      </CrPopover>
      <CrAccordion>
        <CrAccordionItem data-testid="accordion-item" label="Conditions de retour" open>
          30 jours pour changer d'avis.
        </CrAccordionItem>
      </CrAccordion>
      <section data-testid="normal-part" className="cr-density-normal" style={row}>
        <CrInput data-testid="normal-field" label="Note interne" />
        <CrButton data-testid="normal-button" variant="secondary">
          Enregistrer la note
        </CrButton>
      </section>
    </section>
  );
}
