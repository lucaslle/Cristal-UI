'use client';

import { useState } from 'react';
import { CrBox, CrButton, CrHeading, CrInput, CrSegmented, CrText } from '@cristal-ui/react';

const animations = [
  ['zigzag', 'Zigzag'],
  ['pop', 'Pastille'],
  ['drop', 'Pancarte'],
  ['echo', 'Écho'],
  ['jitter', 'Lettres'],
  ['wobble', 'Gelée'],
] as const;

export default function InputErrorAnimation() {
  const [animation, setAnimation] = useState(0);
  const [sent, setSent] = useState('');

  return (
    <CrBox display="flex" direction="column" gap="xl" align="center">
      <CrSegmented label="Animation de l'erreur" fit value={String(animation)} onCrChange={(event) => setAnimation(Number(event.detail))}>
        {animations.map(([value, label], index) => (
          <option key={value} value={index}>
            {label}
          </option>
        ))}
      </CrSegmented>
      <form
        style={{ display: 'grid', gap: 24, width: 'min(100%, 360px)', boxSizing: 'border-box', padding: 32, borderRadius: 'var(--cr-radius-l)', background: 'var(--cr-color-surface)', boxShadow: 'var(--cr-shadow-m)' }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get('email')));
        }}
      >
        <div>
          <CrHeading level={3}>Créez votre compte</CrHeading>
          <CrText muted>Nous vous enverrons un lien de connexion.</CrText>
        </div>
        <CrInput label="E-mail" name="email" type="email" autocomplete="email" required errorAnimation={animations[animation][0]} onCrInput={() => setSent('')} />
        <CrButton type="submit" fullWidth>
          Continuer
        </CrButton>
        <CrText role="status">
          {sent && `Lien envoyé à ${sent}.`}
        </CrText>
      </form>
    </CrBox>
  );
}
