'use client';

import { useState } from 'react';
import { CrButton, CrDatePicker, CrDateRange } from '@cristal-ui/react';

export const sent = (form: HTMLFormElement) => JSON.stringify([...new FormData(form).entries()]);

const CLOSED = 'saturday sunday 2026-12-25';

/** Jours indisponibles (spec 019) : ni week-end ni 25 décembre ; tests date-unavailable. */
export function Delivery() {
  const [result, setResult] = useState('');
  return (
    <section style={{ display: 'grid', gap: 16 }}>
      <form
        data-testid="delivery-form"
        onSubmit={(event) => {
          event.preventDefault();
          setResult(sent(event.currentTarget));
        }}
        style={{ display: 'grid', gap: 16 }}
      >
        <CrDatePicker data-testid="delivery" label="Date de livraison" name="livraison" value="2026-12-18" unavailable={CLOSED} />
        <CrDateRange data-testid="closed-range" label="Période de location" name="location" unavailable={CLOSED}>
          <option value="2026-12-14/2026-12-18">Semaine du 14</option>
          <option value="2026-12-14/2026-12-19">Jusqu'au samedi</option>
        </CrDateRange>
        <CrButton type="submit">Livrer</CrButton>
      </form>
      <p>
        Envoyé : <output data-testid="delivery-sent">{result}</output>
      </p>
      <div lang="en">
        <CrDatePicker data-testid="delivery-en" label="Delivery date" name="delivery-en" unavailable={CLOSED} />
      </div>
    </section>
  );
}
