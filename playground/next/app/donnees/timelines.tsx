'use client';

import { CrLink, CrTimeline, CrTimelineItem } from '@cristal-ui/react';

/** Frises chronologiques (spec 016, US4) : tests timeline, data-a11y. */
export function Timelines() {
  return (
    <section style={{ display: 'grid', gap: 16 }}>
      <CrTimeline data-testid="timeline" label="Historique de la commande">
        <CrTimelineItem date="2026-12-01T09:12" heading="Commande passée" />
        <CrTimelineItem date="2026-12-01T09:15" heading="Paiement accepté" status="success" />
        <CrTimelineItem date="2026-12-02" heading="Expédiée" status="info">
          Suivi du colis : <CrLink data-testid="timeline-link" href="#suivi">numéro 8841</CrLink>
        </CrTimelineItem>
        <CrTimelineItem date="2026-12-03" heading="Livraison échouée" status="danger">
          Destinataire absent, nouveau passage demain.
        </CrTimelineItem>
        <CrTimelineItem date="2026-12-08" dateText="Hier" heading="Retour demandé" status="warning" />
      </CrTimeline>
      <CrTimeline data-testid="timeline-en" lang="en" label="Order history">
        <CrTimelineItem date="2026-12-03" heading="Delivery failed" status="danger" />
      </CrTimeline>
      <CrTimeline data-testid="timeline-empty" label="Historique vide" />
    </section>
  );
}
