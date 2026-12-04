import { CrIconCart, CrIconEdit, CrIconHome, CrIconUser, CrSidebar, CrSidebarGroup } from '@cristal-ui/react';

export default function SidebarBasic() {
  return (
    <CrSidebar style={{ position: 'static', height: 380 }}>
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
  );
}
