'use client';

import { Hydrated } from '../hydrated';
import { ContextMenus } from './context-menus';
import { Toolbars } from './toolbars';

/** Barre d'outils et menu contextuel (spec 015) : tests toolbar, context-menu, tools-a11y. */
export default function ToolsPage() {
  return (
    <main style={{ display: 'grid', gap: 32, maxWidth: 560 }}>
      <Toolbars />
      <ContextMenus />
      <Hydrated />
    </main>
  );
}
