'use client';

import { CrButton, CrCheckbox, CrErrorSummary, CrInput } from '@cristal-ui/react';

export default function ErrorSummaryBasic() {
  return (
    <form onSubmit={(event) => event.preventDefault()} style={{ display: 'grid', gap: 16 }}>
      <CrErrorSummary />
      <CrInput label="Nom" name="name" required />
      <CrInput label="Adresse e-mail" name="email" type="email" required />
      <CrCheckbox label="J'accepte les conditions" name="terms" required />
      <CrButton type="submit">Créer le compte</CrButton>
    </form>
  );
}
