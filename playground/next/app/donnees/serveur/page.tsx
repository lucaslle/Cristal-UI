import { CrTree, CrTreeItem } from '@cristal-ui/react/ssr';
import { catalog } from '../catalog';

/** Arborescence rendue par le serveur (spec 016, FR-015) : test tree-select, JavaScript coupé. */
export default function ServerTreePage() {
  return (
    <main style={{ maxWidth: 560 }}>
      <CrTree data-testid="tree-server" label="Catégories">
        {catalog(CrTreeItem as never)}
      </CrTree>
    </main>
  );
}
