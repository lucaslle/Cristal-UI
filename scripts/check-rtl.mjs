// Spec 010 : les styles de core n'utilisent ni gauche ni droite physiques, pour se mettre en miroir en droite à gauche.
// Propriétés logiques (inline-start, inline-end) à la place ; une exception se justifie dans EXCEPTIONS.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/** Fichier → raison : ses déclarations physiques sont voulues. */
const EXCEPTIONS = {
  'packages/core/src/components/cr-color-picker/color-picker-panel.css': 'la zone de nuances est un dégradé (saturation de gauche à droite), pas une mise en page',
  'packages/core/src/components/cr-chart/chart-marks.css': "l'axe du temps du graphique reste de gauche à droite",
};

const PHYSICAL = /^(left|right|(margin|padding|scroll-margin|scroll-padding)-(left|right)|border-(left|right)(-\w+)?|border-(top|bottom)-(left|right)-radius|float|clear)$/;
// Une transition nommée left ou right ne part plus en droite à gauche, où inset-inline-start devient right.
const KEYWORD = /^(text-align|float|clear|transform-origin|background-position|object-position|transition|transition-property|will-change)$/;
const SIDES = /^(margin|padding|inset|border-width|border-color|border-style|scroll-margin|scroll-padding)$/;

/** Valeurs séparées par des espaces, sans couper les parenthèses (calc, var). */
const values = (value) => {
  const out = [];
  let depth = 0;
  let current = '';
  for (const char of value.trim()) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (/\s/.test(char) && !depth) {
      if (current) out.push(current);
      current = '';
    } else current += char;
  }
  return current ? [...out, current] : out;
};

/** Vrai si la déclaration place quelque chose à gauche ou à droite de l'écran. */
const physical = (property, value) => {
  if (PHYSICAL.test(property)) return !(property === 'float' || property === 'clear') || /\b(left|right)\b/.test(value);
  if (KEYWORD.test(property)) return /\b(left|right)\b/.test(value);
  const parts = values(value.split('/')[0]);
  if (SIDES.test(property)) return parts.length === 4 && parts[1] !== parts[3];
  if (property === 'border-radius') {
    const [a, b = a, c = a, d = b] = parts;
    return a !== b || c !== d;
  }
  return false;
};

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'packages/core/src'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => file.endsWith('.css'));
const found = [];
for (const file of files) {
  if (file in EXCEPTIONS) continue;
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
  for (const match of css.matchAll(/([\w-]+)\s*:\s*([^;{}]+);/g)) {
    if (!physical(match[1].toLowerCase(), match[2])) continue;
    found.push(`${file}:${css.slice(0, match.index).split('\n').length} ${match[1]}: ${match[2].trim()}`);
  }
}

for (const line of found) console.error(line);
for (const [file, reason] of Object.entries(EXCEPTIONS)) console.log(`exception ${file} : ${reason}`);
console.log(found.length ? `${found.length} déclaration(s) physique(s) à passer en propriétés logiques.` : `${files.length} fichiers de style sans gauche ni droite physiques.`);
process.exitCode = found.length ? 1 : 0;
