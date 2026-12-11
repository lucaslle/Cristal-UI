import { CrCarousel, CrCarouselItem } from '@cristal-ui/react/ssr';

/** Composants avancés rendus par le serveur (spec 017) : test advanced-ssr, JavaScript coupé. */
export default function ServerAdvancedPage() {
  return (
    <main style={{ display: 'grid', gap: 32, maxWidth: 480 }}>
      <CrCarousel data-testid="carousel-server" label="Photos du produit" indicators>
        <CrCarouselItem label="Face">
          <p>Première diapositive</p>
        </CrCarouselItem>
        <CrCarouselItem label="Dos">
          <p>Deuxième diapositive</p>
        </CrCarouselItem>
      </CrCarousel>
    </main>
  );
}
