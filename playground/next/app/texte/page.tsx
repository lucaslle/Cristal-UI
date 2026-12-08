'use client';

import { useState } from 'react';
import { CrAccordion, CrAccordionItem, CrButton, CrCard, CrCollapsible, CrDivider, CrHeading, CrLink, CrText } from '@cristal-ui/react';
import { Hydrated } from '../hydrated';

/** Texte et structure (spec 014) : liens, titres, paragraphes, blocs repliables et séparateurs ; tests link, heading-text, collapsible, divider, text-a11y. */
export default function TextPage() {
  const [toggle, setToggle] = useState('');
  const onToggle = (event: CustomEvent<boolean>) => setToggle(`${(event.target as HTMLElement).dataset.testid}: ${event.detail}`);
  return (
    <main style={{ display: 'grid', gap: 32, maxWidth: 560 }}>
      <section data-testid="links" style={{ display: 'grid', gap: 16 }}>
        <p data-testid="links-paragraph">
          Consultez <CrLink data-testid="link-internal" href="/temps">les champs temporels</CrLink> ou{' '}
          <CrLink data-testid="link-external" href="https://example.com/" external>
            la documentation externe
          </CrLink>{' '}
          avant de commander.
        </p>
        <p>
          <CrLink data-testid="link-blank" href="/champs" target="_blank">
            Champs dans un autre onglet
          </CrLink>
        </p>
        <p>
          <CrLink data-testid="link-no-href">Lien sans adresse</CrLink>
        </p>
        <p>
          <CrLink data-testid="link-empty" href="/champs" />
        </p>
        <p data-testid="narrow" style={{ width: 160 }}>
          Voir <CrLink data-testid="link-wrapped" href="https://example.com/" external>
            les conditions générales de vente
          </CrLink>
        </p>
      </section>
      <section lang="en">
        <p>
          Read <CrLink data-testid="link-external-en" href="https://example.com/" external>the external guide</CrLink>.
        </p>
      </section>
      <section data-testid="headings">
        <CrHeading data-testid="heading-1" level={1}>Texte et structure</CrHeading>
        <CrHeading data-testid="heading-2-size-5" level={2} size={5}>Titre de niveau 2 en taille 5</CrHeading>
        <CrHeading data-testid="heading-3" level={3}>Titre de niveau 3</CrHeading>
        <CrHeading data-testid="heading-3-size-1" level={3} size={1}>Titre de niveau 3 en taille 1</CrHeading>
        <CrHeading data-testid="heading-invalid" level={9}>Niveau inconnu</CrHeading>
        <CrText data-testid="text">Un paragraphe à la taille et à l'interlignage du thème.</CrText>
        <CrText data-testid="text-muted" muted>
          Un paragraphe secondaire, plus discret.
        </CrText>
        <div data-testid="text-narrow" style={{ width: 120 }}>
          <CrText>Anticonstitutionnellement, un paragraphe long dans une colonne étroite.</CrText>
        </div>
      </section>
      <section data-testid="collapsibles">
        <CrHeading level={2}>Commande</CrHeading>
        <CrCollapsible data-testid="collapsible" label="Options avancées" headingLevel={3} onCrToggle={onToggle}>
          <CrButton>Exporter</CrButton>
        </CrCollapsible>
        <CrCollapsible data-testid="collapsible-open" label="Livraison" open onCrToggle={onToggle}>
          <CrText>Livraison sous 48 heures.</CrText>
        </CrCollapsible>
        <CrCollapsible data-testid="collapsible-disabled" label="Facturation" disabled>
          <CrText>Indisponible.</CrText>
        </CrCollapsible>
        <CrAccordion data-testid="accordion">
          <CrAccordionItem data-testid="accordion-item" label="Section d'accordéon" open>
            <CrText>Contenu de la section.</CrText>
          </CrAccordionItem>
          <CrCollapsible data-testid="collapsible-in-accordion" label="Bloc dans l'accordéon" onCrToggle={onToggle}>
            <CrText>Contenu du bloc.</CrText>
          </CrCollapsible>
        </CrAccordion>
        <p>
          Dernier crToggle : <output data-testid="toggle">{toggle}</output>
        </p>
      </section>
      <section data-testid="dividers" style={{ display: 'grid', gap: 16 }}>
        <CrCard data-testid="divider-card">
          <CrText>Haut de la carte</CrText>
          <CrDivider data-testid="divider" />
          <CrText>Bas de la carte</CrText>
        </CrCard>
        <div data-testid="toolbar" style={{ display: 'flex', alignItems: 'center' }}>
          <CrButton variant="secondary">Gras</CrButton>
          <CrDivider data-testid="divider-vertical" orientation="vertical" />
          <CrButton variant="secondary">Lien</CrButton>
        </div>
        <div data-testid="no-height" style={{ display: 'block' }}>
          <CrDivider data-testid="divider-no-height" orientation="vertical" />
        </div>
      </section>
      <Hydrated />
    </main>
  );
}
