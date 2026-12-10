'use client';

import { CrTimeline, CrTimelineItem } from '@cristal-ui/react';

export default function TimelineOrder() {
  return (
    <div style={{ width: '100%' }}>
      <CrTimeline label="Historique de la commande">
        <CrTimelineItem date="2026-12-01T09:12" heading="Commande passée" />
        <CrTimelineItem date="2026-12-01T09:15" heading="Paiement accepté" status="success" />
        <CrTimelineItem date="2026-12-02" heading="Expédiée" status="info">
          Colis remis au transporteur.
        </CrTimelineItem>
        <CrTimelineItem date="2026-12-03" heading="Livraison échouée" status="danger">
          Destinataire absent, nouveau passage demain.
        </CrTimelineItem>
        <CrTimelineItem date="2026-12-04" dateText="Aujourd'hui" heading="Livrée" status="success" />
      </CrTimeline>
    </div>
  );
}
