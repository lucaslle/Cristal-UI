'use client';

import { useState } from 'react';
import { CrBox, CrSwitch, CrText } from '@cristal-ui/react';

export default function SwitchBasic() {
  const [notifications, setNotifications] = useState(true);

  return (
    <CrBox display="flex" direction="column" gap="lg">
      <CrSwitch label="Notifications" name="notifications" checked={notifications} onCrChange={(event) => setNotifications(event.detail)} />
      <CrSwitch label="Dark mode" />
      <CrSwitch label="Sync (Pro accounts only)" disabled />
      <CrText>Notifications: {notifications ? 'on' : 'off'}</CrText>
    </CrBox>
  );
}
