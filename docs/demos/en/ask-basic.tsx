'use client';

import { useState } from 'react';
import { CrBox, CrButton, ask } from '@cristal-ui/react';

export default function AskBasic() {
  const [items, setItems] = useState(3);

  const empty = async () => {
    if (await ask({ question: 'Empty the cart?', description: `The ${items} items will be removed.`, confirmLabel: 'Empty' })) setItems(0);
  };

  return (
    <CrBox display="flex" gap="sm" align="center">
      <CrButton variant="secondary" disabled={!items} onClick={empty}>
        Empty the cart
      </CrButton>
      <span>{items} item(s) in the cart</span>
    </CrBox>
  );
}
