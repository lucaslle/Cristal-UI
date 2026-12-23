import { describe, expect, it } from 'vitest';
import { toIso, unavailableDays } from '../src/utils/date';
import { type MomentLimits, daySlots, joinMoment, momentProblem, noSlot, splitMoment } from '../src/utils/date-time';
import { en } from '../src/utils/messages-en';
import { fr } from '../src/utils/messages-fr';

const open: MomentLimits = { min: '2027-01-12T14:10', max: '2027-01-20', minTime: '09:00', maxTime: '19:00', step: 30 };

describe('value', () => {
  it('needs both the date and the time', () => {
    expect(joinMoment('2027-01-12', '14:30')).toBe('2027-01-12T14:30');
    expect([joinMoment('2027-01-12', ''), joinMoment('', '14:30'), joinMoment('', undefined)]).toEqual(['', '', '']);
    expect(splitMoment('2027-01-12T14:30')).toEqual({ date: '2027-01-12', time: '14:30' });
    expect([splitMoment('2027-01-12'), splitMoment()]).toEqual([{ date: '2027-01-12', time: '' }, { date: '', time: '' }]);
  });
});

describe('daySlots', () => {
  it('starts from the opening hour, then drops what is before the first moment', () => {
    expect(daySlots('2027-01-12', open)[0]).toBe('14:30');
    expect(daySlots('2027-01-13', open)[0]).toBe('09:00');
    expect(daySlots('2027-01-13', open)).toHaveLength(21);
  });

  it('stops at the last moment, a date alone being the whole day', () => {
    expect(daySlots('2027-01-20', open).at(-1)).toBe('19:00');
    expect(daySlots('2027-01-20', { ...open, max: '2027-01-20T10:15' }).at(-1)).toBe('10:00');
  });

  it('offers every time without a date, or without limits', () => {
    expect(daySlots('', open)).toHaveLength(21);
    expect(daySlots('2027-01-12', {})).toHaveLength(48);
  });

  it('leaves a day without any time', () => {
    const late = { ...open, min: '2027-01-12T20:00' };
    expect([noSlot('2027-01-12', late), noSlot('2027-01-13', late), noSlot('2027-01-12', open)]).toEqual([true, false, false]);
  });
});

describe('momentProblem', () => {
  const problem = (date: string, time: string, required = false, limits = open) => momentProblem({ date, time }, fr, required, limits, (day) => unavailableDays('sunday')(day) || noSlot(toIso(day), limits));

  it('accepts a full moment, or nothing', () => {
    expect(problem('12/01/2027', '14:30')).toBeUndefined();
    expect(problem('13/01/2027', '14:10')).toBeUndefined();
    expect(problem('', '')).toBeUndefined();
  });

  it('checks the date first, like the date picker', () => {
    expect(problem('31/02/2027', '25:00')).toMatchObject({ target: 'date', flag: 'badInput' });
    expect(problem('11/01/2027', '')).toMatchObject({ target: 'date', flag: 'rangeUnderflow' });
    expect(problem('21/01/2027', '10:00')).toMatchObject({ target: 'date', flag: 'rangeOverflow' });
    expect(problem('17/01/2027', '10:00')).toMatchObject({ target: 'date', flag: 'customError', message: fr.dateUnavailable });
    expect(problem('12/01/2027', '18:00', false, { ...open, min: '2027-01-12T20:00' })).toMatchObject({ target: 'date', flag: 'customError' });
  });

  it('then the time, within the limits of that day', () => {
    expect(problem('13/01/2027', '25:00')).toMatchObject({ target: 'time', flag: 'badInput' });
    expect(problem('12/01/2027', '10:00')).toMatchObject({ target: 'time', flag: 'rangeUnderflow', message: 'Choisissez une heure entre 14:10 et 19:00.' });
    expect(problem('13/01/2027', '20:00')).toMatchObject({ target: 'time', flag: 'rangeOverflow', message: 'Choisissez une heure entre 09:00 et 19:00.' });
  });

  it('then asks for the missing half, even when optional', () => {
    expect(problem('', '14:30')).toMatchObject({ target: 'date', flag: 'valueMissing', message: 'Saisissez aussi la date.' });
    expect(problem('12/01/2027', '')).toMatchObject({ target: 'time', flag: 'valueMissing', message: 'Saisissez aussi l’heure.' });
    expect(problem('', '', true)).toMatchObject({ target: 'date', flag: 'valueMissing', message: fr.required });
  });

  it('reads both halves in the page language', () => {
    expect(momentProblem({ date: '01/12/2027', time: '2:30 PM' }, en, true, open, () => false)).toBeUndefined();
  });
});
