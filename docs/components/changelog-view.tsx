'use client';

import { CrBadge, CrSelect } from '@cristal-ui/react';
import { useEffect, useState } from 'react';
import { copy, type ViewVersion } from './changelog-copy';
import { Sections } from './changelog-item';

const ALL = 'all';

/** Écrit le choix dans l'adresse, sans recharger : un lien partagé redonne la même vue. */
const writeFrom = (from?: string) => {
  const url = new URL(location.href);
  if (from) url.searchParams.set('from', from);
  else url.searchParams.delete('from');
  history.replaceState(history.state, '', url);
};

/** Toutes les versions, ou ce qui a changé depuis la version choisie (?from=), regroupé par rubrique. */
export function ChangelogView({ versions, lang }: { versions: ViewVersion[]; lang: 'en' | 'fr' }) {
  const c = copy[lang];
  const [from, setFrom] = useState<string>();
  useEffect(() => setFrom(new URLSearchParams(location.search).get('from') ?? undefined), []);

  const latest = versions[0]?.version;
  const index = versions.findIndex(({ version }) => version === from);
  // Les versions sont rangées de la plus récente à la plus ancienne : celles d'avant l'index sont plus récentes.
  const since = index > 0 ? versions.slice(0, index).flatMap(({ changes }) => changes) : undefined;
  const notice = from && !since ? (from === latest ? c.latest(from) : c.unknown(from)) : undefined;
  const summary = since
    ? c.summarySince(since.length, from!, since.filter(({ section }) => section === 'action').length)
    : c.summaryAll(versions.reduce((sum, { changes }) => sum + changes.length, 0), versions.length);

  return (
    <div className="changelog">
      <CrSelect
        label={c.pick}
        value={since ? from : ALL}
        onCrChange={(event) => {
          const value = event.detail as string;
          const next = value === ALL ? undefined : value;
          setFrom(next);
          writeFrom(next);
        }}
      >
        <option value={ALL}>{c.all}</option>
        {versions.slice(1).map(({ version }) => (
          <option key={version} value={version}>
            {version}
          </option>
        ))}
      </CrSelect>
      <p role="status" className="changelog-summary">
        {notice && <span>{notice} </span>}
        {summary}
      </p>
      {since ? (
        <Sections changes={since} c={c} heading="h2" withVersion sayNone />
      ) : (
        versions.map(({ version, date, type, changes }) => (
          <section key={version} className="changelog-version">
            <h2 id={`v${version.replaceAll('.', '-')}`}>{`${c.version} ${version}`}</h2>
            <p className="changelog-meta">
              <CrBadge variant={type === 'major' ? 'danger' : type === 'minor' ? 'primary' : 'neutral'}>{c.types[type]}</CrBadge>
              {date && <time dateTime={date.iso}>{date.label}</time>}
            </p>
            <Sections changes={changes} c={c} heading="h3" />
          </section>
        ))
      )}
    </div>
  );
}
