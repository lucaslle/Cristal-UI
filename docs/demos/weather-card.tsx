'use client';

import type { CSSProperties } from 'react';
import { useState } from 'react';
import { CrBackground, CrBox, CrDescriptionItem, CrDescriptionList, CrHeading, CrSegmented, CrText, CrWeather } from '@cristal-ui/react';

const conditions = [
  ['rain', 'Pluie fine'],
  ['storm', 'Forte pluie'],
  ['fog', 'Brouillard'],
  ['frost', 'Givre'],
  ['heat', 'Chaleur'],
  ['clear', 'Dégagé'],
  ['wind', 'Vent'],
] as const;

// Un fond vif, comme une photo floutée derrière la carte : les couleurs sont choisies à la main, dans les deux thèmes.
const backdrop = {
  '--cr-background-base': '#6d28d9',
  '--cr-background-color-1': '#fb923c',
  '--cr-background-color-2': '#ec4899',
  '--cr-background-color-3': '#22d3ee',
  display: 'grid',
  placeItems: 'center',
  padding: '48px 16px',
  borderRadius: 'var(--cr-radius-l)',
} as CSSProperties;

export default function WeatherCard() {
  const [index, setIndex] = useState(0);
  const [condition, label] = conditions[index];

  return (
    <CrBox display="flex" direction="column" gap="lg" align="stretch">
      <CrSegmented label="Temps" value={String(index)} onCrChange={(event) => setIndex(Number(event.detail))}>
        {conditions.map(([value, text], position) => (
          <option key={value} value={position}>
            {text}
          </option>
        ))}
      </CrSegmented>
      <CrBackground variant="aurora" style={backdrop}>
        <CrWeather condition={condition} style={{ width: 'min(100%, 320px)', padding: '24px 24px 52px' }}>
          <CrHeading level={3}>Lyon</CrHeading>
          <CrText>Jeudi 12 novembre</CrText>
          <CrText size="l"><strong>14°</strong></CrText>
          <CrText size="l">{label}</CrText>
          <CrDescriptionList>
            <CrDescriptionItem label="Humidité">82 %</CrDescriptionItem>
            <CrDescriptionItem label="Vent">12 km/h</CrDescriptionItem>
          </CrDescriptionList>
        </CrWeather>
      </CrBackground>
    </CrBox>
  );
}
