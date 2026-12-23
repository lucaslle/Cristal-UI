'use client';

import {
  CrButton,
  CrCardInput,
  CrCheckbox,
  CrDatePicker,
  CrDateTime,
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

/** Les 16 champs, obligatoires et vides : chacun porte data-testid égal à sa balise. */
export function Fields() {
  return (
    <form data-testid="states-form" onSubmit={(event) => event.preventDefault()} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
      <CrInput data-testid="cr-input" label="Ville" name="city" required />
      <CrTextarea data-testid="cr-textarea" label="Message" name="message" required />
      <CrSelect data-testid="cr-select" label="Pays" name="country" placeholder="Choisir" required>
        <option value="fr">France</option>
        <option value="be">Belgique</option>
      </CrSelect>
      <CrSearch data-testid="cr-search" label="Recherche" name="q" required />
      <CrCheckbox data-testid="cr-checkbox" label="Conditions" name="terms" required />
      <CrSwitch data-testid="cr-switch" label="Rappel" name="reminder" required />
      <CrRadioGroup data-testid="cr-radio-group" label="Livraison" name="delivery" required>
        <option value="standard">Standard</option>
        <option value="express">Express</option>
      </CrRadioGroup>
      <CrSegmented data-testid="cr-segmented" label="Période" name="period" required>
        <option value="day">Jour</option>
        <option value="week">Semaine</option>
      </CrSegmented>
      <CrSlider data-testid="cr-slider" label="Volume" name="volume" required />
      <CrRating data-testid="cr-rating" label="Avis" name="rating" required />
      <CrQuantity data-testid="cr-quantity" label="Quantité" name="quantity" required />
      <CrOtp data-testid="cr-otp" label="Code" name="code" required />
      <CrDatePicker data-testid="cr-date-picker" label="Date" name="date" required />
      <CrDateTime data-testid="cr-date-time" label="Rendez-vous" name="moment" required />
      <CrFileUpload data-testid="cr-file-upload" label="Fichiers" name="files" required />
      <CrTagInput data-testid="cr-tag-input" label="Étiquettes" name="tags" required />
      <CrCardInput data-testid="cr-card-input" label="Carte bancaire" name="card" required />
      <div style={{ display: 'flex', gap: 8 }}>
        <CrButton type="submit" data-testid="states-submit">
          Envoyer
        </CrButton>
        <CrButton type="reset" variant="secondary" data-testid="states-reset">
          Réinitialiser
        </CrButton>
      </div>
    </form>
  );
}
