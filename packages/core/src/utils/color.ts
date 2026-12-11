import type { AdvancedMessages } from './i18n-advanced';

/** `#rrggbb` en minuscules, depuis 3 ou 6 chiffres, avec ou sans #, en toute casse ; undefined sinon (transparence, nom de couleur). */
export const parseHex = (text: string) => {
  const digits = text.trim().replace(/^#/, '').toLowerCase();
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(digits)) return undefined;
  return `#${digits.length === 3 ? [...digits].map((d) => d + d).join('') : digits}`;
};

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Teinte (0 à 360 exclu), saturation et luminosité (0 à 100), non arrondies : l'aller-retour garde la couleur. */
export const hexToHsv = (hex: string) => {
  const [r, g, b] = channels(hex);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  const sector = !delta ? 0 : max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return { h: (sector * 60 + 360) % 360, s: max ? (delta / max) * 100 : 0, v: max * 100 };
};

export const hsvToHex = (h: number, s: number, v: number) => {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    const value = (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)));
    return Math.round(value * 255).toString(16).padStart(2, '0');
  };
  return `#${f(5)}${f(3)}${f(1)}`;
};

/** Teinte, saturation et luminosité d'une couleur ; un gris, qui n'a pas de teinte, garde celle de la barre (hue). */
export const followHsv = (hex: string, hue: number) => {
  const next = hexToHsv(hex);
  return next.s === 0 || next.v === 0 ? { ...next, h: hue } : next;
};

const luminance = (hex: string) =>
  channels(hex)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);

/** Ratio de contraste WCAG 2 entre deux couleurs `#rrggbb`, de 1 à 21. */
export const contrastRatio = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

/** « 4,8:1 » : arrondi à une décimale dans la langue ; la conformité se juge sur la valeur exacte. */
export const formatRatio = (ratio: number, locale: string) =>
  `${new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(ratio)}:1`;

// Limite haute de chaque teinte nommée, dans l'ordre de hueNames ; le rouge revient au-delà de 340.
const HUES = [15, 45, 70, 160, 200, 255, 290, 340];

/** La couleur en mots : la teinte, puis « foncé », « clair » ou « grisé » ; gris, noir et blanc pour les couleurs sans teinte. */
export const colorWords = (hex: string, m: AdvancedMessages) => {
  const { h, s, v } = hexToHsv(hex);
  if (v < 15) return m.black;
  if (s < 12) return v > 92 ? m.white : m.grey;
  const index = HUES.findIndex((limit) => h < limit);
  const name = m.hueNames[index < 0 ? 0 : index];
  return m.shade(name, v < 50 ? m.dark : s >= 40 ? undefined : v > 85 ? m.light : m.greyish);
};

const AREA: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
const clamp = (value: number) => Math.min(Math.max(value, 0), 100);

/** Saturation et luminosité après une touche de la zone de nuances ; undefined pour une autre touche. */
export const areaKey = (key: string, shift: boolean, s: number, v: number): [number, number] | undefined => {
  if (key === 'Home') return [0, v];
  if (key === 'End') return [100, v];
  const step = AREA[key];
  const size = shift ? 10 : 1;
  return step && [clamp(s + step[0] * size), clamp(v + step[1] * size)];
};

/** « Contraste 5,4:1 conforme AA » ; vide sans couleur ou sans référence valide. */
export const contrastText = (value: string, reference: string | undefined, m: AdvancedMessages, locale: string) => {
  const other = reference && parseHex(reference);
  if (!other || !value) return '';
  const ratio = contrastRatio(value, other);
  return `${m.contrast(formatRatio(ratio, locale))} ${ratio >= 4.5 ? m.passesAA : m.failsAA}`;
};

/** Couleurs d'une liste séparée par des virgules, les invalides ignorées. */
export const parseList = (list = '') => list.split(',').map(parseHex).filter((hex): hex is string => !!hex);
