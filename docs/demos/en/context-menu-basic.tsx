'use client';

import { useState } from 'react';
import { CrContextMenu, CrText } from '@cristal-ui/react';

const ORDERS = ['Order 1042', 'Order 1043', 'Order 1044'];

export default function ContextMenuBasic() {
  const [last, setLast] = useState('');
  return (
    <div style={{ width: '100%' }}>
      <CrContextMenu label="Order actions" onCrSelect={(event) => setLast(`${event.detail.value}: ${event.detail.origin.textContent}`)}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {ORDERS.map((order) => (
            <li key={order} tabIndex={0} style={{ padding: 'var(--cr-spacing-sm)', borderBottom: '1px solid var(--cr-color-border)' }}>
              {order}
            </li>
          ))}
        </ul>
        <option value="open">Open</option>
        <option value="duplicate">Duplicate</option>
        <option value="archive" disabled>
          Archive
        </option>
        <option value="delete">Delete</option>
      </CrContextMenu>
      <CrText size="s" muted role="status">
        {last ? `Last action: ${last}` : 'Right click, Menu key or Shift+F10 on an order.'}
      </CrText>
    </div>
  );
}
