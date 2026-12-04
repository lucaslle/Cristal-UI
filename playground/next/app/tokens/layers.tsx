'use client';

import { useState } from 'react';
import { CrAlert, CrButton, CrToaster, CrTooltip } from '@cristal-ui/react';

/** Un en-tête collant de l'application, au-dessus de la valeur par défaut des notifications et de l'infobulle. */
export function Layers() {
  const [toast, setToast] = useState(false);
  return (
    <>
      <header data-testid="sticky-header" style={{ position: 'sticky', top: 0, zIndex: 1500, height: 64, background: 'var(--cr-color-primary)' }} />
      <div style={{ display: 'flex', gap: 16, padding: 16 }}>
        <CrTooltip text="Aide de l'infobulle" placement="top" data-testid="layers-tooltip">
          <CrButton variant="outline">Survoler</CrButton>
        </CrTooltip>
        <CrButton data-testid="open-toast" onClick={() => setToast(true)}>
          Notifier
        </CrButton>
      </div>
      {toast && (
        <CrToaster>
          <CrAlert heading="Notification" duration={0}>
            Une notification.
          </CrAlert>
        </CrToaster>
      )}
    </>
  );
}
