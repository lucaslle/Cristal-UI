'use client';

import { useState } from 'react';
import { CrButton, CrRichText } from '@cristal-ui/react';

const START = '<p>Une tasse en <strong>grès</strong>, faite à la main.</p><ul><li>30 cl</li></ul><p><a href="https://exemple.fr/tasse">Voir la tasse</a></p>';
const DIRTY = '<h2>Titre</h2><img src=x onerror="window.hacked=1"><script>window.hacked=1</script><p>Texte</p>';

/** Éditeur de texte riche (spec 017, US4) : tests rich-text, rich-text-clean, advanced-a11y. */
export function RichTexts() {
  const [html, setHtml] = useState(START);
  const [change, setChange] = useState('');
  const [data, setData] = useState('');
  return (
    <section style={{ display: 'grid', gap: 16, maxWidth: 640 }}>
      <form
        data-testid="rich-form"
        style={{ display: 'grid', gap: 16 }}
        onSubmit={(event) => {
          event.preventDefault();
          setData(String(new FormData(event.currentTarget).get('description')));
        }}
      >
        <CrRichText
          data-testid="rich"
          label="Description du produit"
          hint="Gras, italique, listes et liens."
          name="description"
          value={html}
          required
          onCrInput={(event) => setHtml(event.detail)}
          onCrChange={(event) => setChange(event.detail)}
        />
        <CrButton type="submit" style={{ justifySelf: 'start' }}>
          Enregistrer la fiche
        </CrButton>
      </form>
      <p data-testid="rich-input">{html}</p>
      <p data-testid="rich-change">{change}</p>
      <p data-testid="rich-data">{data}</p>
      <CrRichText data-testid="rich-dirty" label="Valeur sale" value={DIRTY} />
      <CrRichText data-testid="rich-clean" label="Nettoyage" />
      <CrRichText data-testid="rich-readonly" label="Lecture seule" value="<p>Figé</p>" readonly />
      <CrRichText data-testid="rich-disabled" label="Désactivé" value="<p>Éteint</p>" disabled />
      <div lang="en">
        <CrRichText data-testid="rich-en" label="Product description" />
      </div>
    </section>
  );
}
