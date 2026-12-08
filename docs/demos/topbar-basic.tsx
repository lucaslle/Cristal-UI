'use client';

import { useState } from 'react';
import { CrAvatar, CrBox, CrIconBell, CrIconButton, CrMenu, CrText, CrThemeToggle, CrTopbar } from '@cristal-ui/react';

export default function TopbarBasic() {
  const [chosen, setChosen] = useState('');
  return (
    <CrBox display="flex" direction="column" gap="lg" style={{ width: '100%' }}>
      <CrTopbar style={{ position: 'relative' }}>
        Cristal Commerce
        <CrIconButton slot="actions" label="Notifications">
          <CrIconBell />
        </CrIconButton>
        <CrThemeToggle slot="actions" />
        <CrMenu slot="user" label="Mia Laurent" accessibleLabel="Compte de Mia Laurent" onCrSelect={(event) => setChosen(event.detail)}>
          <CrAvatar slot="trigger" name="Mia Laurent" size="s" />
          <span slot="trigger">Mia Laurent</span>
          <option value="profil">Profil</option>
          <option value="parametres">Paramètres</option>
          <option value="deconnexion">Se déconnecter</option>
        </CrMenu>
      </CrTopbar>
      <CrText>
        Action choisie : {chosen || 'aucune'}
      </CrText>
    </CrBox>
  );
}
