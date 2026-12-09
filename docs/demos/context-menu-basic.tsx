'use client';

import { useState } from 'react';
import { CrContextMenu, CrText } from '@cristal-ui/react';

const ORDERS = ['Commande 1042', 'Commande 1043', 'Commande 1044'];

export default function ContextMenuBasic() {
  const [last, setLast] = useState('');
  return (
    <div style={{ width: '100%' }}>
      <CrContextMenu label="Actions de la commande" onCrSelect={(event) => setLast(`${event.detail.value} : ${event.detail.origin.textContent}`)}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {ORDERS.map((order) => (
            <li key={order} tabIndex={0} style={{ padding: 'var(--cr-spacing-sm)', borderBottom: '1px solid var(--cr-color-border)' }}>
              {order}
            </li>
          ))}
        </ul>
        <option value="open">Ouvrir</option>
        <option value="duplicate">Dupliquer</option>
        <option value="archive" disabled>
          Archiver
        </option>
        <option value="delete">Supprimer</option>
      </CrContextMenu>
      <CrText size="s" muted role="status">
        {last ? `Dernière action : ${last}` : 'Clic droit, touche Menu ou Maj+F10 sur une commande.'}
      </CrText>
    </div>
  );
}
