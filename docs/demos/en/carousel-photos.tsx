'use client';

import { CrCarousel, CrCarouselItem } from '@cristal-ui/react';

const slide = (background: string) => ({ display: 'grid', placeItems: 'center', height: 200, background, color: '#fff', fontSize: 24, fontWeight: 600 }) as const;

export default function CarouselPhotos() {
  return (
    <div style={{ width: '100%', maxWidth: 480 }}>
      <CrCarousel label="Product photos" indicators>
        <CrCarouselItem label="Front">
          <div style={slide('#0f766e')}>Front</div>
        </CrCarouselItem>
        <CrCarouselItem label="Back">
          <div style={slide('#1d4ed8')}>Back</div>
        </CrCarouselItem>
        <CrCarouselItem label="Side">
          <div style={slide('#7c3aed')}>Side</div>
        </CrCarouselItem>
        <CrCarouselItem label="Detail">
          <div style={slide('#b91c1c')}>Detail</div>
        </CrCarouselItem>
      </CrCarousel>
    </div>
  );
}
