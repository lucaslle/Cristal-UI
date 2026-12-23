import { describe, expect, it } from 'vitest';
import { goTo, openAt, stepMonth, type CalendarState } from '../src/utils/calendar-state';
import { fromIso, toIso } from '../src/utils/date';

const d = (iso: string) => fromIso(iso)!;
const read = ({ focused, first, direction }: CalendarState) => [toIso(focused), toIso(first).slice(0, 7), direction];
const at = (iso: string, months = 1) => openAt(d(iso), { months });

describe('openAt', () => {
  it('shows the month of the day, brought back within the bounds', () => {
    expect(read(at('2027-03-20'))).toEqual(['2027-03-20', '2027-03', undefined]);
    expect(read(openAt(d('2027-03-20'), { min: d('2027-04-10') }))).toEqual(['2027-04-10', '2027-04', undefined]);
    expect(read(openAt(d('2027-03-20'), { max: d('2027-02-10'), months: 2 }))).toEqual(['2027-02-10', '2027-02', undefined]);
  });
});

describe('goTo', () => {
  it('changes month with one month shown, and says from which side it comes', () => {
    expect(read(goTo(at('2027-03-31'), d('2027-04-01'), {}))).toEqual(['2027-04-01', '2027-04', 'next']);
    expect(read(goTo(at('2027-03-01'), d('2027-02-28'), {}))).toEqual(['2027-02-28', '2027-02', 'prev']);
    expect(read(goTo(at('2027-03-01'), d('2027-03-02'), {}))).toEqual(['2027-03-02', '2027-03', undefined]);
  });

  it('keeps two months still while the day is visible', () => {
    expect(read(goTo(at('2027-03-31', 2), d('2027-04-01'), { months: 2 }))).toEqual(['2027-04-01', '2027-03', undefined]);
  });

  it('puts a later day in the last month, and an earlier day in the first', () => {
    expect(read(goTo(at('2027-03-31', 2), d('2027-05-01'), { months: 2 }))).toEqual(['2027-05-01', '2027-04', 'next']);
    expect(read(goTo(at('2027-03-31', 2), d('2026-12-31'), { months: 2 }))).toEqual(['2026-12-31', '2026-12', 'prev']);
  });

  it('stops at the bounds', () => {
    expect(read(goTo(at('2027-03-30'), d('2027-04-06'), { max: d('2027-03-31') }))).toEqual(['2027-03-31', '2027-03', undefined]);
  });

  it('keeps the focused day visible when two months become one', () => {
    const second = goTo(at('2027-03-31', 2), d('2027-04-10'), { months: 2 });
    expect(read(goTo(second, second.focused, {})).slice(0, 2)).toEqual(['2027-04-10', '2027-04']);
  });
});

describe('stepMonth', () => {
  it('moves the first month and the day by one month', () => {
    expect(read(stepMonth(at('2027-01-31'), 1, {}))).toEqual(['2027-02-28', '2027-02', 'next']);
    const second = goTo(at('2027-03-31', 2), d('2027-04-10'), { months: 2 });
    expect(read(stepMonth(second, 1, { months: 2 }))).toEqual(['2027-05-10', '2027-04', 'next']);
    expect(read(stepMonth(second, -1, { months: 2 }))).toEqual(['2027-03-10', '2027-02', 'prev']);
  });

  it('keeps the day within the bounds', () => {
    expect(read(stepMonth(at('2027-03-20'), 1, { max: d('2027-04-05') }))).toEqual(['2027-04-05', '2027-04', 'next']);
  });
});
