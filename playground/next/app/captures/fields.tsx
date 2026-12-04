'use client';

import type { ReactNode } from 'react';
import {
  CrCardInput,
  CrCheckbox,
  CrDatePicker,
  CrFileUpload,
  CrInput,
  CrOtp,
  CrQuantity,
  CrRadioGroup,
  CrRating,
  CrSearch,
  CrSegmented,
  CrSelect,
  CrSlider,
  CrSwitch,
  CrTagInput,
  CrTextarea,
} from '@cristal-ui/react';
import { Frame } from './frame';

type Size = 's' | 'm' | 'l';

/** Les 16 champs de formulaire, avec une valeur fixe : chacun est capturé dans les trois tailles. */
const fields: Record<string, (size: Size) => ReactNode> = {
  'cr-input': (size) => <CrInput size={size} label="Ville" value="Lyon" />,
  'cr-textarea': (size) => <CrTextarea size={size} label="Message" value="Livraison avant midi, merci." />,
  'cr-select': (size) => (
    <CrSelect size={size} label="Pays" value="fr">
      <option value="fr">France</option>
      <option value="be">Belgique</option>
      <option value="ch">Suisse</option>
    </CrSelect>
  ),
  'cr-search': (size) => <CrSearch size={size} label="Rechercher un produit" placeholder="Rechercher" recent={['lampe', 'chaise']} />,
  'cr-checkbox': (size) => <CrCheckbox size={size} label="J'accepte les conditions" checked />,
  'cr-switch': (size) => <CrSwitch size={size} label="Livraison express" checked />,
  'cr-radio-group': (size) => (
    <CrRadioGroup size={size} label="Mode de livraison" value="standard">
      <option value="standard">Standard</option>
      <option value="express">Express</option>
    </CrRadioGroup>
  ),
  'cr-segmented': (size) => (
    <CrSegmented size={size} label="Période" value="week">
      <option value="day">Jour</option>
      <option value="week">Semaine</option>
      <option value="month">Mois</option>
    </CrSegmented>
  ),
  'cr-slider': (size) => <CrSlider size={size} label="Volume" value={40} />,
  'cr-rating': (size) => <CrRating size={size} label="Votre avis" value={3} />,
  'cr-quantity': (size) => <CrQuantity size={size} label="Quantité" value={2} />,
  'cr-otp': (size) => <CrOtp size={size} label="Code reçu par SMS" />,
  'cr-date-picker': (size) => <CrDatePicker size={size} label="Date de livraison" value="2026-06-15" />,
  'cr-file-upload': (size) => <CrFileUpload size={size} label="Justificatifs" />,
  'cr-tag-input': (size) => <CrTagInput size={size} label="Étiquettes" values={['bio', 'local']} />,
  'cr-card-input': (size) => <CrCardInput size={size} label="Carte bancaire" />,
};

export function Fields() {
  return Object.entries(fields).flatMap(([tag, render]) =>
    (['s', 'm', 'l'] as const).map((size) => (
      <Frame key={`${tag}--${size}`} name={`${tag}--${size}`}>
        {render(size)}
      </Frame>
    )),
  );
}
