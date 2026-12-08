'use client';

import { useRef, useState } from 'react';
import { CrButton, CrStep, CrStepper, CrText } from '@cristal-ui/react';

export default function StepperTimeline() {
  const steps = useRef<HTMLCrStepperElement>(null);
  const [complete, setComplete] = useState(false);
  const next = () => steps.current?.next();

  return (
    <div style={{ width: '100%' }}>
      <CrStepper ref={steps} variant="timeline" label="Commande" onCrComplete={() => setComplete(true)}>
        <CrStep label="Panier">
          <CrText>3 articles, 128,40 €</CrText>
          <CrButton size="s" onClick={next}>Continuer</CrButton>
        </CrStep>
        <CrStep label="Adresse">
          <CrText>12 rue des Lilas, 69001 Lyon</CrText>
          <CrButton size="s" onClick={next}>Continuer</CrButton>
        </CrStep>
        <CrStep label="Paiement">
          <CrText>Carte se terminant par 4242</CrText>
          <CrButton size="s" onClick={next}>Payer</CrButton>
        </CrStep>
      </CrStepper>
      <CrText role="status">{complete ? 'Commande validée.' : ''}</CrText>
    </div>
  );
}
