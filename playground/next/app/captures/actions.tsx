'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CrAlert,
  CrButton,
  CrCommandPalette,
  CrConfirm,
  CrDialog,
  CrDrawer,
  CrErrorSummary,
  CrField,
  CrFieldset,
  CrHoverCard,
  CrIconButton,
  CrInput,
  CrMenu,
  CrPopover,
  CrThemeToggle,
  CrToaster,
  CrTooltip,
} from '@cristal-ui/react';
import { Frame } from './frame';

const gear = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
  </svg>
);

/** Actions, composants qui s'ouvrent (avec leur déclencheur) et formulaire. */
export function Actions() {
  const [dialog, setDialog] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const [toast, setToast] = useState(false);
  const summary = useRef<HTMLCrErrorSummaryElement>(null);
  useEffect(() => void summary.current?.show(), []);

  return (
    <>
      <Frame name="cr-button">
        <CrButton>Enregistrer</CrButton> <CrButton variant="secondary">Annuler</CrButton>
      </Frame>
      <Frame name="cr-icon-button">
        <CrIconButton label="Paramètres" variant="secondary">
          {gear}
        </CrIconButton>
      </Frame>
      <Frame name="cr-menu">
        <CrMenu label="Actions">
          <option value="edit">Modifier</option>
          <option value="duplicate">Dupliquer</option>
          <option value="delete">Supprimer</option>
        </CrMenu>
      </Frame>
      <Frame name="cr-popover">
        <CrPopover label="Partager">
          <p style={{ margin: 0, width: 220 }}>Lien copié dans le presse-papiers.</p>
        </CrPopover>
      </Frame>
      <Frame name="cr-tooltip">
        <CrTooltip text="Copie l'adresse de la page">
          <CrButton variant="outline">Copier le lien</CrButton>
        </CrTooltip>
      </Frame>
      <Frame name="cr-hover-card">
        Modifié par{' '}
        <CrHoverCard>
          <a href="#mia">Mia Laurent</a>
          <span slot="card">Designer produit, Lyon</span>
        </CrHoverCard>
      </Frame>
      <Frame name="cr-confirm">
        <CrConfirm question="Supprimer rapport.pdf ?" confirmLabel="Supprimer">
          <CrButton size="s" variant="outline">
            Supprimer
          </CrButton>
        </CrConfirm>
      </Frame>
      <Frame name="cr-theme-toggle">
        <CrThemeToggle variant="switch" />
      </Frame>
      <Frame name="cr-error-summary">
        <form onSubmit={(event) => event.preventDefault()}>
          <CrErrorSummary ref={summary} />
          <CrInput label="Nom" name="name" required />
        </form>
      </Frame>
      <Frame name="cr-field">
        <CrField label="Couleur principale" hint="Utilisée sur la fiche produit." required>
          <input type="color" name="color" defaultValue="#2f5bea" />
        </CrField>
      </Frame>
      <Frame name="cr-fieldset">
        <CrFieldset label="Date de naissance" hint="Jour, mois, année." required>
          <CrInput label="Jour" name="day" value="14" />
          <CrInput label="Mois" name="month" value="07" />
        </CrFieldset>
      </Frame>
      <div data-testid="triggers" style={{ padding: 16 }}>
        <CrButton data-testid="open-dialog" onClick={() => setDialog(true)}>
          Modale
        </CrButton>{' '}
        <CrButton data-testid="open-drawer" onClick={() => setDrawer(true)}>
          Panneau
        </CrButton>{' '}
        <CrButton data-testid="open-palette" onClick={() => setPalette(true)}>
          Palette
        </CrButton>{' '}
        <CrButton data-testid="open-toast" onClick={() => setToast(true)}>
          Notification
        </CrButton>
      </div>
      <CrDialog label="Supprimer le produit ?" open={dialog} onCrClose={() => setDialog(false)}>
        <p>Cette action est définitive.</p>
        <CrButton slot="footer" variant="secondary" onClick={() => setDialog(false)}>
          Annuler
        </CrButton>
      </CrDialog>
      <CrDrawer label="Filtres" open={drawer} onCrClose={() => setDrawer(false)}>
        <p>Prix, couleur, disponibilité.</p>
      </CrDrawer>
      <CrCommandPalette label="Palette de commandes" shortcut={false} open={palette} onCrClose={() => setPalette(false)}>
        <option value="accueil" data-group="Aller à">
          Accueil
        </option>
        <option value="facture" data-group="Actions">
          Créer une facture
        </option>
      </CrCommandPalette>
      {toast && (
        <CrToaster>
          <CrAlert variant="success" heading="Commande envoyée" duration={0}>
            Vous recevrez un e-mail de confirmation.
          </CrAlert>
        </CrToaster>
      )}
    </>
  );
}
