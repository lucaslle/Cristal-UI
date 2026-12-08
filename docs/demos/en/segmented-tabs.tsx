'use client';

import { useState } from 'react';
import { CrBox, CrSegmented, CrTabPanel, CrText } from '@cristal-ui/react';

const variants = ['underline', 'thumb'] as const;

export default function SegmentedTabs() {
  const [tab, setTab] = useState('description');

  return (
    <CrBox display="flex" direction="column" gap="xl">
      {variants.map((variant) => (
        <CrSegmented key={variant} label={`Product sheet, ${variant} style`} variant={variant} fit value={tab} onCrChange={(event) => setTab(event.detail)}>
          <CrTabPanel label="Description" value="description">
            <CrText>Solid oak desk lamp, washed linen shade.</CrText>
          </CrTabPanel>
          <CrTabPanel label="Specifications" value="specs">
            <CrText>Height 45 cm, E27 bulb included, 2 m fabric cable.</CrText>
          </CrTabPanel>
          <CrTabPanel label="Reviews (128)" value="reviews">
            <CrText>4.6 out of 5: “Lovely warm light, assembled in two minutes.”</CrText>
          </CrTabPanel>
        </CrSegmented>
      ))}
    </CrBox>
  );
}
