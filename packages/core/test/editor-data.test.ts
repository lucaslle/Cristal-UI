import { describe, expect, it } from 'vitest';
import { DOCS_URL, editorData, iconsFrom } from '../scripts/editor-data';

const input = {
  tag: 'cr-input',
  docs: 'Champ texte.',
  props: [
    { name: 'size', attr: 'size', docs: 'Taille.', values: [{ value: 's', type: 'string' }, { value: 'm', type: 'string' }, { value: 'l', type: 'string' }] },
    { name: 'label', attr: 'label', docs: 'Libellé.', values: [{ type: 'string' }] },
    { name: 'completions', docs: 'Propositions.', values: [{ type: 'string[]' }] },
  ],
};
const pages = { 'cr-input': 'composants/champ-texte' };

describe('editorData', () => {
  const data = editorData([input], pages, ['chevron-down']);
  const tag = data.tags[0] as { name: string; description: { value: string }; attributes: { name: string; values?: { name: string }[] }[]; references: { url: string }[] };

  it('describes the tag in Markdown and links to both languages of its page', () => {
    expect(tag.name).toBe('cr-input');
    expect(tag.description).toEqual({ kind: 'markdown', value: 'Champ texte.' });
    expect(tag.references.map((reference) => reference.url)).toEqual([`${DOCS_URL}/docs/composants/champ-texte`, `${DOCS_URL}/en/docs/composants/champ-texte`]);
  });

  it('lists the attributes of props that have one, with values only for a union of strings', () => {
    expect(tag.attributes.map((attribute) => attribute.name)).toEqual(['size', 'label']);
    expect(tag.attributes[0].values).toEqual([{ name: 's' }, { name: 'm' }, { name: 'l' }]);
    expect(tag.attributes[1].values).toBeUndefined();
  });

  it('adds one tag per icon, with size, color and label, linked to the icons page', () => {
    const icon = data.tags[1] as { name: string; attributes: { name: string }[]; references: { url: string }[] };
    expect(icon.name).toBe('cr-icon-chevron-down');
    expect(icon.attributes.map((attribute) => attribute.name)).toEqual(['size', 'color', 'label']);
    expect(icon.references[0].url).toBe(`${DOCS_URL}/docs/composants/icones`);
  });

  it('fails for a tag without a documentation page, naming it', () => {
    expect(() => editorData([{ ...input, tag: 'cr-nouveau' }], pages, [])).toThrow('cr-nouveau');
  });
});

describe('iconsFrom', () => {
  it('turns the path keys into icon names', () => {
    expect(iconsFrom('export const iconChevronDown = [];\nexport const iconX = [];')).toEqual(['chevron-down', 'x']);
  });
});
