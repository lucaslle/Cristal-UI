import { describe, expect, it } from 'vitest';
import { fromIso, toIso, unavailableDays } from '../src/utils/date';
import { dayMark, orderRange, parsePreset, pickDay, presetRange, rangeProblem } from '../src/utils/date-range';
import { en } from '../src/utils/messages-en';
import { fr } from '../src/utils/messages-fr';

const d = (iso: string) => fromIso(iso)!;
const isos = (range?: (Date | undefined)[]) => range?.map((date) => (date ? toIso(date) : ''));

describe('orderRange and pickDay', () => {
  it('orders two days from the oldest, and accepts a single day', () => {
    expect(isos(orderRange(d('2025-03-15'), d('2025-03-01')))).toEqual(['2025-03-01', '2025-03-15']);
    expect(isos(orderRange(d('2025-03-01'), d('2025-03-01')))).toEqual(['2025-03-01', '2025-03-01']);
  });

  it('starts a period with the first day, ends it with the second, in order', () => {
    const first = pickDay({}, d('2025-03-15'));
    expect([isos([first.start, first.end]), first.done]).toEqual([['2025-03-15', ''], false]);
    const second = pickDay(first, d('2025-03-01'));
    expect([isos([second.start, second.end]), second.done]).toEqual([['2025-03-01', '2025-03-15'], true]);
    const again = pickDay(second, d('2025-04-02'));
    expect([isos([again.start, again.end]), again.done]).toEqual([['2025-04-02', ''], false]);
  });
});

describe('dayMark', () => {
  const [start, end] = [d('2025-03-01'), d('2025-03-15')];
  it('marks the start, the end, the days between, and nothing outside', () => {
    expect(dayMark(start, start, end)).toBe('start');
    expect(dayMark(end, start, end)).toBe('end');
    expect(dayMark(d('2025-03-08'), start, end)).toBe('inside');
    expect(dayMark(d('2025-03-16'), start, end)).toBeUndefined();
    expect(dayMark(start, start, start)).toBe('start end');
  });

  it('previews the period up to the hovered day when only the start is set', () => {
    expect(dayMark(d('2025-03-05'), start, undefined, d('2025-03-10'))).toBe('preview');
    expect(dayMark(d('2025-03-10'), start, undefined, d('2025-03-10'))).toBe('preview end');
    expect(dayMark(d('2025-03-12'), start, undefined, d('2025-03-10'))).toBeUndefined();
  });
});

describe('presetRange and parsePreset', () => {
  const at = (key: string, today: string) => isos(presetRange(key, d(today)));
  it('computes the ready-made shortcuts from today, today included', () => {
    expect(at('today', '2025-03-10')).toEqual(['2025-03-10', '2025-03-10']);
    expect(at('last-7-days', '2025-03-10')).toEqual(['2025-03-04', '2025-03-10']);
    expect(at('last-30-days', '2025-03-10')).toEqual(['2025-02-09', '2025-03-10']);
    expect(at('this-month', '2025-05-31')).toEqual(['2025-05-01', '2025-05-31']);
    expect(at('last-month', '2025-03-31')).toEqual(['2025-02-01', '2025-02-28']);
    expect(at('last-month', '2025-01-15')).toEqual(['2024-12-01', '2024-12-31']);
    expect(at('unknown', '2025-01-15')).toBeUndefined();
  });

  it('reads a custom shortcut written as an ISO interval', () => {
    expect(isos(parsePreset('2025-01-08/2025-02-04'))).toEqual(['2025-01-08', '2025-02-04']);
    expect(parsePreset('2025-02-04/2025-01-08')).toBeUndefined();
    expect(parsePreset('soldes')).toBeUndefined();
  });
});

describe('rangeProblem', () => {
  const problem = (start: string, end: string, required = false, lang = fr, min?: string, max?: string) =>
    rangeProblem(start, end, lang.locale, lang, required, fromIso(min), fromIso(max));

  it('finds nothing in a valid or empty optional period', () => {
    expect(problem('01/03/2025', '15/03/2025')).toBeUndefined();
    expect(problem('01/03/2025', '01/03/2025')).toBeUndefined();
    expect(problem('', '')).toBeUndefined();
  });

  it('checks each date like the date picker, on the input at fault', () => {
    expect(problem('32/03/2025', '15/03/2025')).toMatchObject({ target: 'start', flag: 'badInput' });
    expect(problem('01/03/2025', '15/13/2025')).toMatchObject({ target: 'end', flag: 'badInput' });
    expect(problem('01/03/2025', '15/03/2025', false, fr, '2025-03-05')).toMatchObject({ target: 'start', flag: 'rangeUnderflow' });
    expect(problem('03/01/2025', '03/15/2025', false, en)).toBeUndefined();
  });

  it('asks for the missing date of a required period, then for the order', () => {
    expect(problem('', '', true)).toMatchObject({ target: 'start', flag: 'valueMissing', message: fr.required });
    expect(problem('01/03/2025', '', true)).toMatchObject({ target: 'end', flag: 'valueMissing', message: 'Saisissez la date de fin.' });
    expect(problem('', '15/03/2025', true)).toMatchObject({ target: 'start', flag: 'valueMissing', message: 'Saisissez la date de début.' });
    expect(problem('15/03/2025', '01/03/2025')).toMatchObject({ target: 'end', flag: 'rangeUnderflow', message: 'La date de fin doit suivre la date de début.' });
  });
});

describe('unavailable days in a period', () => {
  const problem = (start: string, end: string) => rangeProblem(start, end, fr.locale, fr, true, undefined, undefined, unavailableDays('saturday sunday'));
  it('may be crossed, but not be the start nor the end', () => {
    expect(problem('17/12/2026', '22/12/2026')).toBeUndefined();
    expect(problem('19/12/2026', '22/12/2026')).toEqual({ target: 'start', flag: 'customError', message: fr.dateUnavailable });
    expect(problem('17/12/2026', '20/12/2026')).toEqual({ target: 'end', flag: 'customError', message: fr.dateUnavailable });
  });
});
