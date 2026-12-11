'use client';

import { useState } from 'react';
import { CrRichText } from '@cristal-ui/react';

export default function RichTextProduct() {
  const [html, setHtml] = useState('<p>A <strong>glazed stoneware</strong> mug, made by hand.</p><ul><li>Holds 30 cl</li><li>Dishwasher safe</li></ul>');
  return (
    <div style={{ display: 'grid', gap: 16, width: '100%', maxWidth: 560 }}>
      <CrRichText label="Product description" hint="Bold, italic, lists and links." value={html} onCrInput={(event) => setHtml(event.detail)} />
      <code style={{ fontSize: 13, overflowWrap: 'anywhere' }}>{html}</code>
    </div>
  );
}
