'use client';

import { useState } from 'react';
import { CrBox, CrButton, CrInput, CrMenu, CrPagination, CrSegmented, CrSelect, CrTabPanel, CrText } from '@cristal-ui/react';

export default function ReadingDirection() {
  const [dir, setDir] = useState('rtl');
  return (
    <CrBox display="flex" direction="column" gap="lg" style={{ width: '100%' }}>
      <CrSegmented label="Sens de lecture" value={dir} onCrChange={(event) => setDir(event.detail)}>
        <option value="ltr">Gauche à droite</option>
        <option value="rtl">Droite à gauche</option>
      </CrSegmented>
      <div dir={dir} style={{ display: 'grid', gap: 16 }}>
        <CrBox display="flex" gap="sm" align="end" wrap>
          <CrInput label="Ville" value="Lyon" />
          <CrSelect label="Pays" value="fr">
            <option value="fr">France</option>
            <option value="be">Belgique</option>
          </CrSelect>
          <CrButton>Enregistrer</CrButton>
          <CrMenu label="Actions">
            <option value="edit">Modifier</option>
            <option value="delete">Supprimer</option>
          </CrMenu>
        </CrBox>
        <CrSegmented label="Commande" variant="underline" value="delivery">
          <CrTabPanel label="Livraison" value="delivery">
            <CrText>Expédition sous 48 h, 1 240,50 € de commande.</CrText>
          </CrTabPanel>
          <CrTabPanel label="Retours" value="returns">
            <CrText>Retour gratuit pendant 30 jours.</CrText>
          </CrTabPanel>
        </CrSegmented>
        <CrPagination page={5} total={12} />
      </div>
    </CrBox>
  );
}
