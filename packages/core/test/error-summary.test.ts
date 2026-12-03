import { describe, expect, it } from 'vitest';
import { entryOf, labelOf, ordered, titleOf, type SummaryEntry } from '../src/utils/error-summary';
import { en } from '../src/utils/messages-en';
import { fr } from '../src/utils/messages-fr';

/** Élément minimal : ce que le récapitulatif lit sur un champ. */
const element = (props: Record<string, unknown>) =>
  ({ parentElement: null, getAttribute: (name: string) => (props[name] as string) ?? null, ...props }) as unknown as Element;

describe('labelOf', () => {
  it('takes the label of a Cristal field, then the native label, then aria-label', () => {
    expect(labelOf(element({ label: 'Nom' }))).toBe('Nom');
    expect(labelOf(element({ labels: [{ textContent: '  Rue\n ' }] }))).toBe('Rue');
    expect(labelOf(element({ 'aria-label': 'Code postal' }))).toBe('Code postal');
  });

  it('takes the label of the generic field that wraps the control', () => {
    const field = { label: 'Couleur principale' };
    const control = element({ parentElement: { closest: () => field } });
    expect(labelOf(control as never)).toBe('Couleur principale');
  });
});

describe('entryOf', () => {
  it('reads the message of the field, or the error of a group', () => {
    expect(entryOf(element({ label: 'Nom', validationMessage: 'Ce champ est obligatoire.' }) as never).message).toBe('Ce champ est obligatoire.');
    expect(entryOf(element({ label: 'Date de naissance', error: 'Incomplète.' }) as never).message).toBe('Incomplète.');
  });
});

describe('ordered', () => {
  it('keeps one entry per element, in document order', () => {
    const [a, b] = [element({ label: 'A' }), element({ label: 'B' })];
    const entry = (source: Element) => ({ label: '', message: 'x', target: source, source }) as unknown as SummaryEntry;
    const position = new Map([[a, 0], [b, 1]]);
    const result = ordered([entry(b), entry(a), entry(b)], (x, y) => position.get(x)! - position.get(y)!);
    expect(result.map((item) => item.source)).toEqual([a, b]);
  });
});

describe('titleOf', () => {
  it('says how many errors there are, singular or plural, in French and English', () => {
    expect(titleOf(1, fr)).toBe('Le formulaire contient 1 erreur');
    expect(titleOf(3, fr)).toBe('Le formulaire contient 3 erreurs');
    expect(titleOf(1, en)).toBe('There is 1 error in the form');
    expect(titleOf(3, en)).toBe('There are 3 errors in the form');
  });
});
