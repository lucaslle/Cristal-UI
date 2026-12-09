'use client';

import { CrButton, CrContextMenu, CrDivider, CrIconButton, CrMenu, CrText, CrToolbar } from '@cristal-ui/react';
import { Frame } from './frame';

const bold = 'M6 12h9a4 4 0 0 1 0 8H6V4h8a4 4 0 0 1 0 8';
const italic = 'M19 4h-9M14 20H5M15 4 9 20';
const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** Barre d'outils et menu contextuel (spec 015), en fin de page : les cadres d'avant ne bougent pas. */
export function Tools() {
  return (
    <>
      <Frame name="cr-toolbar">
        <CrToolbar label="Mise en forme">
          <CrIconButton label="Gras" toggle pressed tooltip={false}>
            {icon(bold)}
          </CrIconButton>
          <CrIconButton label="Italique" toggle tooltip={false}>
            {icon(italic)}
          </CrIconButton>
          <CrDivider orientation="vertical" />
          <CrButton variant="secondary">Centrer</CrButton>
          <CrMenu label="Insérer">
            <option value="image">Image</option>
          </CrMenu>
        </CrToolbar>
      </Frame>
      <Frame name="cr-context-menu">
        <CrContextMenu label="Actions de la commande">
          <CrText tabIndex={0}>Commande 1042, livrée</CrText>
          <CrText tabIndex={0}>Commande 1043, en cours</CrText>
          <option value="open">Ouvrir</option>
          <option value="duplicate">Dupliquer</option>
          <option value="archive" disabled>
            Archiver
          </option>
          <option value="delete">Supprimer</option>
        </CrContextMenu>
      </Frame>
    </>
  );
}
