'use client';

import { CrCarousel, CrCarouselItem } from '@cristal-ui/react';

const slide = { display: 'grid', placeItems: 'center', height: 120, padding: 16, background: 'var(--cr-color-primary-subtle)', borderRadius: 8 } as const;

export default function CarouselAutoplay() {
  return (
    <div style={{ width: '100%', maxWidth: 480 }}>
      <CrCarousel label="Promotions" autoplay interval={6000} indicators>
        <CrCarouselItem label="Livraison offerte">
          <p style={slide}>Livraison offerte dès 50 € d'achat.</p>
        </CrCarouselItem>
        <CrCarouselItem label="Soldes">
          <p style={slide}>Jusqu'à −30 % sur les sacs.</p>
        </CrCarouselItem>
        <CrCarouselItem label="Retours">
          <p style={slide}>Retours gratuits pendant 30 jours.</p>
        </CrCarouselItem>
      </CrCarousel>
    </div>
  );
}
