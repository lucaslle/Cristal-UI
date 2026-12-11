'use client';

import { CrCarousel, CrCarouselItem } from '@cristal-ui/react';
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
    </>
  );
}
