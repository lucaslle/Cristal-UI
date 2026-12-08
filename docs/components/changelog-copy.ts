import type { ReactNode } from 'react';

export type Section = 'action' | 'feature' | 'fix';
export const sections: Section[] = ['action', 'feature', 'fix'];

/** Un changement prêt à afficher : textes déjà rendus côté serveur. */
export interface ViewChange {
  id: string;
  version: string;
  packages: string[];
  section: Section;
  body: ReactNode;
  action?: ReactNode;
}

export interface ViewVersion {
  version: string;
  date?: { iso: string; label: string };
  type: 'major' | 'minor' | 'patch';
  changes: ViewChange[];
}

const plural = (count: number, one: string, many: string) => `${count} ${count > 1 ? many : one}`;

export const copy = {
  en: {
    types: { major: 'Major', minor: 'Minor', patch: 'Patch' },
    sections: { action: 'Action needed when updating', feature: 'New', fix: 'Fixes' },
    todo: 'To do:',
    original: { en: '(in English)', fr: '(in French)' },
    packages: 'Packages:',
    version: 'Version',
    pick: 'Version you use today',
    all: 'All versions',
    none: 'No action needed.',
    unknown: (version: string) => `Version ${version} does not exist: all versions are shown.`,
    latest: (version: string) => `${version} is the latest version: all versions are shown.`,
    summaryAll: (changes: number, versions: number) => `${plural(changes, 'change', 'changes')} in ${plural(versions, 'version', 'versions')}.`,
    summarySince: (changes: number, from: string, actions: number) => `${plural(changes, 'change', 'changes')} since ${from}, ${actions} needing action.`,
  },
  fr: {
    types: { major: 'Majeure', minor: 'Mineure', patch: 'Correctif' },
    sections: { action: 'À faire en mettant à jour', feature: 'Nouveautés', fix: 'Corrections' },
    todo: 'À faire :',
    original: { en: '(en anglais)', fr: '(en français)' },
    packages: 'Paquets :',
    version: 'Version',
    pick: "Version utilisée aujourd'hui",
    all: 'Toutes les versions',
    none: 'Aucune action requise.',
    unknown: (version: string) => `La version ${version} n'existe pas : toutes les versions sont affichées.`,
    latest: (version: string) => `${version} est la dernière version : toutes les versions sont affichées.`,
    summaryAll: (changes: number, versions: number) => `${plural(changes, 'changement', 'changements')} dans ${plural(versions, 'version', 'versions')}.`,
    summarySince: (changes: number, from: string, actions: number) => `${plural(changes, 'changement', 'changements')} depuis ${from}, dont ${actions} à faire.`,
  },
};

export type Copy = (typeof copy)['en'];
