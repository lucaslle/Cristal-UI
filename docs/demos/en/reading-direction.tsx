'use client';

import { useState } from 'react';
import { CrBox, CrButton, CrInput, CrMenu, CrPagination, CrSegmented, CrSelect, CrTabPanel, CrText } from '@cristal-ui/react';

export default function ReadingDirection() {
  const [dir, setDir] = useState('rtl');
  return (
    <CrBox display="flex" direction="column" gap="lg" style={{ width: '100%' }}>
      <CrSegmented label="Reading direction" value={dir} onCrChange={(event) => setDir(event.detail)}>
        <option value="ltr">Left to right</option>
        <option value="rtl">Right to left</option>
      </CrSegmented>
      <div dir={dir} lang="en" style={{ display: 'grid', gap: 16 }}>
        <CrBox display="flex" gap="sm" align="end" wrap>
          <CrInput label="City" value="Lyon" />
          <CrSelect label="Country" value="fr">
            <option value="fr">France</option>
            <option value="be">Belgium</option>
          </CrSelect>
          <CrButton>Save</CrButton>
          <CrMenu label="Actions">
            <option value="edit">Edit</option>
            <option value="delete">Delete</option>
          </CrMenu>
        </CrBox>
        <CrSegmented label="Order" variant="underline" value="delivery">
          <CrTabPanel label="Delivery" value="delivery">
            <CrText>Ships within 48 h, €1,240.50 order.</CrText>
          </CrTabPanel>
          <CrTabPanel label="Returns" value="returns">
            <CrText>Free returns for 30 days.</CrText>
          </CrTabPanel>
        </CrSegmented>
        <CrPagination page={5} total={12} />
      </div>
    </CrBox>
  );
}
