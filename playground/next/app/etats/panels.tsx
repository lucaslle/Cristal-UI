'use client';

import { useState } from 'react';
import { CrAccordion, CrAccordionItem, CrButton, CrCommandPalette, CrDialog, CrDrawer, CrHoverCard, CrInput, CrMenu, CrPopover } from '@cristal-ui/react';

/** Composants à panneau, avec un bouton qui ouvre par le code ceux qui ont la propriété open ; un champ en lecture seule et un désactivé. */
export function Panels() {
  const [dialog, setDialog] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const [popover, setPopover] = useState(false);
  const [item, setItem] = useState(false);

  return (
    <section style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start', marginTop: 32 }}>
      <CrInput data-testid="readonly-field" label="Référence" value="" readonly required />
      <CrInput data-testid="disabled-field" label="Code client" disabled required />
      <CrMenu data-testid="panel-menu" label="Actions">
        <option value="edit">Modifier</option>
        <option value="delete">Supprimer</option>
      </CrMenu>
      <CrPopover data-testid="panel-popover" label="Partager" open={popover} onCrToggle={(event) => setPopover(event.detail)}>
        <p style={{ margin: 0 }}>Lien copié.</p>
      </CrPopover>
      <CrHoverCard data-testid="panel-hover-card" openDelay={0}>
        <a href="#mia">Mia Laurent</a>
        <span slot="card">Designer produit</span>
      </CrHoverCard>
      <CrAccordion>
        <CrAccordionItem data-testid="panel-accordion-item" label="Livraison" open={item} onCrToggle={(event) => setItem(event.detail)}>
          Expédition sous 48 h.
        </CrAccordionItem>
      </CrAccordion>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <CrButton data-testid="open-dialog" onClick={() => setDialog(true)}>
          Modale
        </CrButton>
        <CrButton data-testid="open-drawer" onClick={() => setDrawer(true)}>
          Tiroir
        </CrButton>
        <CrButton data-testid="open-palette" onClick={() => setPalette(true)}>
          Palette
        </CrButton>
        <CrButton data-testid="open-popover" onClick={() => setPopover(true)}>
          Fenêtre
        </CrButton>
        <CrButton data-testid="open-item" onClick={() => setItem(true)}>
          Section
        </CrButton>
      </div>
      <CrDialog data-testid="panel-dialog" label="Supprimer ?" open={dialog} onCrClose={() => setDialog(false)}>
        <p>Cette action est définitive.</p>
      </CrDialog>
      <CrDrawer data-testid="panel-drawer" label="Filtres" open={drawer} onCrClose={() => setDrawer(false)}>
        <p>Prix, couleur.</p>
      </CrDrawer>
      <CrCommandPalette data-testid="panel-command-palette" label="Commandes" shortcut={false} open={palette} onCrClose={() => setPalette(false)}>
        <option value="home">Accueil</option>
      </CrCommandPalette>
    </section>
  );
}
