'use client';

import { CrDivider, CrIconButton, CrMenu, CrToolbar } from '@cristal-ui/react';
import { AlignCenter, AlignLeft, Bold, Italic, Underline } from 'lucide-react';

export default function ToolbarBasic() {
  return (
    <CrToolbar label="Formatting">
      <CrIconButton label="Bold" size="s" toggle>
        <Bold aria-hidden="true" />
      </CrIconButton>
      <CrIconButton label="Italic" size="s" toggle>
        <Italic aria-hidden="true" />
      </CrIconButton>
      <CrIconButton label="Underline" size="s" toggle disabled>
        <Underline aria-hidden="true" />
      </CrIconButton>
      <CrDivider orientation="vertical" />
      <CrIconButton label="Align left" size="s">
        <AlignLeft aria-hidden="true" />
      </CrIconButton>
      <CrIconButton label="Center" size="s">
        <AlignCenter aria-hidden="true" />
      </CrIconButton>
      <CrMenu label="Insert">
        <option value="image">Image</option>
        <option value="table">Table</option>
        <option value="link">Link</option>
      </CrMenu>
    </CrToolbar>
  );
}
