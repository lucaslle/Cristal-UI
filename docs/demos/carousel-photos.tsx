'use client';

import { CrCarousel, CrCarouselItem } from '@cristal-ui/react';

const slide = (background: string) => ({ display: 'grid', placeItems: 'center', height: 200, background, color: '#fff', fontSize: 24, fontWeight: 600 }) as const;

export default function CarouselPhotos() {
  return (
    <div style={{ width: '100%', maxWidth: 480 }}>
      <CrCarousel label="Photos du produit" indicators>
        <CrCarouselItem label="Face">
          <div style={slide('#0f766e')}>Face</div>
        </CrCarouselItem>
        <CrCarouselItem label="Dos">
          <div style={slide('#1d4ed8')}>Dos</div>
        </CrCarouselItem>
        <CrCarouselItem label="Côté">
          <div style={slide('#7c3aed')}>Côté</div>
        </CrCarouselItem>
        <CrCarouselItem label="Détail">
          <div style={slide('#b91c1c')}>Détail</div>
        </CrCarouselItem>
      </CrCarousel>
    </div>
  );
}
