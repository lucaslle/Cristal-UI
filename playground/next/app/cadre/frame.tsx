'use client';

import { useState } from 'react';
import { CrAvatar, CrIconBell, CrIconButton, CrIconSearch, CrMenu, CrSkipLink, CrThemeToggle, CrTopbar } from '@cristal-ui/react';
import { Hydrated } from '../hydrated';
import { Nav } from './nav';

const rows = Array.from({ length: 12 }, (_, index) => ({ id: 1040 + index, client: ['Mia Laurent', 'Hugo Petit', 'Léa Martin'][index % 3], total: `${(index * 37.5 + 19.9).toFixed(2)} €` }));

/** Le cadre complet : lien d'évitement, barre du haut, barre latérale, contenu ; le seul style est la grille. */
export function Frame({ page, collapsed: initial }: { page: string; collapsed: boolean }) {
  const [collapsed, setCollapsed] = useState(initial);
  const [selected, setSelected] = useState('');
  return (
    <div style={{ margin: 'calc(-1 * var(--cr-spacing-xl))' }}>
      <CrSkipLink />
      <div style={{ display: 'grid', gridTemplate: 'auto 1fr / auto 1fr', minHeight: '100vh' }}>
        <CrTopbar sidebar="nav" data-testid="topbar" style={{ gridColumn: '1 / -1' }}>
          Cristal Commerce — back-office des commandes
          <CrIconButton slot="actions" label="Rechercher">
            <CrIconSearch />
          </CrIconButton>
          <CrIconButton slot="actions" label="Notifications">
            <CrIconBell />
          </CrIconButton>
          <CrThemeToggle slot="actions" />
          <CrMenu slot="user" data-testid="account" label="Mia Laurent" accessibleLabel="Compte de Mia Laurent" onCrSelect={(event) => setSelected(event.detail)}>
            <CrAvatar slot="trigger" name="Mia Laurent" size="s" />
            <span slot="trigger">Mia Laurent</span>
            <option value="profil">Profil</option>
            <option value="parametres">Paramètres</option>
            <option value="deconnexion">Se déconnecter</option>
          </CrMenu>
        </CrTopbar>
        <Nav page={page} collapsed={collapsed} onCollapse={setCollapsed} />
        <main data-testid="main" style={{ padding: 'var(--cr-spacing-xl)', minWidth: 0 }}>
          <h1>Commandes</h1>
          <p data-testid="status">
            Repliée : {String(collapsed)} ; action : {selected || 'aucune'}
          </p>
          <p>
            <a href="#commandes">Voir le tableau</a>
          </p>
          <table id="commandes" data-testid="orders-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Commande</th>
                <th>Client</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.client}</td>
                  <td>{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </main>
      </div>
      <Hydrated />
    </div>
  );
}
