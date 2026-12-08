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
        <CrMenu slot="user" label="Mia Laurent" accessibleLabel="Account of Mia Laurent" onCrSelect={(event) => setChosen(event.detail)}>
          <CrAvatar slot="trigger" name="Mia Laurent" size="s" />
          <span slot="trigger">Mia Laurent</span>
          <option value="profil">Profile</option>
          <option value="parametres">Settings</option>
          <option value="deconnexion">Sign out</option>
        </CrMenu>
      </CrTopbar>
      <CrText>
        Chosen action: {chosen || 'none'}
      </CrText>
    </CrBox>
  );
}
