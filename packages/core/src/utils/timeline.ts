const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Date d'un événement dans la langue : une date seule (2026-12-03) est lue et formatée en UTC, pour ne pas changer
 * de jour selon le fuseau ; une date avec heure est formatée avec l'heure, dans le fuseau de la page.
 * Une chaîne illisible est rendue telle quelle.
 */
export const formatEventDate = (date: string, locale: string) => {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  // dateStyle et timeStyle viennent de es2020.intl, au-delà de la lib es2017 du projet.
  const options = (DATE_ONLY.test(date) ? { dateStyle: 'long', timeZone: 'UTC' } : { dateStyle: 'long', timeStyle: 'short' }) as Intl.DateTimeFormatOptions;
  return new Intl.DateTimeFormat(locale, options).format(parsed);
};
