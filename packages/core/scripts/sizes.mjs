// Poids compressé (gzip) de chaque composant importé seul, comparé aux seuils versionnés de size-limits.json.
// node scripts/sizes.mjs [--update] [--json mesures.json] [--report rapport.md] [--baseline mesures-de-main.json]
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const MARGIN = 1.1;
const gzip = (text) => gzipSync(text, { level: 9 }).length;

/** Les fichiers voisins qu'un module de dist/components importe statiquement. */
export const importsOf = (code) => [...code.matchAll(/(?:from|import)\s*["']\.\/([^"']+\.js)["']/g)].map((match) => match[1]);

/** Le fichier d'entrée et tout ce qu'il importe, de proche en proche, chaque fichier une seule fois. */
export const closure = (entry, read) => {
  const seen = new Set();
  const visit = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    importsOf(read(file)).forEach(visit);
  };
  visit(entry);
  return seen;
};

/**
 * Chaque fichier est compressé à part puis additionné : un peu plus que dans un bundle unique, mais stable.
 * `tokensDir` contient tokens.css et tokens-dark.css.
 */
export const measure = (componentsDir, tokensDir) => {
  const cache = new Map();
  const read = (file) => {
    if (!cache.has(file)) cache.set(file, readFileSync(join(componentsDir, file), 'utf8'));
    return cache.get(file);
  };
  const sizes = new Map();
  const sizeOf = (file) => {
    if (!sizes.has(file)) sizes.set(file, gzip(read(file)));
    return sizes.get(file);
  };
  const files = readdirSync(componentsDir).filter((file) => file.endsWith('.js'));
  const components = {};
  for (const file of files.filter((name) => name.startsWith('cr-')).sort()) {
    components[file.slice(0, -3)] = [...closure(file, read)].reduce((sum, name) => sum + sizeOf(name), 0);
  }
  const total = files.reduce((sum, file) => sum + sizeOf(file), 0);
  const tokens = ['tokens.css', 'tokens-dark.css'].reduce((sum, file) => sum + gzip(readFileSync(join(tokensDir, file), 'utf8')), 0);
  return { components, total, tokens };
};

const entries = (measures) => ({ total: measures.total, tokens: measures.tokens, ...measures.components });

/** Une ligne par mesure : `over` au-dessus du seuil, `missing` sans seuil, sinon `ok`. */
export const check = (measures, limits) =>
  Object.entries(entries(measures)).map(([name, size]) => ({
    name,
    size,
    limit: limits[name],
    state: limits[name] === undefined ? 'missing' : size > limits[name] ? 'over' : 'ok',
  }));

/** Ajoute le seuil des mesures qui n'en ont pas (poids + 10 %, à la centaine supérieure), sans toucher aux autres. */
export const withMissing = (measures, limits) => {
  const next = { ...limits };
  for (const [name, size] of Object.entries(entries(measures))) next[name] ??= Math.ceil((size * MARGIN) / 100) * 100;
  return next;
};

const kb = (bytes) => `${(bytes / 1000).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ko`;
const signed = (bytes) => (bytes === 0 ? '=' : `${bytes > 0 ? '+' : '−'}${kb(Math.abs(bytes))}`);
const STATE = { ok: '✅', over: '❌ dépasse', missing: '❌ sans seuil' };

/** Rapport Markdown : d'abord ce qui échoue ou bouge, puis, repliées, les mesures inchangées. */
export const report = (measures, limits, baseline) => {
  const base = baseline && entries(baseline);
  const rows = check(measures, limits).map((row) => ({ ...row, diff: base?.[row.name] === undefined ? undefined : row.size - base[row.name] }));
  const line = (row) => `| \`${row.name}\` | ${kb(row.size)} | ${row.diff === undefined ? '—' : signed(row.diff)} | ${row.limit === undefined ? '—' : kb(row.limit)} | ${STATE[row.state]} |`;
  const head = ['| Mesure | Poids | Écart avec `main` | Seuil | État |', '|---|---|---|---|---|'];
  const moved = rows.filter((row) => row.state !== 'ok' || row.diff !== 0);
  const still = rows.filter((row) => !moved.includes(row));
  return [
    '### Poids compressé des composants',
    '',
    ...(moved.length ? [...head, ...moved.map(line)] : ['Aucun poids ne change.']),
    ...(still.length ? ['', `<details><summary>${still.length} mesures sans changement</summary>`, '', ...head, ...still.map(line), '', '</details>'] : []),
    '',
  ].join('\n');
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  const limitsFile = join(root, 'size-limits.json');
  const limits = existsSync(limitsFile) ? JSON.parse(readFileSync(limitsFile, 'utf8')) : {};
  const measures = measure(join(root, 'dist/components'), join(root, '../tokens/build'));
  if (process.argv.includes('--update')) {
    const next = withMissing(measures, limits);
    writeFileSync(limitsFile, `${JSON.stringify(next, null, 2)}\n`);
    console.log(`${Object.keys(next).length - Object.keys(limits).length} seuil(s) ajouté(s) dans size-limits.json.`);
  } else {
    const baseline = arg('--baseline') && existsSync(arg('--baseline')) ? JSON.parse(readFileSync(arg('--baseline'), 'utf8')) : undefined;
    const text = report(measures, limits, baseline);
    if (arg('--json')) writeFileSync(arg('--json'), `${JSON.stringify(measures, null, 2)}\n`);
    if (arg('--report')) writeFileSync(arg('--report'), text);
    const failures = check(measures, limits).filter((row) => row.state !== 'ok');
    for (const row of failures) {
      console.error(row.state === 'over' ? `${row.name} : ${kb(row.size)}, au-dessus de son seuil de ${kb(row.limit)}.` : `${row.name} : ${kb(row.size)}, sans seuil (pnpm --filter @cristal-ui/core sizes --update).`);
    }
    console.log(failures.length ? `${failures.length} mesure(s) en échec.` : `${Object.keys(measures.components).length} composants dans leurs seuils.`);
    process.exitCode = failures.length ? 1 : 0;
  }
}
