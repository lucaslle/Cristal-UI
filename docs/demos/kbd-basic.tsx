'use client';

import { CrBox, CrKbd, CrText } from '@cristal-ui/react';

export default function KbdBasic() {
  return (
    <CrBox display="flex" direction="column" align="start">
      <CrText>
        Ouvrez la palette de commandes avec <CrKbd keys="Mod+K" />, puis validez avec <CrKbd>Entrée</CrKbd>.
      </CrText>
      <CrText>
        Annuler la dernière action : <CrKbd keys="Mod+Z" /> ; la rétablir : <CrKbd keys="Mod+Shift+Z" />.
      </CrText>
    </CrBox>
  );
}
