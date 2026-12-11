import { CrCarousel, CrCarouselItem, CrPanel, CrPanelGroup, CrRichText } from '@cristal-ui/react/ssr';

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
      <div style={{ height: 120 }}>
        <CrPanelGroup data-testid="panels-server">
          <CrPanel label="Liste" size={30}>
            <p>Liste</p>
          </CrPanel>
          <CrPanel label="Détail" size={70}>
            <p>Détail</p>
          </CrPanel>
        </CrPanelGroup>
      </div>
      <CrRichText data-testid="rich-server" label="Description" value={'<h2>Titre</h2><img src=x onerror="window.hacked=1"><script>window.hacked=1</script><p>Texte</p>'} />
    </main>
  );
}
