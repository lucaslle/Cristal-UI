// Format d'un changeset bilingue (specs/012-page-nouveautes/contracts/changeset-bilingue.md) :
// <!-- fr --> puis <!-- en -->, et une consigne d'action en citation « **À faire :** » / « **To do:** » dans chaque bloc.

const MARKER = /^<!-- (fr|en) -->\s*$/;
const LABEL = { fr: /^>\s*\*\*À faire\s?:\*\*\s*/, en: /^>\s*\*\*To do:\*\*\s*/ };

/** Sépare le texte et la consigne d'un bloc d'une langue. */
const splitAction = (lines, lang) => {
  const start = lines.findIndex((line) => LABEL[lang].test(line));
  if (start < 0) return { text: lines.join('\n').trim() };
  let end = start + 1;
  while (end < lines.length && lines[end].startsWith('>')) end++;
  const quote = lines.slice(start, end).map((line, index) => (index ? line.replace(/^>\s?/, '') : line.replace(LABEL[lang], '')));
  return { text: [...lines.slice(0, start), ...lines.slice(end)].join('\n').trim(), action: quote.join('\n').trim() };
};

/** Texte d'un changeset ou d'une entrée de journal → { fr?, en?, action: { fr?, en? } } ; sans marqueur, le texte est en anglais. */
export const splitLanguages = (markdown) => {
  const blocks = {};
  let lang = 'en';
  for (const line of markdown.split('\n')) {
    const marker = line.match(MARKER);
    if (marker) lang = marker[1];
    else (blocks[lang] ??= []).push(line);
  }
  const result = { action: {} };
  for (const [blockLang, lines] of Object.entries(blocks)) {
    const { text, action } = splitAction(lines, blockLang);
    if (text) result[blockLang] = text;
    if (action) result.action[blockLang] = action;
  }
  return result;
};

const NAMES = { fr: 'texte français', en: 'texte anglais' };

/** Problèmes d'un fichier de .changeset/ : langue manquante, consigne sans traduction, version majeure sans consigne. */
export const changesetProblems = (file, content) => {
  const [, header = '', body = content] = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/) ?? [];
  const { action, ...text } = splitLanguages(body);
  // Le marqueur est exigé : sans lui, un texte français serait lu comme de l'anglais.
  const missing = ['fr', 'en'].filter((lang) => !new RegExp(`^<!-- ${lang} -->\\s*$`, 'm').test(body) || !text[lang]);
  const problems = missing.map((lang) => `${file} : ${NAMES[lang]} manquant (<!-- ${lang} -->).`);
  if (action.fr && !action.en) problems.push(`${file} : consigne « À faire » sans sa traduction (To do).`);
  if (action.en && !action.fr) problems.push(`${file} : consigne « To do » sans sa traduction (À faire).`);
  if (/:\s*['"]?major['"]?\s*$/m.test(header) && !(action.fr && action.en)) problems.push(`${file} : une version majeure demande une consigne dans les deux langues.`);
  return problems;
};
