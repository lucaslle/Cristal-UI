import { h } from '@stencil/core';
import { isRtl } from './dir';
import type { Messages } from './i18n';
import { Magnifier } from './illustrations';
import { iconClock } from '../icons/paths';

export const ROLL_MS = 1000;
/** Au plus 4 changements de mot (moins de 5 s) : un défilement sans fin gênerait la lecture (RGAA 13.8). */
export const MAX_ROLLS = 4;
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Texte indicatif suivi d'un mot qui défile (« Rechercher » puis « chaussures », « sacs »…). */
export const RollingPlaceholder = ({ placeholder, word, index }: { placeholder?: string; word: string; index: number }) => (
  <span class="placeholder" aria-hidden="true">
    {placeholder}{' '}
    <span class="window">
      <span class="word" key={index}>
        {word}
      </span>
    </span>
  </span>
);

/** Loupe dont le cercle s'efface, le manche pivote en tige et la pointe se trace : elle devient une flèche retour. */
export const MorphIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle class="lens" cx="10" cy="10" r="6" />
    <line class="shaft" x1="5" y1="12" x2="19" y2="12" />
    <polyline class="head" points="11 6 5 12 11 18" pathLength="1" />
  </svg>
);

export const ClockIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <path d={iconClock.join('')} />
  </svg>
);

/** Loupe qui secoue la tête, puis un « ? » apparaît dedans. */
export const NoResults = ({ query, m }: { query: string; m: Messages }) => (
  <div class="empty" part="empty">
    <Magnifier class="empty-icon" />
    <div>
      <strong>{m.noResultsFor(query)}</strong>
      <span class="hint">{m.noResultsHint}</span>
    </div>
  </div>
);

/** Fait voler le texte d'une puce jusqu'au début du champ ; le texte du champ reste transparent pendant le vol. */
export const flyTo = (text: HTMLElement, input: HTMLInputElement) => {
  const from = text.getBoundingClientRect();
  const to = input.getBoundingClientRect();
  const ghost = document.createElement('span');
  ghost.className = 'ghost';
  ghost.textContent = text.textContent;
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px` });
  (text.getRootNode() as ShadowRoot).appendChild(ghost);
  input.style.color = 'transparent';
  const land = () => {
    ghost.remove();
    input.style.color = '';
  };
  const field = getComputedStyle(input);
  const scale = parseFloat(field.fontSize) / parseFloat(getComputedStyle(text).fontSize);
  // Le texte se pose au début du champ : à droite en droite à gauche (le fantôme grandit depuis sa gauche).
  const dx = isRtl(input) ? to.right - parseFloat(field.paddingRight) - from.width * scale - from.left : to.left + parseFloat(field.paddingLeft) - from.left;
  const dy = to.top + (to.height - from.height) / 2 - from.top;
  ghost
    .animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${scale})` }], { duration: 380, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' })
    .finished.then(land, land);
};

interface RecentProps {
  recent: string[];
  m: Messages;
  disabled: boolean;
  onPick: (query: string, text: HTMLElement) => void;
}

/** Les recherches récentes, en pastilles ; un clic relance la recherche. */
export const RecentSearches = ({ recent, m, disabled, onPick }: RecentProps) => (
  <div class="recent">
    <span class="recent-title" id="recent-title">
      {m.recentSearches}
    </span>
    <ul aria-labelledby="recent-title">
      {recent.map((query) => (
        <li>
          <button type="button" class="chip" part="chip" disabled={disabled} onClick={(event) => onPick(query, (event.currentTarget as HTMLElement).querySelector('.chip-text')!)}>
            <ClockIcon />
            <span class="chip-text">{query}</span>
          </button>
        </li>
      ))}
    </ul>
  </div>
);
