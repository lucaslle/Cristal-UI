'use client';

import { useRef, useState } from 'react';
import { CrButton, CrStep, CrStepper, CrText } from '@cristal-ui/react';

export default function StepperTimeline() {
  const steps = useRef<HTMLCrStepperElement>(null);
  const [complete, setComplete] = useState(false);
  const next = () => steps.current?.next();

  return (
    <div style={{ width: '100%' }}>
      <CrStepper ref={steps} variant="timeline" label="Order" onCrComplete={() => setComplete(true)}>
        <CrStep label="Cart">
          <CrText>3 items, $128.40</CrText>
          <CrButton size="s" onClick={next}>Continue</CrButton>
        </CrStep>
        <CrStep label="Address">
          <CrText>12 Lilac Lane, Austin, TX 78701</CrText>
          <CrButton size="s" onClick={next}>Continue</CrButton>
        </CrStep>
        <CrStep label="Payment">
          <CrText>Card ending in 4242</CrText>
          <CrButton size="s" onClick={next}>Pay</CrButton>
        </CrStep>
      </CrStepper>
      <CrText role="status">{complete ? 'Order confirmed.' : ''}</CrText>
    </div>
  );
}
