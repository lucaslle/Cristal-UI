'use client';

import {
  CrAccordion,
  CrAccordionItem,
  CrAlert,
  CrAvatar,
  CrAvatarGroup,
  CrBackground,
  CrBadge,
  CrBox,
  CrBreadcrumb,
  CrButton,
  CrCard,
  CrCodeBlock,
  CrEmptyState,
  CrImage,
  CrKbd,
  CrLoader,
  CrNumber,
  CrPagination,
  CrProgress,
  CrProgressSteps,
  CrSkeleton,
  CrWeather,
} from '@cristal-ui/react';
import { Frame } from './frame';

const landscape = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#4c1d95"/><path d="M0 180 120 70l60 60 40-30 100 80z" fill="#db2777"/></svg>',
)}`;

/** Composants d'affichage et de contenu, dans leur état par défaut. */
export function Display() {
  return (
    <>
      <Frame name="cr-accordion">
        <CrAccordion>
          <CrAccordionItem label="Livraison" open>
            Expédition sous 48 h.
          </CrAccordionItem>
          <CrAccordionItem label="Retours">30 jours pour changer d'avis.</CrAccordionItem>
        </CrAccordion>
      </Frame>
      <Frame name="cr-alert">
        <CrAlert heading="Nouvelle version">La version 2.4 ajoute l'export en PDF.</CrAlert>
      </Frame>
      <Frame name="cr-avatar">
        <CrAvatar name="Mia Laurent" status="online" />
      </Frame>
      <Frame name="cr-avatar-group">
        <CrAvatarGroup max={3}>
          {['Marie Dupont', 'Karim Benali', 'Léa Martin', 'Tom Petit', 'Inès Moreau'].map((name) => (
            <CrAvatar key={name} name={name} />
          ))}
        </CrAvatarGroup>
      </Frame>
      <Frame name="cr-background">
        <CrBackground variant="gradient" style={{ padding: 24, borderRadius: 'var(--cr-radius-l)' }}>
          <strong>Soldes d'hiver</strong>
        </CrBackground>
      </Frame>
      <Frame name="cr-badge">
        <CrBadge variant="primary" count={3}>
          Nouveautés
        </CrBadge>
      </Frame>
      <Frame name="cr-box">
        <CrBox display="flex" gap="sm" padding="lg" background="surface" radius="l" border>
          <span>Un</span>
          <span>Deux</span>
        </CrBox>
      </Frame>
      <Frame name="cr-breadcrumb">
        <CrBreadcrumb>
          <a href="/captures">Accueil</a>
          <a href="/captures">Boutique</a>
          <span>Fouet inox</span>
        </CrBreadcrumb>
      </Frame>
      <Frame name="cr-card">
        <CrCard>
          <h3 slot="header">Clavier mécanique</h3>
          <p>Switches silencieux, rétroéclairage blanc.</p>
          <CrButton slot="footer" size="s" variant="outline">
            Voir le produit
          </CrButton>
        </CrCard>
      </Frame>
      <Frame name="cr-code-block">
        <CrCodeBlock label="Terminal" code="pnpm add @cristal-ui/react" />
      </Frame>
      <Frame name="cr-empty-state">
        <CrEmptyState heading="Aucun produit trouvé" illustration="search">
          Essayez un autre mot.
          <CrButton slot="actions" variant="outline">
            Retirer les filtres
          </CrButton>
        </CrEmptyState>
      </Frame>
      <Frame name="cr-image">
        <CrImage src={landscape} alt="Montagnes violettes" style={{ width: 320, aspectRatio: '16 / 9', borderRadius: 12 }} />
      </Frame>
      <Frame name="cr-kbd">
        Ouvrir la palette : <CrKbd keys="Mod+K" />
      </Frame>
      <Frame name="cr-loader">
        <CrLoader />
      </Frame>
      <Frame name="cr-number">
        Total : <CrNumber value={1249.9} decimals={2} /> €
      </Frame>
      <Frame name="cr-pagination">
        <CrPagination page={5} total={12} />
      </Frame>
      <Frame name="cr-progress">
        <CrProgress label="Téléversement" value={40} showValue />
      </Frame>
      <Frame name="cr-progress-steps">
        <CrProgressSteps label="Réponse en préparation" steps={['Recherche', 'Lecture', 'Rédaction']} current={1} />
      </Frame>
      <Frame name="cr-skeleton">
        <CrSkeleton width="90%" />
        <CrSkeleton width="60%" />
      </Frame>
      <Frame name="cr-weather">
        <CrWeather condition="clear" controls={false} style={{ padding: 24 }}>
          <strong>Lyon, 21 °C</strong>
        </CrWeather>
      </Frame>
    </>
  );
}
