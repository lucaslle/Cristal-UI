'use client';

import { useState } from 'react';
import { CrPanel, CrPanelGroup } from '@cristal-ui/react';

const pane = { margin: 0, padding: 8 } as const;
const area = { height: 240, border: '1px solid var(--cr-color-border)' } as const;

/** Panneaux redimensionnables (spec 017, US2) : tests panels, advanced-a11y. */
export function Panels() {
  const [sizes, setSizes] = useState<number[]>();
  // Posé seulement après le bouton : un collapsed redonné à chaque rendu écraserait le repli fait au clavier.
  const [logFolded, setLogFolded] = useState<boolean>();
  return (
    <section style={{ display: 'grid', gap: 16 }}>
      <div style={area}>
        <CrPanelGroup data-testid="panels" onCrResize={(event) => setSizes(event.detail)}>
          <CrPanel label="Liste" size={35} min={20}>
            <p style={pane}>Commandes</p>
          </CrPanel>
          <CrPanel label="Détail et journal">
            <CrPanelGroup data-testid="panels-inner" orientation="vertical">
              <CrPanel label="Détail" min={30}>
                <p style={pane}>Commande 1042</p>
              </CrPanel>
              <CrPanel data-testid="panels-log" label="Journal" size={25} collapsible {...(logFolded === undefined ? {} : { collapsed: logFolded })}>
                <p style={pane}>Payée, expédiée.</p>
              </CrPanel>
            </CrPanelGroup>
          </CrPanel>
        </CrPanelGroup>
      </div>
      <output data-testid="panels-sizes">{sizes ? JSON.stringify(sizes) : ''}</output>
      <button type="button" data-testid="panels-collapse" onClick={() => setLogFolded((folded) => !folded)}>
        Replier le journal
      </button>
      <div style={{ ...area, height: 120 }}>
        <CrPanelGroup data-testid="panels-saved">
          <CrPanel label="Gauche" size={5} min={20}>
            <p style={pane}>Gauche</p>
          </CrPanel>
          <CrPanel label="Droite" size={95} max={70}>
            <p style={pane}>Droite</p>
          </CrPanel>
        </CrPanelGroup>
      </div>
      <div dir="rtl" style={{ ...area, height: 120 }}>
        <CrPanelGroup data-testid="panels-rtl">
          <CrPanel label="أول" size={50}>
            <p style={pane}>أول</p>
          </CrPanel>
          <CrPanel label="ثاني">
            <p style={pane}>ثاني</p>
          </CrPanel>
        </CrPanelGroup>
      </div>
    </section>
  );
}
