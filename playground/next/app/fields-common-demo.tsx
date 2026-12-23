'use client';

import {
  CrButton,
  CrCardInput,
  CrCheckbox,
  CrDatePicker,
  CrDateTime,
  CrDateRange,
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
  CrTimePicker,
} from '@cristal-ui/react';

/** Les 19 champs de formulaire réunis, pour vérifier leurs réglages communs (aide, erreur, taille, événements, lecture seule…). */
export function FieldsCommonDemo() {
  return (
    <form data-testid="fields-form" onSubmit={(event) => event.preventDefault()} style={{ display: 'grid', gap: 16, maxWidth: 480 }}>
      <CrInput label="Nom complet" name="f-input" />
      <CrTextarea label="Commentaire" name="f-textarea" />
      <CrSelect label="Pays" name="f-select" placeholder="Choisir un pays">
        <option value="fr">France</option>
        <option value="be">Belgique</option>
      </CrSelect>
      <CrCheckbox label="J'accepte les conditions" name="f-checkbox" />
      <CrSwitch label="Recevoir la lettre d'information" name="f-switch" />
      <CrRadioGroup label="Livraison" name="f-radio">
        <option value="standard">Standard</option>
        <option value="express">Express</option>
      </CrRadioGroup>
      <CrSlider label="Budget" name="f-slider" value={50} />
      <CrRating label="Satisfaction" name="f-rating" />
      <CrQuantity label="Exemplaires" name="f-quantity" value={1} max={9} />
      <CrOtp label="Code reçu" name="f-otp" length={4} />
      <CrDatePicker label="Date de retrait" name="f-date" />
      <CrDateRange label="Période de location" name="f-periode" />
      <CrTimePicker label="Heure de rendez-vous" name="f-heure" />
      <CrDateTime label="Rendez-vous" name="f-moment" />
      <CrFileUpload label="Pièce jointe" name="f-file" />
      <CrTagInput label="Mots-clés" name="f-tags" />
      <CrCardInput label="Carte de paiement" name="f-card" />
      <CrSearch label="Recherche dans le catalogue" name="f-search" />
      <CrSegmented label="Format" name="f-segmented" value="pdf">
        <option value="pdf">PDF</option>
        <option value="csv">CSV</option>
      </CrSegmented>
      <CrButton type="submit">Envoyer</CrButton>
    </form>
  );
}
