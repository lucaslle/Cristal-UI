import { describe, expect, it } from 'vitest';
import { fieldStates, isEmpty, setStates } from '../src/utils/states';

const internalsWith = () => {
  const states = new Set<string>();
  return { states, internals: { states } as unknown as ElementInternals };
};

describe('setStates', () => {
  it('adds the true states and removes the false ones', () => {
    const { states, internals } = internalsWith();
    states.add('open');
    setStates(internals, { open: false, checked: true });
    expect([...states]).toEqual(['checked']);
  });

  it('does nothing without states (server rendering, older browsers)', () => {
    expect(() => setStates(undefined, { open: true })).not.toThrow();
    expect(() => setStates({} as ElementInternals, { open: true })).not.toThrow();
  });
});

describe('isEmpty', () => {
  it('reads a checkbox or switch by checked', () => {
    expect(isEmpty({ checked: false })).toBe(true);
    expect(isEmpty({ checked: true })).toBe(false);
  });

  it('reads lists of tags and files by their length', () => {
    expect(isEmpty({ values: [] })).toBe(true);
    expect(isEmpty({ values: ['bio'] })).toBe(false);
    expect(isEmpty({ files: [] })).toBe(true);
    expect(isEmpty({ value: 'fr', values: [] })).toBe(false);
    expect(isEmpty({ value: '', values: ['fr'], multiple: true })).toBe(false);
  });

  it('reads the bank card by its three parts', () => {
    expect(isEmpty({ digits: '', expiry: '', cvc: '' })).toBe(true);
    expect(isEmpty({ digits: '4242', expiry: '', cvc: '' })).toBe(false);
  });

  it('reads a value, a rating at 0 being empty', () => {
    for (const value of ['', null, undefined, Number.NaN]) expect(isEmpty({ value })).toBe(true);
    expect(isEmpty({ value: 'Lyon' })).toBe(false);
    expect(isEmpty({ value: 2 })).toBe(false);
    expect(isEmpty({ value: 0, el: { localName: 'cr-rating' } })).toBe(true);
  });

  it('never calls a slider empty', () => {
    expect(isEmpty({ value: 0, el: { localName: 'cr-slider' } })).toBe(false);
    expect(isEmpty({ value: '', el: { localName: 'cr-segmented' } })).toBe(false);
  });
});

describe('fieldStates', () => {
  it('adds user-invalid only once the field was touched', () => {
    const { states, internals } = internalsWith();
    const field = { internals: Object.assign(internals, { validity: { valid: false } }), required: true, isDisabled: false, readonly: false, touched: false, value: '' };
    fieldStates(field);
    expect([...states].sort()).toEqual(['empty', 'invalid', 'required']);
    fieldStates({ ...field, touched: true });
    expect(states.has('user-invalid')).toBe(true);
  });
});
