import { describe, expect, it } from 'vitest';
import { fieldValidity } from '../src/utils/validation';

const editable = { error: undefined, readonly: false, disabled: false };
const missing = { valueMissing: true };

describe('fieldValidity', () => {
  it('keeps the validity computed by the field when nothing overrides it', () => {
    expect(fieldValidity(editable, missing, 'Ce champ est obligatoire.')).toEqual({ flags: missing, message: 'Ce champ est obligatoire.' });
    expect(fieldValidity(editable, {}, '')).toEqual({ flags: {}, message: '' });
  });

  it('puts the error message above the validity of the field', () => {
    expect(fieldValidity({ ...editable, error: 'Refusé' }, missing, 'Ce champ est obligatoire.')).toEqual({ flags: { customError: true }, message: 'Refusé' });
  });

  it('ignores an empty error message', () => {
    expect(fieldValidity({ ...editable, error: '' }, {}, '')).toEqual({ flags: {}, message: '' });
  });

  it('keeps read-only and disabled fields out of validation, even with an error', () => {
    expect(fieldValidity({ error: 'Refusé', readonly: true, disabled: false }, missing, 'x')).toEqual({ flags: {}, message: '' });
    expect(fieldValidity({ error: 'Refusé', readonly: false, disabled: true }, missing, 'x')).toEqual({ flags: {}, message: '' });
  });
});
