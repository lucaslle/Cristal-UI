'use client';

import { useEffect, useRef, useState } from 'react';
import { CrButton, CrErrorSummary, CrField, CrFieldset, CrInput } from '@cristal-ui/react';

/** Champs Cristal, contrôles natifs et un contrôle d'une autre bibliothèque (simulé), habillés, groupés et récapitulés. */
export function GenericFormDemo() {
  const summary = useRef<HTMLCrErrorSummaryElement>(null);
  const [hint, setHint] = useState('Utilisée sur la fiche produit.');
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(0);
  const [addressOff, setAddressOff] = useState(false);

  const fromServer = () => setServerErrors({ name: 'Ce nom est déjà pris.', birth: 'La date de naissance est incomplète.' });

  // Une fois les erreurs du serveur posées sur les champs, le récapitulatif les présente.
  useEffect(() => {
    if (Object.keys(serverErrors).length) summary.current?.show();
  }, [serverErrors]);

  return (
    <>
      <form
        data-testid="generic-form"
        noValidate={false}
        onSubmit={(event) => (event.preventDefault(), setSent((count) => count + 1))}
        style={{ display: 'grid', gap: 16, maxWidth: 520 }}
      >
        <CrErrorSummary ref={summary} />
        <CrInput label="Nom" name="name" required error={serverErrors.name} />
        <CrField label="Couleur principale" hint={hint} required data-testid="color-field">
          <input type="color" name="color" />
        </CrField>
        <CrField label="J'accepte les conditions" required data-testid="terms-field">
          <input type="checkbox" name="terms" />
        </CrField>
        <CrField label="Description" hint="Texte affiché sous le produit." data-testid="third-party-field">
          <div role="textbox" contentEditable tabIndex={0} aria-multiline="true" style={{ minHeight: 40, border: '1px solid var(--cr-color-border)', borderRadius: 'var(--cr-radius-m)', padding: 8 }} />
        </CrField>
        <CrFieldset label="Date de naissance" hint="Jour, mois, année." error={serverErrors.birth} data-testid="birth-group">
          <CrInput label="Jour" name="day" />
          <CrInput label="Mois" name="month" />
          <CrInput label="Année" name="year" />
        </CrFieldset>
        <CrFieldset label="Adresse" disabled={addressOff} data-testid="address-group">
          <CrInput label="Ville" name="city" />
          <input aria-label="Rue" name="street" defaultValue="1 rue des Lilas" />
        </CrFieldset>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <CrButton type="submit">Créer le compte</CrButton>
          <CrButton type="reset" variant="secondary">Réinitialiser</CrButton>
          <CrButton variant="outline" data-testid="server" onClick={fromServer}>Erreurs du serveur</CrButton>
          <CrButton variant="outline" data-testid="hint" onClick={() => setHint('Couleur du bandeau et des boutons.')}>Changer l'aide</CrButton>
          <CrButton variant="outline" data-testid="address-toggle" onClick={() => setAddressOff((off) => !off)}>Désactiver l'adresse</CrButton>
        </div>
        <output data-testid="sent">{sent}</output>
      </form>
      <form data-testid="plain-form" onSubmit={(event) => event.preventDefault()} style={{ display: 'grid', gap: 16, maxWidth: 520, marginTop: 32 }}>
        <CrInput label="Prénom" name="first" required />
        <CrInput label="E-mail" name="email" required />
        <CrButton type="submit">Envoyer</CrButton>
      </form>
    </>
  );
}
