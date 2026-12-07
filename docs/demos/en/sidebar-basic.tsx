import { CrIconCart, CrIconEdit, CrIconHome, CrIconUser, CrSidebar, CrSidebarGroup } from '@cristal-ui/react';

export default function SidebarBasic() {
  return (
    <CrSidebar style={{ position: 'static', height: 380 }}>
      <a href="#tableau" aria-current="page">
        <CrIconHome />
        Dashboard
      </a>
      <CrSidebarGroup label="Orders">
        <CrIconCart slot="icon" />
        <a href="#en-cours">In progress</a>
        <a href="#expediees">Shipped</a>
        <a href="#retours">Returns</a>
      </CrSidebarGroup>
      <a href="#catalogue">
        <CrIconEdit />
        Catalog
      </a>
      <a href="#clients">
        <CrIconUser />
        Customers
      </a>
      <a href="#reglages">Settings</a>
    </CrSidebar>
  );
}
