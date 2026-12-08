'use client';

import { useState } from 'react';
import { CrAvatar, CrHeading, CrIconBell, CrIconButton, CrIconCart, CrIconEdit, CrIconHome, CrIconUser, CrMenu, CrSidebar, CrSidebarGroup, CrTopbar } from '@cristal-ui/react';

/** Le cadre complet ; dans une vraie page, la grille occupe tout l'écran (min-height: 100vh) et le lien d'évitement vient en premier. */
export default function AppFrame() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div style={{ display: 'grid', gridTemplate: 'auto 1fr / auto 1fr', width: '100%', height: 440, overflow: 'hidden', border: '1px solid var(--cr-color-border)' }}>
      <CrTopbar sidebar="nav-exemple" style={{ gridColumn: '1 / -1', position: 'relative' }}>
        Cristal Commerce
        <CrIconButton slot="actions" label="Notifications">
          <CrIconBell />
        </CrIconButton>
        <CrMenu slot="user" label="Mia Laurent" accessibleLabel="Compte de Mia Laurent">
          <CrAvatar slot="trigger" name="Mia Laurent" size="s" />
          <span slot="trigger">Mia Laurent</span>
          <option value="profil">Profil</option>
          <option value="parametres">Paramètres</option>
          <option value="deconnexion">Se déconnecter</option>
        </CrMenu>
      </CrTopbar>
      <CrSidebar id="nav-exemple" collapsed={collapsed} onCrCollapse={(event) => setCollapsed(event.detail)} style={{ position: 'static', maxHeight: 'none' }}>
        <a href="#tableau" aria-current="page">
          <CrIconHome />
          Tableau de bord
        </a>
        <CrSidebarGroup label="Commandes">
          <CrIconCart slot="icon" />
          <a href="#en-cours">En cours</a>
          <a href="#expediees">Expédiées</a>
          <a href="#retours">Retours</a>
        </CrSidebarGroup>
        <a href="#catalogue">
          <CrIconEdit />
          Catalogue
        </a>
        <a href="#clients">
          <CrIconUser />
          Clients
        </a>
        <a href="#reglages">Réglages</a>
      </CrSidebar>
      <main style={{ padding: 'var(--cr-spacing-xl)', minWidth: 0 }}>
        <CrHeading level={2}>Commandes en cours</CrHeading>
      </main>
    </div>
  );
}
