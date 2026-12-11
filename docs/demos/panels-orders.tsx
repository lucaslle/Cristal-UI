'use client';

import { CrPanel, CrPanelGroup } from '@cristal-ui/react';

const pane = { padding: 16, margin: 0 } as const;

export default function PanelsOrders() {
  return (
    <div style={{ width: '100%', height: 280, border: '1px solid var(--cr-color-border)', borderRadius: 8 }}>
      <CrPanelGroup onCrResize={(event) => localStorage.setItem('commandes', JSON.stringify(event.detail))}>
        <CrPanel label="Liste" size={35} min={20}>
          <p style={pane}>Commandes</p>
        </CrPanel>
        <CrPanel label="Détail et journal">
          <CrPanelGroup orientation="vertical">
            <CrPanel label="Détail" min={30}>
              <p style={pane}>Commande 1042</p>
            </CrPanel>
            <CrPanel label="Journal" size={25} collapsible>
              <p style={pane}>Payée, expédiée.</p>
            </CrPanel>
          </CrPanelGroup>
        </CrPanel>
      </CrPanelGroup>
    </div>
  );
}
