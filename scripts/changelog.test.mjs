import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compareVersions, mergeChangelogs, parseChangelog } from './changelog.mjs';

const journal = (name) => readFileSync(new URL(`../packages/${name}/CHANGELOG.md`, import.meta.url), 'utf8');
const real = () => mergeChangelogs({ core: journal('core'), react: journal('react'), tokens: journal('tokens') });

test('the published journals give 2 versions and 54 distinct changes, without dependency lines', () => {
  const versions = real();
  assert.deepEqual(versions.map(({ version }) => version), ['0.1.1', '0.1.0']);
  const changes = versions.flatMap(({ changes }) => changes);
  assert.equal(changes.length, 54);
  assert.equal(new Set(changes.map(({ id }) => id)).size, 54);
  assert.ok(changes.every(({ text }) => !/Updated dependencies|@cristal-ui\/\w+@/.test(text.en)));
});

test('a change lists the journals that contain it, and the versions keep their type and sections', () => {
  const [patch, minor] = real();
  const find = (id) => [...patch.changes, ...minor.changes].find((change) => change.id === id);
  assert.deepEqual(find('fa28e2d').packages, ['core']);
  assert.deepEqual(find('0b8113e').packages, ['core', 'react', 'tokens']);
  assert.equal(patch.type, 'patch');
  assert.ok(patch.changes.every(({ section }) => section === 'fix'));
  assert.equal(minor.type, 'minor');
  // 0.1.0 compte 51 nouveautés et 2 corrections (rubrique Patch Changes du core et de React).
  assert.deepEqual(['feature', 'fix'].map((name) => minor.changes.filter(({ section }) => section === name).length), [51, 2]);
});

test('an entry on several lines loses the two-space indent, and its list stays a list', () => {
  const [version] = parseChangelog(journal('core'));
  const toggle = parseChangelog(journal('core'))[1].entries.find(({ id }) => id === '908064c');
  assert.equal(version.version, '0.1.1');
  assert.match(toggle.markdown, /\n\nvariant chooses the shape/);
});

const built = `# @cristal-ui/core

## 1.0.0

### Major Changes

- aaaaaaa: <!-- fr -->
  Retrait de \`foo\`.

  > **À faire :** utilisez \`bar\`.

  <!-- en -->
  \`foo\` removed.

  > **To do:** use \`bar\`.

### Minor Changes

- bbbbbbb: Adds \`baz\`.

  > **To do:** rename \`qux\`.

- ccccccc: Adds \`quux\`.

### Patch Changes

- Updated dependencies [aaaaaaa]
  - @cristal-ui/tokens@1.0.0
`;

test('a major entry, or a minor one with an instruction, goes under the actions; a major version is typed so', () => {
  const [version] = mergeChangelogs({ core: built, react: '', tokens: '' });
  assert.equal(version.type, 'major');
  assert.deepEqual(version.changes.map(({ id, section }) => [id, section]), [['aaaaaaa', 'action'], ['bbbbbbb', 'action'], ['ccccccc', 'feature']]);
  assert.deepEqual(version.changes[0].text, { fr: 'Retrait de `foo`.', en: '`foo` removed.' });
  assert.deepEqual(version.changes[0].action, { fr: 'utilisez `bar`.', en: 'use `bar`.' });
});

test('versions compare number by number', () => {
  assert.ok(compareVersions('0.10.0', '0.9.0') > 0);
  assert.ok(compareVersions('1.0.0', '1.0.0') === 0);
  assert.ok(compareVersions('0.1.1', '0.2.0') < 0);
});
