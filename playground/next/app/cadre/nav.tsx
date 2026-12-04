'use client';

import Link from 'next/link';
import { CrIconCart, CrIconEdit, CrIconHome, CrIconUser, CrSidebar, CrSidebarGroup } from '@cristal-ui/react';

const href = (page: string) => `/cadre?page=${page}`;

/** Barre latérale du back-office : 5 rubriques, dont Commandes et ses 3 sous-rubriques ; Réglages n'a pas d'icône. */
export function Nav({ page, collapsed, onCollapse }: { page: string; collapsed: boolean; onCollapse: (collapsed: boolean) => void }) {
  const current = (name: string) => (page === name ? ('page' as const) : undefined);
  return (
    <CrSidebar id="nav" data-testid="sidebar" collapsed={collapsed} onCrCollapse={(event) => onCollapse(event.detail)}>
      <Link href={href('tableau')} aria-current={current('tableau')}>
        <CrIconHome />
        Tableau de bord
      </Link>
      <CrSidebarGroup label="Commandes" data-testid="orders">
        <CrIconCart slot="icon" />
        <Link href={href('en-cours')} aria-current={current('en-cours')}>
          En cours
        </Link>
        <Link href={href('expediees')} aria-current={current('expediees')}>
          Expédiées
        </Link>
        <Link href={href('retours')} aria-current={current('retours')}>
          Retours
        </Link>
      </CrSidebarGroup>
      <Link href={href('catalogue')} aria-current={current('catalogue')}>
        <CrIconEdit />
        Catalogue
      </Link>
      <Link href={href('clients')} aria-current={current('clients')}>
        <CrIconUser />
        Clients
      </Link>
      <Link href={href('reglages')} aria-current={current('reglages')}>
        Réglages
      </Link>
    </CrSidebar>
  );
}
