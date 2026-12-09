'use client';

import { useState } from 'react';
import { CrButton, CrDivider, CrIconButton, CrInput, CrMenu, CrSegmented, CrToolbar } from '@cristal-ui/react';

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const bold = 'M6 12h9a4 4 0 0 1 0 8H6V4h8a4 4 0 0 1 0 8';
const italic = 'M19 4h-9M14 20H5M15 4 9 20';
const underline = 'M6 4v6a6 6 0 0 0 12 0V4M4 20h16';

/** Barres d'outils (spec 015) : tests toolbar, tools-a11y. */
export function Toolbars() {
  const [extra, setExtra] = useState(false);
  const [inserted, setInserted] = useState('');
  return (
    <section style={{ display: 'grid', gap: 16 }}>
      <CrInput data-testid="before" label="Avant la barre" />
      <CrToolbar data-testid="toolbar" label="Mise en forme">
        <CrIconButton label="Gras" toggle>
          <Icon d={bold} />
        </CrIconButton>
        <CrIconButton label="Italique" toggle>
          <Icon d={italic} />
        </CrIconButton>
        <CrIconButton label="Souligné" toggle disabled>
          <Icon d={underline} />
        </CrIconButton>
        <CrDivider orientation="vertical" />
        <CrButton variant="secondary">Aligner à gauche</CrButton>
        <CrButton variant="secondary">Centrer</CrButton>
        <CrMenu label="Insérer" onCrSelect={(event) => setInserted(event.detail)}>
          <option value="image">Image</option>
          <option value="table">Tableau</option>
        </CrMenu>
      </CrToolbar>
      <CrInput data-testid="after" label="Après la barre" />
      <p>
        Inséré : <output data-testid="inserted">{inserted}</output>
      </p>
      <CrToolbar data-testid="toolbar-segmented" label="Affichage">
        <CrButton variant="secondary">Actualiser</CrButton>
        <CrSegmented label="Période" name="period" value="week">
          <option value="day">Jour</option>
          <option value="week">Semaine</option>
          <option value="month">Mois</option>
        </CrSegmented>
      </CrToolbar>
      <CrToolbar data-testid="toolbar-vertical" label="Outils de dessin" orientation="vertical">
        <CrButton variant="secondary">Crayon</CrButton>
        <CrButton variant="secondary">Gomme</CrButton>
        <CrButton variant="secondary">Pipette</CrButton>
      </CrToolbar>
      <CrToolbar data-testid="toolbar-disabled" label="Historique">
        <CrButton variant="secondary" disabled>
          Annuler
        </CrButton>
        <CrButton variant="secondary" disabled>
          Rétablir
        </CrButton>
      </CrToolbar>
      <CrToolbar data-testid="toolbar-dynamic" label="Partage">
        <CrButton variant="secondary">Copier le lien</CrButton>
        {extra && <CrButton variant="secondary">Envoyer</CrButton>}
      </CrToolbar>
      <CrButton data-testid="toggle-extra" onClick={() => setExtra((value) => !value)}>
        {extra ? 'Retirer « Envoyer »' : 'Ajouter « Envoyer »'}
      </CrButton>
      <div data-testid="narrow" style={{ width: 240 }}>
        <CrToolbar data-testid="toolbar-narrow" label="Mise en forme étroite">
          <CrButton variant="secondary">Gras</CrButton>
          <CrButton variant="secondary">Italique</CrButton>
          <CrButton variant="secondary">Souligné</CrButton>
          <CrButton variant="secondary">Barré</CrButton>
        </CrToolbar>
      </div>
      {/* @ts-expect-error label manquant exprès : la barre doit avertir en console. */}
      <CrToolbar data-testid="toolbar-unnamed">
        <CrButton variant="secondary">Sans nom</CrButton>
      </CrToolbar>
    </section>
  );
}
