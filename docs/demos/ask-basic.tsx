'use client';

import { useState } from 'react';
import { CrBox, CrButton, ask } from '@cristal-ui/react';

export default function AskBasic() {
  const [items, setItems] = useState(3);

  const empty = async () => {
    if (await ask({ question: 'Vider le panier ?', description: `Les ${items} articles seront retirés.`, confirmLabel: 'Vider' })) setItems(0);
  };

  return (
    <CrBox display="flex" gap="sm" align="center">
      <CrButton variant="secondary" disabled={!items} onClick={empty}>
        Vider le panier
      </CrButton>
      <span>{items} article(s) dans le panier</span>
    </CrBox>
  );
}
