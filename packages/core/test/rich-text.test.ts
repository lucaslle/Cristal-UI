import { describe, expect, it } from 'vitest';
import { isEmptyHtml, safeHref } from '../src/utils/rich-text';

describe('safeHref', () => {
  it('accepts web, mail, phone and relative addresses', () => {
    for (const href of ['https://exemple.fr', 'http://exemple.fr/a?b=1', 'mailto:a@b.fr', 'tel:+33123456789', '/produits', '#avis', '../a', 'page.html']) expect(safeHref(href), href).toBe(href);
    expect(safeHref('  https://exemple.fr ')).toBe('https://exemple.fr');
  });

  it('refuses every other protocol, whatever the case or the spaces inside', () => {
    for (const href of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\tscript:alert(1)', 'java\nscript:x', 'data:text/html,<b>x</b>', 'vbscript:x', 'file:///etc/passwd', '']) {
      expect(safeHref(href), JSON.stringify(href)).toBeUndefined();
    }
  });
});

describe('isEmptyHtml', () => {
  it('sees empty paragraphs, spaces and line breaks as empty', () => {
    for (const html of ['', '<p></p>', '<p> </p><p><br></p>', '<p>&nbsp;</p>', '<ul><li></li></ul>']) expect(isEmptyHtml(html), html).toBe(true);
  });

  it('sees any text as content', () => {
    expect(isEmptyHtml('<p>a</p>')).toBe(false);
    expect(isEmptyHtml('<p><strong>0</strong></p>')).toBe(false);
  });
});
