'use client';

import { useState } from 'react';
import { CrButton, CrDateTime } from '@cristal-ui/react';
import { sent } from './delivery';

/** Date et heure (spec 019) : ouvert de 9 h à 19 h, sauf le dimanche, à partir du 12 janvier 2027 à 14 h ; tests date-time. */
export function Appointment({ lang, label }: { lang: string; label: string }) {
  const [signals, setSignals] = useState<string[]>([]);
  const [result, setResult] = useState('');
  const note = (name: string) => (event: CustomEvent<string>) => setSignals((all) => [...all, `${name} ${event.detail}`.trim()]);
  return (
    <form
      lang={lang}
      data-testid={`appointment-${lang}`}
      onSubmit={(event) => {
        event.preventDefault();
        setResult(sent(event.currentTarget));
      }}
      style={{ display: 'grid', gap: 16 }}
    >
      <CrDateTime data-testid={lang === 'fr' ? 'moment' : undefined} label={label} name="rdv" min="2027-01-12T14:00" minTime="09:00" maxTime="19:00" unavailable="sunday" onCrInput={note('input')} onCrChange={note('change')} />
      <CrButton type="submit">OK</CrButton>
      <output data-testid="signals">{signals.join(', ')}</output>
      <output data-testid="moment-sent">{result}</output>
    </form>
  );
}
