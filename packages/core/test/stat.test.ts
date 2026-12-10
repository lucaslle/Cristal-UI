import { describe, expect, it } from 'vitest';
import { changeText, changeTone } from '../src/utils/stat';
import { dataEn as en } from '../src/utils/messages-data-en';
import { dataFr as fr } from '../src/utils/messages-data-fr';

// Les espaces de Intl (insécable, fine insécable) deviennent des espaces simples, pour des attentes lisibles.
const plain = ({ shown, spoken }: { shown: string; spoken: string }) => ({ shown: shown.replace(/\s/g, ' '), spoken: spoken.replace(/\s/g, ' ') });

describe('changeTone', () => {
  it('reads the direction from the sign and the mood from the direction and inverse', () => {
    expect(changeTone(12)).toEqual({ direction: 'up', mood: 'good' });
    expect(changeTone(12, true)).toEqual({ direction: 'up', mood: 'bad' });
    expect(changeTone(-3.5)).toEqual({ direction: 'down', mood: 'bad' });
    expect(changeTone(-3.5, true)).toEqual({ direction: 'down', mood: 'good' });
  });

  it('is steady and neutral at zero, whatever inverse says', () => {
    expect(changeTone(0)).toEqual({ direction: 'steady', mood: 'neutral' });
    expect(changeTone(0, true)).toEqual({ direction: 'steady', mood: 'neutral' });
  });
});

describe('changeText', () => {
  it('shows a signed percentage and speaks a sentence, in French', () => {
    expect(plain(changeText(12, 'par rapport au mois dernier', fr))).toEqual({ shown: '+12 %', spoken: 'en hausse de 12 % par rapport au mois dernier' });
    const down = plain(changeText(-3.5, undefined, fr));
    expect(down.shown).toMatch(/^[-−]3,5 %$/);
    expect(down.spoken).toBe('en baisse de 3,5 %');
  });

  it('shows a signed percentage and speaks a sentence, in English', () => {
    expect(plain(changeText(12, 'compared to last month', en))).toEqual({ shown: '+12%', spoken: 'up 12% compared to last month' });
  });

  it('has no sign and says steady at zero', () => {
    expect(plain(changeText(0, 'par rapport au mois dernier', fr))).toEqual({ shown: '0 %', spoken: 'stable par rapport au mois dernier' });
    expect(plain(changeText(0, undefined, en))).toEqual({ shown: '0%', spoken: 'steady' });
  });
});
