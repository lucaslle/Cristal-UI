import { h } from '@stencil/core';
import { iconBold, iconItalic, iconLink, iconList, iconListOrdered } from '../icons/paths';
import type { AdvancedMessages } from './i18n-advanced';

/** Les formats de la barre, dans l'ordre : commande execCommand, nom du bouton, icône. */
export const FORMATS = [
  ['bold', 'bold', iconBold],
  ['italic', 'italic', iconItalic],
  ['insertUnorderedList', 'bulletList', iconList],
  ['insertOrderedList', 'numberedList', iconListOrdered],
] as const;

/** Raccourcis : Ctrl ou Cmd + B, I, K ; Ctrl ou Cmd + Maj + 8 et 7 pour les listes (code de la touche, quelle que soit la disposition). */
export const shortcut = (event: KeyboardEvent) =>
  !(event.ctrlKey || event.metaKey) || event.altKey
    ? undefined
    : event.shiftKey
      ? { Digit8: 'insertUnorderedList', Digit7: 'insertOrderedList' }[event.code]
      : { b: 'bold', i: 'italic', k: 'link' }[event.key.toLowerCase()];

const Icon = ({ paths }: { paths: readonly string[] }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d={paths.join('')} />
  </svg>
);

interface ToolbarProps {
  m: AdvancedMessages;
  states: Record<string, boolean>;
  disabled: boolean;
  onFormat: (command: string) => void;
  onLink: () => void;
}

/** Barre de mise en forme : un seul arrêt de Tab (cr-toolbar). Un appui ne prend pas le focus, la sélection reste dans le texte. */
export const RichToolbar = ({ m, states, disabled, onFormat, onLink }: ToolbarProps) => (
  <cr-toolbar class="toolbar" part="toolbar" label={m.formatting} onMouseDown={(event: MouseEvent) => event.preventDefault()}>
    {FORMATS.map(([command, name, paths]) => (
      <button type="button" class="tool" aria-label={m[name]} title={m[name]} aria-pressed={String(!!states[command])} disabled={disabled} onClick={() => onFormat(command)}>
        <Icon paths={paths} />
      </button>
    ))}
    <button type="button" class="tool" aria-label={m.link} title={m.link} aria-pressed={String(!!states.link)} disabled={disabled} onClick={onLink}>
      <Icon paths={iconLink} />
    </button>
  </cr-toolbar>
);

interface LinkProps {
  m: AdvancedMessages;
  href: string;
  error: string;
  existing: boolean;
  inputRef: (el: HTMLInputElement) => void;
  onApply: () => void;
  onRemove: () => void;
  onClose: () => void;
}

/** Formulaire du lien, sous la barre : adresse, Appliquer et, sur un lien existant, Retirer. Échap le ferme. */
export const LinkForm = (p: LinkProps) => (
  <div
    class="link-form"
    part="link-form"
    role="group"
    aria-label={p.m.link}
    onKeyDown={(event: KeyboardEvent) => {
      if (event.key !== 'Escape' && !(event.key === 'Enter' && (event.target as Element).localName === 'input')) return;
      event.preventDefault();
      event.stopPropagation();
      event.key === 'Escape' ? p.onClose() : p.onApply();
    }}
  >
    <label class="label" htmlFor="link">
      {p.m.linkAddress}
    </label>
    <div class="link-row">
      <input ref={p.inputRef} id="link" class="control" type="text" inputMode="url" autocomplete="url" value={p.href} aria-invalid={p.error ? 'true' : undefined} aria-describedby={p.error ? 'link-error' : undefined} />
      <cr-button size="s" variant="secondary" onClick={p.onApply}>
        {p.m.applyLink}
      </cr-button>
      {p.existing && (
        <cr-button size="s" variant="link" onClick={p.onRemove}>
          {p.m.removeLink}
        </cr-button>
      )}
    </div>
    {p.error && (
      <span class="error" id="link-error">
        {p.error}
      </span>
    )}
  </div>
);
