'use client';

import { CrAvatar, CrIconBell, CrIconButton, CrIconCart, CrIconHome, CrIconUser, CrMenu, CrSidebar, CrSidebarGroup, CrSkipLink, CrTopbar } from '@cristal-ui/react';
import { Frame } from './frame';

/** Cadre d'application (spec 005) : barre latérale, barre du haut, lien d'évitement. */
export function Navigation() {
  return (
    <>
      <Frame name="cr-sidebar">
        <CrSidebar style={{ position: 'static' }}>
          <a href="/captures" aria-current="page">
            <CrIconHome />
            Tableau de bord
          </a>
          <CrSidebarGroup label="Commandes" open>
            <CrIconCart slot="icon" />
            <a href="/captures">En cours</a>
            <a href="/captures">Expédiées</a>
          </CrSidebarGroup>
          <a href="/captures">
            <CrIconUser />
            Clients
          </a>
          <a href="/captures">Réglages</a>
        </CrSidebar>
      </Frame>
      <Frame name="cr-sidebar--repliee">
        <CrSidebar style={{ position: 'static' }} collapsed>
          <a href="/captures" aria-current="page">
            <CrIconHome />
            Tableau de bord
          </a>
          <CrSidebarGroup label="Commandes">
            <CrIconCart slot="icon" />
            <a href="/captures">En cours</a>
          </CrSidebarGroup>
          <a href="/captures">
            <CrIconUser />
            Clients
          </a>
          <a href="/captures">Réglages</a>
        </CrSidebar>
      </Frame>
      <Frame name="cr-topbar" wide>
        <CrTopbar style={{ position: 'relative' }}>
          Cristal Commerce
          <CrIconButton slot="actions" label="Notifications">
            <CrIconBell />
          </CrIconButton>
          <CrMenu slot="user" label="Mia Laurent" accessibleLabel="Compte de Mia Laurent">
            <CrAvatar slot="trigger" name="Mia Laurent" size="s" />
            <span slot="trigger">Mia Laurent</span>
            <option value="profil">Profil</option>
          </CrMenu>
        </CrTopbar>
      </Frame>
      {/* Le lien d'évitement tel qu'il s'affiche au focus, posé dans son cadre au lieu d'être fixé en haut de l'écran. */}
      <Frame name="cr-skip-link">
        <style>{'[data-capture="cr-skip-link"] cr-skip-link::part(link){position:static;transform:none;display:inline-block}'}</style>
        <CrSkipLink />
      </Frame>
    </>
  );
}
