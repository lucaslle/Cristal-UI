// Lecture des journaux CHANGELOG.md écrits par changesets (générateur par défaut), pour la page « Nouveautés » de la doc.
import { splitLanguages } from './changeset-text.mjs';

const KINDS = ['patch', 'minor', 'major'];
const PACKAGES = ['core', 'react', 'tokens'];

/** Compare deux numéros x.y.z, nombre par nombre. */
export const compareVersions = (a, b) => {
  const [x, y] = [a, b].map((version) => version.split('.').map(Number));
  return x.map((part, index) => part - y[index]).find((diff) => diff !== 0) ?? 0;
};

/**
 * Un journal → [{ version, entries: [{ id, kind, markdown }] }]. Une entrée est « - <hash>: … » et ses lignes décalées
 * de deux espaces ; « Updated dependencies » et ses sous-lignes, sans hash, ne sont pas des changements.
 */
export const parseChangelog = (text) => {
  const versions = [];
  let kind;
  let entry;
  for (const line of text.split('\n')) {
    const version = line.match(/^## (\d+\.\d+\.\d+)/);
    const heading = line.match(/^### (Major|Minor|Patch) Changes/);
    const item = line.match(/^- ([0-9a-f]{7,40}): (.*)$/);
    if (version) versions.push({ version: version[1], entries: [] });
    if (heading) kind = heading[1].toLowerCase();
    if (item && versions.length) versions.at(-1).entries.push((entry = { id: item[1], kind, lines: [item[2]] }));
    else if (entry && (line.startsWith('  ') || !line.trim())) entry.lines.push(line.slice(2));
    else entry = undefined;
  }
  return versions.map(({ version, entries }) => ({
    version,
    entries: entries.map(({ id, kind, lines }) => ({ id, kind, markdown: lines.join('\n').trim() })),
  }));
};

/** Rubrique d'un changement : action pour une rupture ou une consigne, sinon nouveauté (mineure) ou correction. */
const sectionOf = (kind, action) => (kind === 'major' || Object.keys(action).length ? 'action' : kind === 'minor' ? 'feature' : 'fix');

/** Les trois journaux → versions, de la plus récente à la plus ancienne, un changement par hash avec ses paquets. */
export const mergeChangelogs = (journals) => {
  const versions = new Map();
  for (const name of PACKAGES) {
    for (const { version, entries } of parseChangelog(journals[name] ?? '')) {
      if (!versions.has(version)) versions.set(version, new Map());
      const changes = versions.get(version);
      for (const { id, kind, markdown } of entries) {
        const change = changes.get(id) ?? { id, kind, markdown, packages: [] };
        if (KINDS.indexOf(kind) > KINDS.indexOf(change.kind)) change.kind = kind;
        change.packages.push(name);
        changes.set(id, change);
      }
    }
  }
  return [...versions]
    .filter(([, changes]) => changes.size)
    .sort(([a], [b]) => compareVersions(b, a))
    .map(([version, changes]) => {
      const list = [...changes.values()].map(({ id, kind, markdown, packages }) => {
        const { action, ...text } = splitLanguages(markdown);
        return { id, packages, section: sectionOf(kind, action), text, action };
      });
      const type = KINDS[Math.max(...[...changes.values()].map(({ kind }) => KINDS.indexOf(kind)))];
      return { version, type, changes: list };
    });
};
