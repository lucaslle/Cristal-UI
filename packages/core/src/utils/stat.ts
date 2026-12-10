import type { DataMessages } from './i18n-data';

export type ChangeDirection = 'up' | 'down' | 'steady';
export type ChangeMood = 'good' | 'bad' | 'neutral';

/** Sens de l'évolution (selon son signe) et son effet (bon ou mauvais) : inverse dit que la hausse est défavorable. */
export const changeTone = (change: number, inverse = false): { direction: ChangeDirection; mood: ChangeMood } => {
  const direction: ChangeDirection = change > 0 ? 'up' : change < 0 ? 'down' : 'steady';
  const mood: ChangeMood = direction === 'steady' ? 'neutral' : (direction === 'up') !== inverse ? 'good' : 'bad';
  return { direction, mood };
};

// signDisplay vient de es2020.intl, au-delà de la lib es2017 du projet.
const percent = (locale: string, signed: boolean) =>
  new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1, signDisplay: signed ? 'exceptZero' : 'auto' } as Intl.NumberFormatOptions);

/** L'évolution affichée (« +12 % ») et la phrase lue (« en hausse de 12 % par rapport au mois dernier »), change en pour cent. */
export const changeText = (change: number, period: string | undefined, m: DataMessages) => {
  const size = percent(m.locale, false).format(Math.abs(change) / 100);
  return {
    shown: percent(m.locale, true).format(change / 100),
    spoken: change > 0 ? m.changeUp(size, period) : change < 0 ? m.changeDown(size, period) : m.changeSteady(period),
  };
};
