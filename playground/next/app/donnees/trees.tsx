'use client';

import { useState } from 'react';
import { CrButton, CrInput, CrText, CrTree, CrTreeItem } from '@cristal-ui/react';
import { catalog } from './catalog';

const RAYONS = Array.from({ length: 5 }, (_, rayon) => (
  <CrTreeItem key={rayon} label={`Rayon ${rayon + 1}`} value={`r${rayon}`}>
    {Array.from({ length: 99 }, (_, item) => (
      <CrTreeItem key={item} label={`Article ${rayon + 1}.${item + 1}`} value={`r${rayon}-${item}`} />
    ))}
  </CrTreeItem>
));

/** Arborescences (spec 016, US3) : tests tree, tree-select, data-a11y. */
export function Trees() {
  const [single, setSingle] = useState<string>();
  const [last, setLast] = useState('');
  const [many, setMany] = useState<string[]>([]);
  return (
    <section style={{ display: 'grid', gap: 16 }}>
      <CrInput data-testid="tree-before" label="Avant l'arbre" />
      <CrTree data-testid="tree" label="Catégories" value={single} onCrChange={(event) => (setSingle(event.detail as string), setLast(String(event.detail)))}>
        {catalog()}
      </CrTree>
      <CrInput data-testid="tree-after" label="Après l'arbre" />
      <CrText data-testid="tree-value">{last}</CrText>
      <CrButton data-testid="tree-set" variant="secondary" onClick={() => setSingle('screens')}>
        Choisir Écrans par le code
      </CrButton>
      <CrTree data-testid="tree-multiple" label="Filtre des catégories" selection="multiple" value={many} onCrChange={(event) => setMany(event.detail as string[])}>
        {catalog()}
      </CrTree>
      <CrText data-testid="tree-multiple-value">{many.join(', ')}</CrText>
      <CrTree data-testid="tree-empty" label="Catégories vides" />
      <CrTree data-testid="tree-en" lang="en" label="Categories" />
      <CrTree data-testid="tree-large" label="Grand catalogue">
        {RAYONS}
      </CrTree>
      {/* @ts-expect-error label manquant exprès : l'arbre doit avertir en console. */}
      <CrTree data-testid="tree-unnamed">
        <CrTreeItem label="Seul" value="alone" />
      </CrTree>
    </section>
  );
}
