import { dirname, resolve } from 'node:path';
import * as paths from '../src/icons/paths';

const IMPORT = /import\s*\{([^}]+)\}\s*from\s*['"]([./]+icons\/paths)['"];?/;

/**
 * Extension Rollup : un composant importe ses icônes du jeu (src/icons/paths.ts), le build écrit le tracé à la place.
 * Le fichier publié garde le tracé en dur, sans module partagé de plus à charger ni à peser (spec 013, R1).
 */
export const inlineIcons = () => ({
  name: 'inline-icons',
  transform(this: { addWatchFile?: (file: string) => void }, code: string, id: string) {
    const imported = IMPORT.exec(code);
    if (!imported || id.includes('/icons/')) return null;
    const names = imported[1].split(',').map((name) => name.trim()).filter(Boolean) as (keyof typeof paths)[];
    // En mode surveillance, un tracé modifié dans le jeu refait les composants qui l'importent.
    this.addWatchFile?.(resolve(dirname(id), `${imported[2]}.ts`));
    let out = code.replace(imported[0], '');
    for (const name of names) {
      out = out.replace(new RegExp(`\\b${name}\\.join\\((''|"")\\)`, 'g'), () => JSON.stringify(paths[name].join('')));
      out = out.replace(new RegExp(`\\b${name}\\b`, 'g'), () => JSON.stringify(paths[name]));
    }
    return { code: out, map: null };
  },
});
