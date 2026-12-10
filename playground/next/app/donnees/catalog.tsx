import { CrTreeItem } from '@cristal-ui/react';

/** Catalogue de 15 nœuds sur 3 niveaux, « Informatique » et « Ordinateurs » ouvertes, « Accessoires » désactivée. */
export const catalog = (Item: typeof CrTreeItem = CrTreeItem) => [
  <Item key="it" label="Informatique" value="it" expanded>
    <Item label="Ordinateurs" value="computers" expanded>
      <Item label="Portables" value="laptops" />
      <Item label="Fixes" value="desktops" />
      <Item label="Tablettes" value="tablets" />
    </Item>
    <Item label="Écrans" value="screens" />
    <Item label="Accessoires" value="accessories" disabled>
      <Item label="Claviers" value="keyboards" />
      <Item label="Souris" value="mice" />
    </Item>
  </Item>,
  <Item key="home" label="Maison" value="home">
    <Item label="Cuisine" value="kitchen" />
    <Item label="Salon" value="living" />
    <Item label="Jardin" value="garden" />
  </Item>,
  <Item key="leisure" label="Loisirs" value="leisure">
    <Item label="Livres" value="books" />
  </Item>,
];
