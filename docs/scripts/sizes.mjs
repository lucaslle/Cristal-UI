// Poids de chaque composant dans la dernière version publiée, pour la ligne « Poids » de la référence d'API.
// Sans réseau, ou avant la première publication, la doc se construit sans cette ligne.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { measure } from '../../packages/core/scripts/sizes.mjs';

const out = join(dirname(fileURLToPath(import.meta.url)), '../generated/sizes.json');
let sizes = { components: {} };
try {
  const dir = mkdtempSync(join(tmpdir(), 'cristal-sizes-'));
  const packed = JSON.parse(execFileSync('npm', ['pack', '@cristal-ui/core@latest', '@cristal-ui/tokens@latest', '--json', '--pack-destination', dir], { encoding: 'utf8', timeout: 120_000 }));
  const [core, tokens] = packed.map((pack) => {
    const folder = join(dir, pack.name.replace('@cristal-ui/', ''));
    mkdirSync(folder);
    execFileSync('tar', ['-xzf', join(dir, pack.filename), '-C', folder]);
    return join(folder, 'package');
  });
  sizes = { version: packed[0].version, ...measure(join(core, 'dist/components'), join(tokens, 'build')) };
  console.log(`Poids mesurés sur @cristal-ui/core ${sizes.version}.`);
} catch (error) {
  console.warn(`Poids des composants non mesurés : ${error.message.split('\n')[0]}`);
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(sizes, null, 2)}\n`);
