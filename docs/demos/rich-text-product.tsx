'use client';

import { useState } from 'react';
import { CrRichText } from '@cristal-ui/react';

export default function RichTextProduct() {
  const [html, setHtml] = useState('<p>Une tasse en <strong>grès émaillé</strong>, faite à la main.</p><ul><li>Contenance : 30 cl</li><li>Passe au lave-vaisselle</li></ul>');
  return (
    <div style={{ display: 'grid', gap: 16, width: '100%', maxWidth: 560 }}>
      <CrRichText label="Description du produit" hint="Gras, italique, listes et liens." value={html} onCrInput={(event) => setHtml(event.detail)} />
      <code style={{ fontSize: 13, overflowWrap: 'anywhere' }}>{html}</code>
    </div>
  );
}
