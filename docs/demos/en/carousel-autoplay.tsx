'use client';

import { CrCarousel, CrCarouselItem } from '@cristal-ui/react';

const slide = { display: 'grid', placeItems: 'center', height: 120, padding: 16, background: 'var(--cr-color-primary-subtle)', borderRadius: 8 } as const;

export default function CarouselAutoplay() {
  return (
    <div style={{ width: '100%', maxWidth: 480 }}>
      <CrCarousel label="Offers" autoplay interval={6000} indicators>
        <CrCarouselItem label="Free delivery">
          <p style={slide}>Free delivery on orders over €50.</p>
        </CrCarouselItem>
        <CrCarouselItem label="Sale">
          <p style={slide}>Up to 30% off bags.</p>
        </CrCarouselItem>
        <CrCarouselItem label="Returns">
          <p style={slide}>Free returns for 30 days.</p>
        </CrCarouselItem>
      </CrCarousel>
    </div>
  );
}
