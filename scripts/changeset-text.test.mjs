import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitLanguages } from './changeset-text.mjs';

test('a text without marker is English, as the entries published before bilingual changesets', () => {
  assert.deepEqual(splitLanguages('Add cr-button with `primary` variant.\n\n- one\n- two'), {
    en: 'Add cr-button with `primary` variant.\n\n- one\n- two',
    action: {},
  });
});

test('the French and English blocks are split, without their markers nor the blank lines around', () => {
  const text = '<!-- fr -->\nNavigation d\'application.\n\n- `cr-sidebar` : barre latérale.\n\n<!-- en -->\nApp navigation.\n\n- `cr-sidebar`: a sidebar.\n';
  assert.deepEqual(splitLanguages(text), {
    fr: "Navigation d'application.\n\n- `cr-sidebar` : barre latérale.",
    en: 'App navigation.\n\n- `cr-sidebar`: a sidebar.',
    action: {},
  });
});

test('the instruction quotes go to action, without their label, and may span several lines', () => {
  const text = [
    '<!-- fr -->',
    'Avatar.',
    '',
    '> **À faire :** lisez le nom accessible',
    '> au lieu de `textContent`.',
    '',
    '<!-- en -->',
    'Avatar.',
    '',
    '> **To do:** read the [accessible name](https://example.com) instead.',
  ].join('\n');
  assert.deepEqual(splitLanguages(text), {
    fr: 'Avatar.',
    en: 'Avatar.',
    action: { fr: 'lisez le nom accessible\nau lieu de `textContent`.', en: 'read the [accessible name](https://example.com) instead.' },
  });
});

test('a French label typed with a non-breaking space is read too, and an unmarked text keeps its English instruction', () => {
  assert.deepEqual(splitLanguages('<!-- fr -->\nTexte.\n\n> **À faire :** changer.').action, { fr: 'changer.' });
  assert.deepEqual(splitLanguages('Text.\n\n> **To do:** change.'), { en: 'Text.', action: { en: 'change.' } });
});

test('an empty block gives no text in that language', () => {
  assert.deepEqual(splitLanguages('<!-- fr -->\nTexte.\n\n<!-- en -->\n\n'), { fr: 'Texte.', action: {} });
});

const changeset = (bump, body) => `---\n'@cristal-ui/core': ${bump}\n'@cristal-ui/react': ${bump}\n---\n\n${body}\n`;
const FR = '<!-- fr -->\nAjout de `cr-link`.';
const EN = '<!-- en -->\nAdds `cr-link`.';

test('a changeset with both languages has no problem; one language only names the missing one', async () => {
  const { changesetProblems } = await import('./changeset-text.mjs');
  assert.deepEqual(changesetProblems('.changeset/a.md', changeset('minor', `${FR}\n\n${EN}`)), []);
  assert.deepEqual(changesetProblems('.changeset/a.md', changeset('minor', FR)), ['.changeset/a.md : texte anglais manquant (<!-- en -->).']);
  assert.deepEqual(changesetProblems('.changeset/a.md', changeset('minor', EN)), ['.changeset/a.md : texte français manquant (<!-- fr -->).']);
  // Sans marqueur, un texte français n'est pas pris pour de l'anglais.
  assert.deepEqual(changesetProblems('.changeset/a.md', changeset('patch', 'Correction du focus.')), [
    '.changeset/a.md : texte français manquant (<!-- fr -->).',
    '.changeset/a.md : texte anglais manquant (<!-- en -->).',
  ]);
});

test('an instruction needs its translation, and a major version needs an instruction in both languages', async () => {
  const { changesetProblems } = await import('./changeset-text.mjs');
  const frAction = `${FR}\n\n> **À faire :** renommez \`href\`.`;
  const enAction = `${EN}\n\n> **To do:** rename \`href\`.`;
  assert.deepEqual(changesetProblems('b.md', changeset('minor', `${frAction}\n\n${EN}`)), ['b.md : consigne « À faire » sans sa traduction (To do).']);
  assert.deepEqual(changesetProblems('b.md', changeset('minor', `${FR}\n\n${enAction}`)), ['b.md : consigne « To do » sans sa traduction (À faire).']);
  assert.deepEqual(changesetProblems('b.md', changeset('major', `${FR}\n\n${EN}`)), ['b.md : une version majeure demande une consigne dans les deux langues.']);
  assert.deepEqual(changesetProblems('b.md', changeset('major', `${frAction}\n\n${enAction}`)), []);
});
