// Versions publiées pour la page « Nouveautés » : les trois journaux fusionnés, datés par la fusion sur main qui les a écrits,
// et la page de doc de chaque balise. Sans historique git (clone superficiel), la doc se construit sans les dates.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeChangelogs } from '../../scripts/changelog.mjs';

const docs = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(docs, '..');
const out = join(docs, 'generated/changelog.json');
const read = (name) => readFileSync(join(root, `packages/${name}/CHANGELOG.md`), 'utf8');

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
// Dans un clone superficiel, le seul commit contient déjà tous les titres : il donnerait sa propre date à chaque version.
const shallow = (() => {
  try {
    return git('rev-parse', '--is-shallow-repository') === 'true';
  } catch {
    return true;
  }
})();

const dateOf = (version) => {
  if (shallow) return null;
  try {
    return git('log', '--first-parent', '-m', `-S## ${version}`, '--format=%cs', '--', 'packages/core/CHANGELOG.md').split('\n').at(-1) || null;
  } catch {
    return null;
  }
};

const versions = mergeChangelogs({ core: read('core'), react: read('react'), tokens: read('tokens') }).map((version) => ({ ...version, date: dateOf(version.version) }));
const undated = versions.filter(({ date }) => !date).map(({ version }) => version);
if (undated.length) console.warn(`Nouveautés : date introuvable dans l'historique git pour ${undated.join(', ')} (clone superficiel ?).`);

const pages = join(docs, 'content/docs/composants');
const components = {};
for (const file of readdirSync(pages).filter((name) => name.endsWith('.mdx') && !name.endsWith('.fr.mdx'))) {
  for (const [, tag] of readFileSync(join(pages, file), 'utf8').matchAll(/<ApiReference tag="(cr-[a-z-]+)"/g)) components[tag] ??= file.replace(/\.mdx$/, '');
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({ versions, components }, null, 2)}\n`);
console.log(`Nouveautés : ${versions.length} versions, ${versions.reduce((sum, { changes }) => sum + changes.length, 0)} changements.`);
