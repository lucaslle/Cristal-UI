'use client';

import { CrPanel, CrPanelGroup } from '@cristal-ui/react';

const pane = { padding: 16, margin: 0 } as const;

export default function PanelsOrders() {
  return (
    <div style={{ width: '100%', height: 280, border: '1px solid var(--cr-color-border)', borderRadius: 8 }}>
      <CrPanelGroup onCrResize={(event) => localStorage.setItem('orders', JSON.stringify(event.detail))}>
        <CrPanel label="List" size={35} min={20}>
          <p style={pane}>Orders</p>
        </CrPanel>
        <CrPanel label="Detail and log">
          <CrPanelGroup orientation="vertical">
            <CrPanel label="Detail" min={30}>
              <p style={pane}>Order 1042</p>
            </CrPanel>
            <CrPanel label="Log" size={25} collapsible>
              <p style={pane}>Paid, shipped.</p>
            </CrPanel>
          </CrPanelGroup>
        </CrPanel>
      </CrPanelGroup>
    </div>
  );
}
