'use client';

import { useState } from 'react';
import { CrButton, CrColorPicker } from '@cristal-ui/react';

const PALETTE = '#0f766e, #1d4ed8, #7c3aed, #be123c, #b45309, #334155';

/** Sélecteur de couleur (spec 017, US3) : tests color-picker, advanced-a11y. */
export function Colors() {
  // Valeur tenue par la page : le composant React redonne ses props à chaque rendu.
  const [color, setColor] = useState('#0f766e');
  const [input, setInput] = useState('');
  const [change, setChange] = useState('');
  const [data, setData] = useState('');
  return (
    <section style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <form
        data-testid="color-form"
        style={{ display: 'grid', gap: 16, justifyItems: 'start' }}
        onSubmit={(event) => {
          event.preventDefault();
          setData([...new FormData(event.currentTarget)].map(([key, value]) => `${key}=${value}`).join('&'));
        }}
      >
        <CrColorPicker
          data-testid="color"
          label="Couleur principale"
          name="primary"
          value={color}
          swatches={PALETTE}
          contrastWith="#ffffff"
          required
          onCrInput={(event) => (setColor(event.detail), setInput(event.detail))}
          onCrChange={(event) => setChange(event.detail)}
        />
        <CrButton type="submit">Enregistrer le thème</CrButton>
      </form>
      <p data-testid="color-input">{input}</p>
      <p data-testid="color-change">{change}</p>
      <p data-testid="color-data">{data}</p>
      <CrButton data-testid="color-set" variant="secondary" onClick={() => setColor('#1d4ed8')}>
        Poser le bleu
      </CrButton>
      <CrColorPicker data-testid="color-bad-ref" label="Référence invalide" value="#0f766e" contrastWith="blanc" />
      <CrColorPicker data-testid="color-readonly" label="Lecture seule" value="#be123c" readonly />
      <CrColorPicker data-testid="color-disabled" label="Désactivé" value="#334155" disabled />
      <CrColorPicker data-testid="color-small" label="Petite taille" value="#b45309" size="s" />
      <div lang="en">
        <CrColorPicker data-testid="color-en" label="Brand color" value="#1d4ed8" />
      </div>
    </section>
  );
}
