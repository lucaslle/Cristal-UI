// Données d'autocomplétion pour VS Code (format HTML Custom Data 1.1), écrites à chaque build par une sortie docs-custom.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Adresse publique de la documentation : les liens de l'éditeur y mènent. */
export const DOCS_URL = 'https://lucaslle.github.io/Cristal-UI';
const ICONS_PAGE = 'composants/icones';

interface DocProp {
  name: string;
  attr?: string;
  docs: string;
  values: { value?: string; type: string }[];
}
interface DocComponent {
  tag: string;
  docs: string;
  props: DocProp[];
}
interface Attribute {
  name: string;
  description: string;
  values?: { name: string }[];
}

const references = (page: string) => [
  { name: 'Documentation', url: `${DOCS_URL}/docs/${page}` },
  { name: 'Documentation (English)', url: `${DOCS_URL}/en/docs/${page}` },
];

/** Les valeurs ne sont proposées que pour une union de chaînes (`'s' | 'm' | 'l'`), pas pour un texte libre. */
const choices = (prop: DocProp) =>
  prop.values.length > 0 && prop.values.every((value) => value.type === 'string' && value.value !== undefined) ? prop.values.map((value) => ({ name: value.value! })) : undefined;

const iconAttributes: Attribute[] = [
  { name: 'size', description: 'Taille : un nombre de pixels ou une longueur CSS (24 par défaut).' },
  { name: 'color', description: "Couleur du trait ; par défaut, celle du texte." },
  { name: 'label', description: "Nom lu par les lecteurs d'écran ; sans lui, l'icône est décorative." },
];

/** Balises, attributs, valeurs permises et liens vers la doc. Échoue pour une balise sans page de doc. */
export const editorData = (components: DocComponent[], pages: Record<string, string>, icons: string[]) => ({
  version: 1.1,
  tags: [
    ...components.map((component) => {
      const page = pages[component.tag];
      if (!page) throw new Error(`Pas de page de documentation pour ${component.tag} : ajoutez <ApiReference tag="${component.tag}" /> à sa page.`);
      return {
        name: component.tag,
        description: { kind: 'markdown', value: component.docs },
        attributes: component.props
          .filter((prop) => prop.attr)
          .map((prop) => ({ name: prop.attr!, description: prop.docs, ...(choices(prop) && { values: choices(prop) }) })),
        references: references(page),
      };
    }),
    ...icons.map((icon) => ({
      name: `cr-icon-${icon}`,
      description: { kind: 'markdown', value: `Icône « ${icon} », dessinée en SVG.` },
      attributes: iconAttributes,
      references: references(ICONS_PAGE),
    })),
  ],
});

/** La page de chaque balise : celle qui affiche sa référence d'API (`<ApiReference tag="…" />`). */
export const pagesFromDocs = (dir: string) => {
  const pages: Record<string, string> = {};
  const walk = (folder: string) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith('.fr.mdx')) {
        const page = relative(dir, path).replace(/\.fr\.mdx$/, '').replace(/\/index$/, '');
        for (const [, tag] of readFileSync(path, 'utf8').matchAll(/<ApiReference tag="([^"]+)"/g)) pages[tag] ??= page;
      }
    }
  };
  walk(dir);
  return pages;
};

/** Les noms d'icônes, tirés des clés de src/icons/paths.ts : iconChevronDown donne chevron-down. */
export const iconsFrom = (source: string) =>
  [...source.matchAll(/export const icon(\w+)/g)].map(([, name]) => name.replace(/[A-Z]/g, (letter, index: number) => `${index ? '-' : ''}${letter.toLowerCase()}`));

export const writeEditorData = (docs: { components: DocComponent[] }, root: string) => {
  const data = editorData(docs.components, pagesFromDocs(join(root, '../../docs/content/docs')), iconsFrom(readFileSync(join(root, 'src/icons/paths.ts'), 'utf8')));
  writeFileSync(join(root, 'vscode-data.json'), `${JSON.stringify(data, null, 2)}\n`);
};
