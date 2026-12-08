'use client';

import { CrHeading, CrText } from '@cristal-ui/react';

export default function HeadingTextBasic() {
  return (
    <div>
      <CrHeading level={2}>Votre commande</CrHeading>
      <CrText>Trois articles, livrés sous 48 heures à l'adresse de facturation.</CrText>
      <CrHeading level={3} size={5}>
        Paiement
      </CrHeading>
      <CrText>Carte bancaire se terminant par 4242.</CrText>
      <CrText size="s" muted>
        Le montant est débité à l'expédition.
      </CrText>
    </div>
  );
}
