import data from '@/generated/changelog.json';
import { Markdown } from 'fumadocs-core/content/md';
import Link from 'fumadocs-core/link';
import { copy, type Section, type ViewVersion } from './changelog-copy';
import { ChangelogView } from './changelog-view';

type Lang = 'en' | 'fr';
type Texts = Partial<Record<Lang, string>>;

// Écrit au build par scripts/changelog.mjs, à partir des trois journaux de modifications.
const { versions, components } = data as unknown as {
  versions: { version: string; date: string | null; type: ViewVersion['type']; changes: { id: string; packages: string[]; section: Section; text: Texts; action: Texts }[] }[];
  components: Record<string, string>;
};
const tags = Object.keys(components).sort((a, b) => b.length - a.length);
const tagPattern = new RegExp(`(?<![\\w-])(${tags.join('|')})(?![\\w-])`, 'g');

/** Lie à sa page la première mention de chaque balise documentée : en texte, ou seule dans un code en ligne ; jamais dans un bloc de code. */
const linkTags = (markdown: string, lang: Lang) => {
  const seen = new Set<string>();
  const link = (tag: string, label: string) => (seen.has(tag) ? label : (seen.add(tag), `[${label}](/${lang}/docs/composants/${components[tag]})`));
  return markdown
    .split(/(```[\s\S]*?```)/)
    .map((block, fenced) =>
      fenced % 2
        ? block
        : block
            .split(/(`[^`\n]*`)/)
            .map((part, code) =>
              code % 2
                ? components[part.slice(1, -1)]
                  ? link(part.slice(1, -1), part)
                  : part
                : // Une balise écrite en texte (« sur <html> ») reste du texte : le rendu Markdown écarte le HTML brut.
                  part.replace(/<(?=[a-z/!])(?!https?:)/gi, '&lt;').replace(tagPattern, (tag) => link(tag, tag)),
            )
            .join(''),
    )
    .join('');
};

/** Le texte dans la langue de la page, sinon dans sa langue d'origine, marquée et signalée. */
function Text({ texts, lang }: { texts: Texts; lang: Lang }) {
  const source = texts[lang] !== undefined ? lang : lang === 'fr' ? 'en' : 'fr';
  const markdown = texts[source];
  if (markdown === undefined) return null;
  const body = <Markdown components={{ a: Link }}>{linkTags(markdown, lang)}</Markdown>;
  if (source === lang) return body;
  return (
    <div lang={source}>
      {body}
      <p className="changelog-original" lang={lang}>
        {copy[lang].original[source]}
      </p>
    </div>
  );
}

export function Changelog({ lang: pageLang = 'en' }: { lang?: string }) {
  const lang: Lang = pageLang === 'fr' ? 'fr' : 'en';
  const view: ViewVersion[] = versions.map(({ version, date, type, changes }) => ({
    version,
    type,
    date: date ? { iso: date, label: new Date(date).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' }) } : undefined,
    changes: changes.map(({ id, packages, section, text, action }) => ({
      id,
      version,
      packages,
      section,
      body: <Text texts={text} lang={lang} />,
      action: Object.keys(action).length ? <Text texts={action} lang={lang} /> : undefined,
    })),
  }));
  return <ChangelogView versions={view} lang={lang} />;
}
