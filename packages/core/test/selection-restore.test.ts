import { describe, expect, it } from 'vitest';
import { restoredSelection, selectionOf } from '../src/utils/selection';

const options = [
  { value: 'fr', label: 'France', disabled: true },
  { value: 'be', label: 'Belgique' },
  { value: 'ch', label: 'Suisse' },
] as never[];

describe('selectionOf', () => {
  it('gives every value of a multiple choice', () => {
    expect(selectionOf({ multiple: true, values: ['be', 'ch'], value: '', options })).toEqual(['be', 'ch']);
  });

  it('gives the first enabled option when nothing is chosen and there is no placeholder', () => {
    expect(selectionOf({ multiple: false, values: [], value: '', options })).toEqual(['be']);
    expect(selectionOf({ multiple: false, values: [], value: '', placeholder: 'Choisir', options })).toEqual([]);
  });
});

describe('restoredSelection', () => {
  it('keeps a choice whose values all still exist', () => {
    expect(restoredSelection(['be', 'ch'], options)).toEqual(['be', 'ch']);
  });

  it('drops a choice with a value removed from the list, or an unreadable one', () => {
    expect(restoredSelection(['be', 'de'], options)).toBeUndefined();
    expect(restoredSelection(undefined, options)).toBeUndefined();
  });
});
