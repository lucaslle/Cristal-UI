'use client';

import { useState } from 'react';
import { CrIconButton, CrToolbar } from '@cristal-ui/react';
import { Bold, Heart, Italic, Underline } from 'lucide-react';

export default function IconButtonToggle() {
  const [liked, setLiked] = useState(false);
  return (
    <>
      <CrToolbar label="Mise en forme">
        <CrIconButton label="Gras" size="s" toggle>
          <Bold aria-hidden="true" />
        </CrIconButton>
        <CrIconButton label="Italique" size="s" toggle>
          <Italic aria-hidden="true" />
        </CrIconButton>
        <CrIconButton label="Souligné" size="s" toggle>
          <Underline aria-hidden="true" />
        </CrIconButton>
      </CrToolbar>
      <CrIconButton label="Ajouter aux favoris" variant="outline" shape="round" toggle pressed={liked} onCrToggle={(event) => setLiked(event.detail)}>
        <Heart aria-hidden="true" fill={liked ? 'currentColor' : 'none'} />
      </CrIconButton>
    </>
  );
}
