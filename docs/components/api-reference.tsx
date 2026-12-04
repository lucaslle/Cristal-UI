import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import data from '@/generated/components.json';
import { NamedTable } from './api-sections';
import { statesOf } from './api-states';

// Écrit au build par scripts/sizes.mjs, mesuré sur la dernière version publiée ; absent en développement ou sans réseau.
const sizesFile = join(process.cwd(), 'generated/sizes.json');
const published: { version?: string; components: Record<string, number> } = existsSync(sizesFile) ? JSON.parse(readFileSync(sizesFile, 'utf8')) : { components: {} };
const kb = (bytes: number, locale: string) => (bytes / 1000).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

interface Doc {
  name: string;
  docs: string;
}

interface Prop extends Doc {
  type: string;
  default?: string;
  required: boolean;
}

interface EventDoc {
  event: string;
  detail: string;
  docs: string;
}

interface ComponentDoc {
  tag: string;
  props: Prop[];
  events: EventDoc[];
  slots: Doc[];
  parts: Doc[];
  styles: Doc[];
}

const components = data.components as unknown as ComponentDoc[];
const reactEvent = (event: string) => `on${event[0].toUpperCase()}${event.slice(1)}`;

const labels = {
  en: { size: (bytes: number, version: string) => `Gzipped size, imported alone: ${kb(bytes, 'en')} kB (version ${version}).`, props: 'Properties', prop: 'Property', default: 'Default', events: 'Events', fallback: 'default', parts: 'CSS parts', partsLead: 'To style it from outside:', name: 'name', vars: 'CSS variables', varsLead: 'Set on the element, on a container or on the page:', states: 'States', statesLead: 'To style the component in a given state:', state: 'State', meaning: 'Meaning' },
  fr: { size: (bytes: number, version: string) => `Poids compressé, importé seul : ${kb(bytes, 'fr-FR')} ko (version ${version}).`, props: 'Propriétés', prop: 'Propriété', default: 'Défaut', events: 'Événements', fallback: 'par défaut', parts: 'Parts CSS', partsLead: "Pour personnaliser le style depuis l'extérieur :", name: 'nom', vars: 'Variables CSS', varsLead: 'À poser sur le composant, sur un conteneur ou sur la page :', states: 'États', statesLead: 'Pour styler le composant dans un état :', state: 'État', meaning: 'Sens' },
};

// shortcut: les descriptions viennent des commentaires du code (en français) ; seuls les intitulés sont traduits.
export function ApiReference({ tag, lang = 'en' }: { tag: string; lang?: string }) {
  const l = labels[lang === 'fr' ? 'fr' : 'en'];
  const component = components.find((item) => item.tag === tag);
  if (!component) throw new Error(`Composant inconnu : ${tag}`);

  const size = published.components[tag];
  const states = statesOf(tag);

  return (
    <>
      {size !== undefined && published.version && <p>{l.size(size, published.version)}</p>}
      <h3>{l.props}</h3>
      <table>
        <thead>
          <tr>
            <th>{l.prop}</th>
            <th>Type</th>
            <th>{l.default}</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {component.props.map((prop) => (
            <tr key={prop.name}>
              <td>
                <code>{prop.name}</code>
                {prop.required && ' (obligatoire)'}
              </td>
              <td>
                <code>{prop.type}</code>
              </td>
              <td>{prop.default ? <code>{prop.default}</code> : '—'}</td>
              <td>{prop.docs}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {component.events.length > 0 && (
        <>
          <h3>{l.events}</h3>
          <table>
            <thead>
              <tr>
                <th>React</th>
                <th>
                  <code>event.detail</code>
                </th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {component.events.map((event) => (
                <tr key={event.event}>
                  <td>
                    <code>{reactEvent(event.event)}</code>
                  </td>
                  <td>
                    <code>{event.detail}</code>
                  </td>
                  <td>{event.docs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {component.slots.length > 0 && (
        <>
          <h3>Slots</h3>
          <table>
            <thead>
              <tr>
                <th>Slot</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {component.slots.map((slot) => (
                <tr key={slot.name}>
                  <td>{slot.name ? <code>slot=&quot;{slot.name}&quot;</code> : l.fallback}</td>
                  <td>{slot.docs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <h3>{l.parts}</h3>
      <p>
        {l.partsLead} <code>{`${tag}::part(${l.name}) { … }`}</code>
      </p>
      <table>
        <thead>
          <tr>
            <th>Part</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {component.parts.map((part) => (
            <tr key={part.name}>
              <td>
                <code>{part.name}</code>
              </td>
              <td>{part.docs}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <NamedTable
        title={l.states}
        lead={
          <>
            {l.statesLead} <code>{`${tag}:state(${states[0]?.name}) { … }`}</code>
          </>
        }
        head={[l.state, l.meaning]}
        rows={states}
      />
      <NamedTable
        title={l.vars}
        lead={
          <>
            {l.varsLead} <code>{`${tag} { ${component.styles[0]?.name}: … }`}</code>
          </>
        }
        head={['Variable', 'Description']}
        rows={component.styles}
      />
    </>
  );
}
