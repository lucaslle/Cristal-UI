import type { ReactNode } from 'react';

/** Une section de la référence d'API : titre, phrase d'exemple, puis un tableau nom et description. */
export function NamedTable({ title, lead, head, rows }: { title: string; lead: ReactNode; head: [string, string]; rows: { name: string; docs: string }[] }) {
  if (!rows.length) return null;
  return (
    <>
      <h3>{title}</h3>
      <p>{lead}</p>
      <table>
        <thead>
          <tr>
            <th>{head[0]}</th>
            <th>{head[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>
                <code>{row.name}</code>
              </td>
              <td>{row.docs}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
