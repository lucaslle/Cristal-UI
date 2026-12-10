'use client';

import { CrBadge, CrDescriptionItem, CrDescriptionList, CrStat, CrTimeline, CrTimelineItem, CrTree, CrTreeItem } from '@cristal-ui/react';
import { Frame } from './frame';

const SALES = [31, 34, 33, 38, 36, 41, 40, 44, 43, 48];

/** Composants d'affichage de données (spec 016), en fin de page : les cadres d'avant ne bougent pas. */
export function DataDisplay() {
  return (
    <>
      <Frame name="cr-stat" wide>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <CrStat label="Chiffre d'affaires" value={48230} unit="€" change={12} period="par rapport au mois dernier" values={SALES} animation="count" />
          <CrStat label="Retours" value={37} change={12} period="par rapport au mois dernier" values={SALES} inverse animation="count" />
        </div>
      </Frame>
      <Frame name="cr-description-list" wide>
        <CrDescriptionList>
          <CrDescriptionItem label="Client">Mia Laurent</CrDescriptionItem>
          <CrDescriptionItem label="Statut">
            <CrBadge variant="success">Expédiée</CrBadge>
          </CrDescriptionItem>
          <CrDescriptionItem label="Total">128,40 €</CrDescriptionItem>
          <CrDescriptionItem label="Note interne" />
        </CrDescriptionList>
      </Frame>
      <Frame name="cr-tree">
        <CrTree label="Catégories" selection="multiple" value={['laptops']}>
          <CrTreeItem label="Informatique" value="it" expanded>
            <CrTreeItem label="Ordinateurs" value="computers" expanded>
              <CrTreeItem label="Portables" value="laptops" />
              <CrTreeItem label="Fixes" value="desktops" />
            </CrTreeItem>
            <CrTreeItem label="Accessoires" value="accessories" disabled>
              <CrTreeItem label="Claviers" value="keyboards" />
            </CrTreeItem>
          </CrTreeItem>
          <CrTreeItem label="Maison" value="home">
            <CrTreeItem label="Cuisine" value="kitchen" />
          </CrTreeItem>
        </CrTree>
      </Frame>
      <Frame name="cr-timeline">
        <CrTimeline label="Historique de la commande">
          <CrTimelineItem date="2026-12-01" heading="Commande passée" />
          <CrTimelineItem date="2026-12-02" heading="Expédiée" status="info" />
          <CrTimelineItem date="2026-12-03" heading="Livraison échouée" status="danger">
            Destinataire absent, nouveau passage demain.
          </CrTimelineItem>
          <CrTimelineItem date="2026-12-04" heading="Livrée" status="success" />
        </CrTimeline>
      </Frame>
    </>
  );
}
