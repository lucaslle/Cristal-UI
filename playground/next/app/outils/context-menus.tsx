'use client';

import { useState } from 'react';
import { CrContextMenu, CrInput } from '@cristal-ui/react';

const ROWS = ['ligne 1', 'ligne 2', 'ligne 3', 'ligne 4', 'ligne 5'];
const row = { padding: 'var(--cr-spacing-sm)', borderBottom: '1px solid var(--cr-color-border)' };

/** Menus contextuels (spec 015) : tests context-menu, tools-a11y. */
export function ContextMenus() {
  const [picked, setPicked] = useState('');
  const [clicked, setClicked] = useState('');
  const onSelect = (event: CustomEvent<{ value: string; origin: HTMLElement }>) => setPicked(`${event.detail.value} · ${event.detail.origin.dataset.row ?? event.detail.origin.localName}`);
  return (
    <section style={{ display: 'grid', gap: 16 }}>
      <CrContextMenu data-testid="zone" label="Actions de la commande" onCrSelect={onSelect}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {ROWS.map((name) => (
            <li key={name} data-testid={name} data-row={name} tabIndex={0} style={row} onClick={() => setClicked(name)}>
              Commande, <span>{name}</span>
            </li>
          ))}
        </ul>
        <CrInput data-testid="zone-input" label="Note sur la commande" />
        <CrContextMenu data-testid="inner-zone" label="Actions du commentaire" onCrSelect={onSelect}>
          <p data-testid="comment" data-row="commentaire" tabIndex={0}>
            Commentaire du client
          </p>
          <option value="reply">Répondre</option>
          <option value="hide">Masquer</option>
        </CrContextMenu>
        <option value="open">Ouvrir</option>
        <option value="duplicate">Dupliquer</option>
        <option value="archive" disabled>
          Archiver
        </option>
        <option value="delete">Supprimer</option>
      </CrContextMenu>
      <p>
        Action : <output data-testid="picked">{picked}</output> ; clic : <output data-testid="clicked">{clicked}</output>
      </p>
      <CrContextMenu data-testid="zone-text" label="Actions du texte">
        <p>Un texte sans élément focalisable.</p>
        <option value="copy">Copier</option>
      </CrContextMenu>
      <div lang="en">
        <CrContextMenu data-testid="zone-en" label="Order actions" onCrSelect={onSelect}>
          <p data-testid="row-en" data-row="row en" tabIndex={0}>
            Order, row en
          </p>
          <option value="open">Open</option>
          <option value="delete">Delete</option>
        </CrContextMenu>
      </div>
    </section>
  );
}
