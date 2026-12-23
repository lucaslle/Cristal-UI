'use client';

import {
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

/**
 * Les 19 champs sans valeur contrôlée par React, pour vérifier la restauration au retour par l'historique :
 * une valeur passée en propriété serait reposée par la page après la restauration, et l'emporterait.
 */
export function FieldsRestoreDemo() {
  return (
    <>
      <form data-testid="fields-form" onSubmit={(event) => event.preventDefault()} style={{ display: 'grid', gap: 16, maxWidth: 480 }}>
        <CrInput label="Nom complet" name="r-input" />
        <CrTextarea label="Commentaire" name="r-textarea" />
        <CrSelect label="Pays" name="r-select" placeholder="Choisir un pays">
          <option value="fr">France</option>
          <option value="be">Belgique</option>
        </CrSelect>
        <CrCheckbox label="J'accepte les conditions" name="r-checkbox" />
        <CrSwitch label="Recevoir la lettre d'information" name="r-switch" />
        <CrRadioGroup label="Livraison" name="r-radio">
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </CrRadioGroup>
        <CrSlider label="Budget" name="r-slider" />
        <CrRating label="Satisfaction" name="r-rating" />
        <CrQuantity label="Exemplaires" name="r-quantity" max={9} />
        <CrOtp label="Code reçu" name="r-otp" length={4} />
        <CrDatePicker label="Date de retrait" name="r-date" />
        <CrDateRange label="Période de location" name="r-periode" />
        <CrTimePicker label="Heure de rendez-vous" name="r-heure" />
        <CrDateTime label="Rendez-vous" name="r-moment" />
        <CrFileUpload label="Pièce jointe" name="r-file" />
        <CrTagInput label="Mots-clés" name="r-tags" />
        <CrCardInput label="Carte de paiement" name="r-card" />
        <CrSearch label="Recherche dans le catalogue" name="r-search" />
        <CrSegmented label="Format" name="r-segmented">
          <option value="pdf">PDF</option>
          <option value="csv">CSV</option>
        </CrSegmented>
      </form>
      <form data-testid="extras" style={{ display: 'grid', gap: 16, maxWidth: 480, marginTop: 32 }}>
        <CrInput label="Mot de passe" name="r-password" type="password" />
        <CrSelect label="Langues parlées" name="r-multi" multiple>
          <option value="fr">Français</option>
          <option value="en">Anglais</option>
          <option value="de">Allemand</option>
        </CrSelect>
        <CrDatePicker label="Delivery date" name="r-date-en" lang="en" />
      </form>
      <a href="/champs/restauration/suite">Étape suivante</a>
    </>
  );
}
