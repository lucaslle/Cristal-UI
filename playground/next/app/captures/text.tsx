'use client';

import { CrButton, CrCollapsible, CrDivider, CrHeading, CrLink, CrText } from '@cristal-ui/react';
import { Frame } from './frame';

/** Texte et structure (spec 014), en fin de page : les cadres d'avant ne bougent pas. */
export function Text() {
  return (
    <>
      <Frame name="cr-link">
        <CrText>
          Lisez <CrLink href="#conditions">les conditions</CrLink> ou <CrLink href="https://example.com/" external>le guide en ligne</CrLink> avant de commander.
        </CrText>
      </Frame>
      <Frame name="cr-heading">
        <CrHeading level={1}>Commandes</CrHeading>
        <CrHeading level={2}>Livraison</CrHeading>
        <CrHeading level={3}>Adresse</CrHeading>
        <CrHeading level={2} size={5}>Niveau 2 en taille 5</CrHeading>
      </Frame>
      <Frame name="cr-text">
        <CrText size="l">Texte en taille l.</CrText>
        <CrText>Texte en taille m, la taille par défaut.</CrText>
        <CrText size="s">Texte en taille s.</CrText>
        <CrText muted>Texte secondaire.</CrText>
      </Frame>
      <Frame name="cr-collapsible--closed">
        <CrCollapsible label="Options avancées">
          <CrText>Contenu.</CrText>
        </CrCollapsible>
      </Frame>
      <Frame name="cr-collapsible--open">
        <CrCollapsible label="Détail de la commande" open>
          <CrText>Trois articles, livrés sous 48 heures.</CrText>
        </CrCollapsible>
      </Frame>
      <Frame name="cr-divider">
        <CrText>Au-dessus</CrText>
        <CrDivider />
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <CrButton variant="secondary">Gras</CrButton>
          <CrDivider orientation="vertical" />
          <CrButton variant="secondary">Italique</CrButton>
        </div>
      </Frame>
    </>
  );
}
