import type { CSSProperties, ReactNode } from 'react';

/**
 * Cadre d'une capture : son nom est celui de l'image de référence (`cr-input--s` donne `cr-input--s--light.png`).
 * La largeur est fixe, pour que la capture ne dépende pas de ses voisines.
 */
export function Frame({ name, wide, children }: { name: string; wide?: boolean; children: ReactNode }) {
  const style: CSSProperties = { width: wide ? 720 : 360, padding: 16, background: 'var(--cr-color-surface)' };
  return (
    <section data-capture={name} style={style}>
      {children}
    </section>
  );
}
