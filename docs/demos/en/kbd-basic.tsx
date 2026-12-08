'use client';

import { CrBox, CrKbd, CrText } from '@cristal-ui/react';

export default function KbdBasic() {
  return (
    <CrBox display="flex" direction="column" align="start">
      <CrText>
        Open the command palette with <CrKbd keys="Mod+K" />, then confirm with <CrKbd>Enter</CrKbd>.
      </CrText>
      <CrText>
        Undo the last action: <CrKbd keys="Mod+Z" />; redo it: <CrKbd keys="Mod+Shift+Z" />.
      </CrText>
    </CrBox>
  );
}
