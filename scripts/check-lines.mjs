// Constitution, principe III : un fichier source écrit à la main fait moins de 200 lignes.
// Vérifie les fichiers versionnés des paquets et de la doc ; ignore les fichiers générés et le playground.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const LIMIT = 200;
const checked = /^(packages\/[^/]+\/(src|scripts)|docs\/(components|lib|demos|scripts))\/.+\.(ts|tsx|css|mjs)$/;
const generated = /(^|\/)generated\/|\/components\.d\.ts$/;

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => checked.test(file) && !generated.test(file));
const long = files
  .map((file) => ({ file, lines: readFileSync(file, 'utf8').replace(/\n$/, '').split('\n').length }))
  .filter(({ lines }) => lines >= LIMIT);

for (const { file, lines } of long) console.error(`${file} : ${lines} lignes (limite : ${LIMIT - 1})`);
console.log(long.length ? `${long.length} fichier(s) à découper.` : `${files.length} fichiers sous ${LIMIT} lignes.`);
process.exitCode = long.length ? 1 : 0;
