'use client';

import { useState } from 'react';
import { CrButton, CrDatePicker, CrDateRange, CrTimePicker } from '@cristal-ui/react';
import { Hydrated } from '../hydrated';
import { Appointment } from './appointment';
import { Delivery, sent } from './delivery';
import { Leave } from './leave';

const PRESETS = 'today last-7-days last-30-days this-month last-month';

/** Champs temporels (spec 006) : plage de dates et sélecteur d'heure, en français et en anglais ; tests date-range, time-picker. */
export default function TimeFieldsPage() {
  const [range, setRange] = useState('');
  const [time, setTime] = useState('');
  const [result, setResult] = useState('');
  return (
    <main style={{ display: 'grid', gap: 32, maxWidth: 560 }}>
      <form
        data-testid="time-form"
        onSubmit={(event) => {
          event.preventDefault();
          setResult(sent(event.currentTarget));
        }}
        style={{ display: 'grid', gap: 16 }}
      >
        <CrDateRange data-testid="range" label="Période de commande" name="periode" min="2024-01-01" max="2025-12-31" presets={PRESETS} onCrChange={(event) => setRange(JSON.stringify(event.detail))}>
          <option value="2025-01-08/2025-02-04">Soldes d'hiver</option>
        </CrDateRange>
        <CrTimePicker data-testid="time" label="Heure de retrait" name="retrait" min="09:00" max="19:00" onCrChange={(event) => setTime(event.detail)} />
        <CrDatePicker data-testid="witness" label="Date témoin" name="temoin" />
        <CrButton type="submit">Filtrer</CrButton>
      </form>
      <p>
        Période : <output data-testid="range-value">{range}</output> ; heure : <output data-testid="time-value">{time}</output> ; envoyé :{' '}
        <output data-testid="sent">{result}</output>
      </p>
      <section lang="en" style={{ display: 'grid', gap: 16 }}>
        <CrDateRange data-testid="range-en" label="Order period" name="period-en" presets={PRESETS} />
        <CrTimePicker data-testid="time-en" label="Pickup time" name="time-en" />
        <CrDatePicker data-testid="witness-en" label="Witness date" name="witness-en" />
      </section>
      <Delivery />
      <Appointment lang="fr" label="Rendez-vous" />
      <Appointment lang="en" label="Appointment" />
      <Leave />
      <Hydrated />
    </main>
  );
}
