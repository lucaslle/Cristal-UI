'use client';

import { CrChart, CrGridItem, CrGridLayout, CrSegmented, CrSparkline, CrStep, CrStepper, CrTabPanel, CrTable } from '@cristal-ui/react';
import { Frame } from './frame';

const months = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin'];
const columns = [
  { key: 'product', label: 'Produit', width: 220 },
  { key: 'status', label: 'Statut', width: 140, badges: { Payée: 'success' as const, 'En attente': 'warning' as const } },
  { key: 'amount', label: 'Montant', width: 120, align: 'end' as const },
];
const rows = [
  { product: 'Bureau réglable', status: 'Payée', amount: '1 240,50 €' },
  { product: 'Lampe articulée', status: 'En attente', amount: '318,00 €' },
  { product: 'Chaise ergonomique', status: 'Payée', amount: '486,00 €' },
];

/** Données, mise en page et navigation, avec des valeurs fixes. */
export function Data() {
  return (
    <>
      <Frame name="cr-chart" wide>
        <CrChart
          label="Ventes et retours"
          type="column"
          labels={months}
          series={[
            { name: 'Ventes', values: [12400, 15800, 14100, 18900, 21300, 19700] },
            { name: 'Retours', values: [900, 1100, 1300, 1000, 1500, 1200] },
          ]}
        />
      </Frame>
      <Frame name="cr-sparkline">
        <CrSparkline label="Visites par jour" variant="area" values={[42, 48, 45, 60, 58, 71, 69, 84]} style={{ width: 240, height: 64 }} />
      </Frame>
      <Frame name="cr-table" wide>
        <CrTable label="Commandes de la semaine" columns={columns} rows={rows} />
      </Frame>
      <Frame name="cr-grid-layout" wide>
        <CrGridLayout label="Tableau de bord" columns={6} rowHeight={70}>
          <CrGridItem id="ventes" label="Ventes" x={0} y={0} w={3} h={2}>
            <strong>48 920 €</strong>
          </CrGridItem>
          <CrGridItem id="clients" label="Nouveaux clients" x={3} y={0} w={3} h={2}>
            <strong>312</strong>
          </CrGridItem>
        </CrGridLayout>
      </Frame>
      <Frame name="cr-stepper" wide>
        <CrStepper label="Inscription" navigation>
          <CrStep label="Compte">Choisissez une adresse e-mail.</CrStep>
          <CrStep label="Profil">Ajoutez votre nom.</CrStep>
          <CrStep label="Fin">Vérifiez puis validez.</CrStep>
        </CrStepper>
      </Frame>
      <Frame name="cr-segmented--onglets">
        <CrSegmented label="Conditions" variant="outline" value="0">
          <CrTabPanel label="Livraison">Livraison offerte dès 50 €.</CrTabPanel>
          <CrTabPanel label="Retours">Retour gratuit sous 30 jours.</CrTabPanel>
        </CrSegmented>
      </Frame>
    </>
  );
}
