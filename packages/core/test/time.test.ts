import { describe, expect, it } from 'vitest';
import { en } from '../src/utils/messages-en';
import { fr } from '../src/utils/messages-fr';
import { formatTime, nearestSlot, parseTime, timeProblem, timeSlots } from '../src/utils/time';

describe('parseTime', () => {
  it('reads the usual ways of writing a time, in both languages', () => {
    const cases: Record<string, string> = {
      '14:30': '14:30',
      '14h30': '14:30',
      '14H30': '14:30',
      '14.30': '14:30',
      '14 30': '14:30',
      '1430': '14:30',
      '930': '09:30',
      '9:05': '09:05',
      '14': '14:00',
      '14h': '14:00',
      '0:00': '00:00',
      '2:30 pm': '14:30',
      '2:30PM': '14:30',
      '2 p.m.': '14:00',
      '12 am': '00:00',
      '12:15 AM': '00:15',
      '12 pm': '12:00',
      ' 7:45 a.m. ': '07:45',
    };
    for (const [text, value] of Object.entries(cases)) expect(parseTime(text), text).toBe(value);
  });

  it('refuses impossible times', () => {
    for (const text of ['25:10', '14:75', '13 pm', '0 am', 'midi', '', '1:2', '12345']) expect(parseTime(text), text).toBeUndefined();
  });
});

describe('formatTime', () => {
  it('shows 24 hours in French and 12 hours in English, with a plain space', () => {
    expect(formatTime(fr.locale, '14:30')).toBe('14:30');
    expect(formatTime(fr.locale, '09:05')).toBe('09:05');
    expect(formatTime(en.locale, '14:30')).toBe('2:30 PM');
    expect(formatTime(en.locale, '00:00')).toBe('12:00 AM');
    expect(formatTime(en.locale, '12:00')).toBe('12:00 PM');
    expect(formatTime(en.locale, '')).toBe('');
  });
});

describe('timeSlots and nearestSlot', () => {
  it('lists the times between the bounds, at the chosen step', () => {
    const slots = timeSlots('09:00', '19:00', 30);
    expect([slots.length, slots[0], slots[1], slots.at(-1)]).toEqual([21, '09:00', '09:30', '19:00']);
    expect(timeSlots(undefined, undefined, 30)).toHaveLength(48);
    expect(timeSlots(undefined, undefined, 1)).toHaveLength(1440);
  });

  it('points to the value, else the closest time, else the first', () => {
    const slots = timeSlots('09:00', '19:00', 30);
    expect(nearestSlot(slots, '14:00')).toBe(10);
    expect(nearestSlot(slots, '14:10')).toBe(10);
    expect(nearestSlot(slots, '14:20')).toBe(11);
    expect(nearestSlot(slots, '22:00')).toBe(20);
    expect(nearestSlot(slots, '')).toBe(0);
  });
});

describe('timeProblem', () => {
  it('checks the format, the bounds and the required time, in the page language', () => {
    expect(timeProblem('14:30', fr.locale, fr, false)).toEqual([undefined, '']);
    expect(timeProblem('', fr.locale, fr, true)).toEqual(['valueMissing', fr.required]);
    expect(timeProblem('25:10', fr.locale, fr, false)).toEqual(['badInput', 'Saisissez une heure valide au format HH:MM.']);
    expect(timeProblem('20:00', fr.locale, fr, false, '09:00', '19:00')).toEqual(['rangeOverflow', 'Choisissez une heure entre 09:00 et 19:00.']);
    expect(timeProblem('8 am', en.locale, en, false, '09:00', '19:00')).toEqual(['rangeUnderflow', 'Choose a time between 9:00 AM and 7:00 PM.']);
  });
});
