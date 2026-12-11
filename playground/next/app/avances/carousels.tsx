'use client';

import { useState } from 'react';
import { CrCarousel, CrCarouselItem } from '@cristal-ui/react';

const box = (height: number) => ({ display: 'grid', placeItems: 'center', height, background: 'var(--cr-color-primary-subtle)' }) as const;
const photos = ['Face', 'Dos', 'Côté', 'Détail', 'Porté'];

/** Carrousels (spec 017, US1) : tests carousel, advanced-a11y. */
export function Carousels() {
  const [index, setIndex] = useState<number>();
  const [forced, setForced] = useState<number>();
  return (
    <section style={{ display: 'grid', gap: 16, maxWidth: 480 }}>
      <CrCarousel data-testid="carousel" label="Photos du produit" indicators {...(forced === undefined ? {} : { index: forced })} onCrChange={(event) => setIndex(event.detail)}>
        {photos.map((name, i) => (
          <CrCarouselItem key={name} label={name}>
            <div style={box(160)}>
              {name}
              {i === 1 && (
                <a data-testid="carousel-link" href="#dos">
                  Voir le dos
                </a>
              )}
            </div>
          </CrCarouselItem>
        ))}
      </CrCarousel>
      <output data-testid="carousel-index">{index ?? ''}</output>
      <button type="button" data-testid="carousel-set" onClick={() => setForced(3)}>
        Afficher la 4
      </button>
      <CrCarousel data-testid="carousel-auto" label="Promotions" autoplay interval={3000} indicators>
        {['Livraison offerte', 'Soldes', 'Retours gratuits'].map((name) => (
          <CrCarouselItem key={name} label={name}>
            <div style={box(100)}>{name}</div>
          </CrCarouselItem>
        ))}
      </CrCarousel>
      <CrCarousel data-testid="carousel-single" label="Photo unique">
        <CrCarouselItem label="Face">
          <div style={box(100)}>Face</div>
        </CrCarouselItem>
      </CrCarousel>
      <CrCarousel data-testid="carousel-heights" label="Hauteurs">
        {[80, 200, 120].map((height) => (
          <CrCarouselItem key={height}>
            <div style={box(height)}>{height}</div>
          </CrCarouselItem>
        ))}
      </CrCarousel>
      <CrCarousel data-testid="carousel-en" lang="en" label="Offers" autoplay interval={3000}>
        {['Free delivery', 'Sale', 'Returns'].map((name) => (
          <CrCarouselItem key={name} label={name}>
            <div style={box(100)}>{name}</div>
          </CrCarouselItem>
        ))}
      </CrCarousel>
      <div dir="rtl">
        <CrCarousel data-testid="carousel-rtl" label="Photos" indicators>
          {['أ', 'ب', 'ج'].map((name) => (
            <CrCarouselItem key={name} label={name}>
              <div style={box(100)}>{name}</div>
            </CrCarouselItem>
          ))}
        </CrCarousel>
      </div>
    </section>
  );
}
