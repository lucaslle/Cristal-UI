'use client';

import { CrBox, CrField } from '@cristal-ui/react';

export default function FieldGeneric() {
  return (
    <CrBox display="flex" direction="column" gap="lg">
      <CrField label="Couleur principale" hint="Utilisée sur la fiche produit." required>
        <input type="color" name="color" defaultValue="#2f5bea" />
      </CrField>
      {/* Un éditeur d'une autre bibliothèque, simulé ici par une zone modifiable. */}
      <CrField label="Description" hint="Affichée sous le produit." error="Ajoutez au moins une phrase.">
        <div role="textbox" contentEditable tabIndex={0} aria-multiline="true" style={{ minHeight: 64, padding: 8, border: '1px solid var(--cr-color-border)', borderRadius: 'var(--cr-radius-m)' }} />
      </CrField>
    </CrBox>
  );
}
