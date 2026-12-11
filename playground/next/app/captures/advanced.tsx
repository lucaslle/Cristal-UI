'use client';

import { CrCarousel, CrCarouselItem, CrColorPicker, CrPanel, CrPanelGroup, CrRichText } from '@cristal-ui/react';
import { Frame } from './frame';

const slide = { display: 'grid', placeItems: 'center', height: 120, background: 'var(--cr-color-primary-subtle)' } as const;

/** Composants avancés (spec 017), avant les outils : le menu contextuel ouvert reste en bas de page. */
export function Advanced() {
  return (
    <>
      <Frame name="cr-carousel">
        <CrCarousel label="Photos du produit" indicators>
          <CrCarouselItem label="Face">
            <div style={slide}>Face</div>
          </CrCarouselItem>
          <CrCarouselItem label="Dos">
            <div style={slide}>Dos</div>
          </CrCarouselItem>
          <CrCarouselItem label="Côté">
            <div style={slide}>Côté</div>
          </CrCarouselItem>
        </CrCarousel>
      </Frame>
      <Frame name="cr-panel-group">
        <div style={{ height: 160, border: '1px solid var(--cr-color-border)' }}>
          <CrPanelGroup>
            <CrPanel label="Liste" size={40}>
              <p style={{ margin: 8 }}>Commandes</p>
            </CrPanel>
            <CrPanel label="Détail et journal">
              <CrPanelGroup orientation="vertical">
                <CrPanel label="Détail">
                  <p style={{ margin: 8 }}>Commande 1042</p>
                </CrPanel>
                <CrPanel label="Journal" size={35} collapsible>
                  <p style={{ margin: 8 }}>Payée</p>
                </CrPanel>
              </CrPanelGroup>
            </CrPanel>
          </CrPanelGroup>
        </div>
      </Frame>
      <Frame name="cr-color-picker">
        <CrColorPicker label="Couleur principale" value="#0f766e" swatches="#0f766e, #1d4ed8, #7c3aed, #be123c" contrastWith="#ffffff" />
      </Frame>
      <Frame name="cr-rich-text">
        <CrRichText label="Description du produit" hint="Gras, italique, listes et liens." value={'<p>Une tasse en <strong>grès</strong>, <em>faite à la main</em>.</p><ul><li>30 cl</li><li>Lave-vaisselle</li></ul><p><a href="https://exemple.fr">Voir la tasse</a></p>'} />
      </Frame>
    </>
  );
}
