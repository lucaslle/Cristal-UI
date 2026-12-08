import { type Copy, sections, type ViewChange } from './changelog-copy';

/** Un changement : son texte, la consigne d'action s'il en a une, ses paquets, et sa version quand la liste mêle plusieurs versions. */
export function ChangeItem({ change, c, withVersion }: { change: ViewChange; c: Copy; withVersion?: boolean }) {
  return (
    <li className="changelog-change">
      {change.body}
      {change.action && (
        <div className="changelog-action">
          <strong>{c.todo}</strong>
          {change.action}
        </div>
      )}
      <p className="changelog-meta">
        {withVersion && <span>{`${c.version} ${change.version} · `}</span>}
        {c.packages} {change.packages.map((name) => `@cristal-ui/${name}`).join(', ')}
      </p>
    </li>
  );
}

/** Les rubriques non vides, dans l'ordre ; « Aucune action requise » quand on le demande pour la première. */
export function Sections({ changes, c, heading: Heading, withVersion, sayNone }: { changes: ViewChange[]; c: Copy; heading: 'h2' | 'h3'; withVersion?: boolean; sayNone?: boolean }) {
  return sections.map((section) => {
    const list = changes.filter((change) => change.section === section);
    if (!list.length && !(sayNone && section === 'action')) return null;
    return (
      <section key={section} className="changelog-section" data-section={section}>
        <Heading>{c.sections[section]}</Heading>
        {list.length ? (
          <ul>
            {list.map((change) => (
              <ChangeItem key={change.id} change={change} c={c} withVersion={withVersion} />
            ))}
          </ul>
        ) : (
          <p>{c.none}</p>
        )}
      </section>
    );
  });
}
