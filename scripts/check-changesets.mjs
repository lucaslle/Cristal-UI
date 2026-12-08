// Chaque changeset en attente est écrit en français puis en anglais (specs/012-page-nouveautes/contracts/changeset-bilingue.md).
import { readFileSync, readdirSync } from 'node:fs';
import { changesetProblems } from './changeset-text.mjs';

const files = readdirSync('.changeset').filter((name) => name.endsWith('.md') && name !== 'README.md');
const problems = files.flatMap((name) => changesetProblems(`.changeset/${name}`, readFileSync(`.changeset/${name}`, 'utf8')));
for (const problem of problems) console.error(problem);
if (problems.length) console.error('Format attendu : README.md, section « Changesets ».');
process.exitCode = problems.length ? 1 : 0;
