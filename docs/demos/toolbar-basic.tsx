'use client';

import { CrDivider, CrIconButton, CrMenu, CrToolbar } from '@cristal-ui/react';
import { AlignCenter, AlignLeft, Bold, Italic, Underline } from 'lucide-react';

export default function ToolbarBasic() {
  return (
    <CrToolbar label="Mise en forme">
      <CrIconButton label="Gras" size="s" toggle>
        <Bold aria-hidden="true" />
      </CrIconButton>
      <CrIconButton label="Italique" size="s" toggle>
        <Italic aria-hidden="true" />
      </CrIconButton>
      <CrIconButton label="Souligné" size="s" toggle disabled>
        <Underline aria-hidden="true" />
      </CrIconButton>
      <CrDivider orientation="vertical" />
      <CrIconButton label="Aligner à gauche" size="s">
        <AlignLeft aria-hidden="true" />
      </CrIconButton>
      <CrIconButton label="Centrer" size="s">
        <AlignCenter aria-hidden="true" />
      </CrIconButton>
      <CrMenu label="Insérer">
        <option value="image">Image</option>
        <option value="table">Tableau</option>
        <option value="link">Lien</option>
      </CrMenu>
    </CrToolbar>
  );
}
