# Data model : tokens complets et variables CSS documentées

## Nouveaux tokens (`@cristal-ui/tokens`)

| Famille | Token | Clair | Sombre | Source |
|---|---|---|---|---|
| Rayon | `--cr-radius-s` | `4px` | — | `src/size.json` |
| Rayon | `--cr-radius-pill` | `999px` | — | `src/size.json` |
| Ombre | `--cr-shadow-s` | `0 1px 2px color-mix(in oklab, var(--cr-color-text) 6%, transparent)` | même expression | `src/size.json`, `dark/color.json` |
| Ombre | `--cr-shadow-l` | `0 16px 48px rgba(17, 24, 39, 0.24)` | même valeur | idem |
| Empilement | `--cr-z-tooltip` | `10` | — | `src/size.json` |
| Empilement | `--cr-z-toast` | `1000` | — | idem |
| Durée | `--cr-duration-fast`, `-medium`, `-slow` | `0.15s`, `0.2s`, `0.3s` | — | `src/motion.json` (nouveau) |
| Courbe | `--cr-ease-standard`, `-in`, `-out`, `-bounce` | `cubic-bezier(0.2, 0.8, 0.2, 1)`, `ease-in`, `ease-out`, `cubic-bezier(0.3, 1.5, 0.5, 1)` | — | idem |
| Police | `--cr-font-size-xs`, `--cr-font-size-xl` | `11px`, `20px` | — | `src/font.json` |
| Ligne | `--cr-line-height-tight`, `-normal`, `-relaxed` | `1.3`, `1.5`, `1.6` | — | idem |
| Couleur | `--cr-color-warning` | `#d97706` | `#d97706` | `src/color.json`, `dark/color.json` |

**Règles** :
- Aucun token existant n'est renommé ni changé (FR-002).
- Une valeur de composant n'est remplacée que si elle est **égale** au token.
- Les tokens se règlent à la racine (`:root`) ou sur un sous-arbre `.cr-theme`, comme les autres.

## Valeurs qui restent propres au composant

| Nature | Exemples | Raison |
|---|---|---|
| Forme ronde | `border-radius: 50%` (avatar, statut, poignée) | ronde par nature, même avec des rayons à 0 |
| Détail de dessin | rayons de 1 à 3 px, ombres de poignée `0 1px 3px …` | taille liée au dessin |
| Ombre directionnelle | bord de colonne fixée `6px 0 8px -6px …` | pas une ombre portée |
| Halo coloré | étape active, quantité, carte de grille en relief | effet de marque, couleur principale |
| Signature | météo, carte bancaire, erreur animée, nombre animé, fond animé, bascule de thème | rythme et dessin propres |
| Durée ou ressort voisin | `0.25s`, `0.35s`, `cubic-bezier(0.3, 1.4, 0.5, 1)` | pas égal à un token |
| `z-index` interne | -1 à 5 | ordre des couches dans le composant |

## Variables de composant

**Modèle** :

```css
/* Lu, jamais défini : réglable depuis l'élément, un conteneur ou la racine. */
.box { background: var(--cr-field-background, var(--_background)); }
/* Les variantes posent la variable privée. */
:host([variant='filled']) { --_background: var(--cr-color-primary-subtle); }
```

- **Publique** : `--cr-<composant>-<propriété>`, avec un commentaire `@prop` (rôle, défaut).
- **Privée** : préfixe `--_`, sans commentaire.

**Variables existantes, classées** :

| Réglables (documentées) | Internes (non documentées) |
|---|---|
| `--cr-button-background`, `-background-hover`, `-color`, `-border`, `-height`, `-icon-size` | `--cr-accordion-fold`, `--cr-accordion-height` |
| `--cr-field-height` | `--cr-avatar-group-spring`, `--cr-avatar-shift` |
| `--cr-icon-size` | `--cr-badge-from` |
| `--cr-chart-height` | `--cr-date-from`, `--cr-date-spring` |
| `--cr-drawer-width`, `--cr-drawer-gap` | `--cr-drawer-from` |
| `--cr-table-head`, `-hover`, `-max-height`, `-row-padding` | `--cr-field-start`, `--cr-field-end` (largeurs mesurées) |
| `--cr-background-base`, `-color-1`, `-color-2`, `-color-3` | `--cr-pagination-spring`, `--cr-palette-spring` |
| `--cr-theme-toggle-day`, `-night`, `-sun`, `-moon` | `--cr-radio-flow`, `--cr-search-ease`, `--cr-switch-ease` |
| `--cr-weather-glass`, `-tint`, `-warm` | `--cr-segmented-from`, `--cr-segmented-spring` |
| `--cr-slider-thumb`, `--cr-alert-accent` (à confirmer en lisant leur usage) | `--cr-theme-toggle-ease` |

Une variable déjà citée dans la doc est réglable. Une variable posée par le code JavaScript ou par une animation est interne. Le classement final des deux cas « à confirmer » est noté dans les écarts de tasks.md.

**Variables nouvelles** (FR-012, FR-013) : voir research R8.

| Groupe | Variables |
|---|---|
| 16 champs | `--cr-field-background`, `--cr-field-border`, `--cr-field-radius`, `--cr-field-padding` |
| Bouton, bouton-icône | `--cr-button-radius`, `--cr-button-padding` |
| Carte, modale, tiroir, alerte, pastille, infobulle | `--cr-<composant>-background`, `-border`, `-radius`, `-padding` |
| Menu, fenêtre contextuelle | `--cr-popup-background`, `-border`, `-radius`, `-padding` |
| Tableau | `--cr-table-background`, `-border`, `-radius` |

## Documentation

| Où | Contenu |
|---|---|
| `ApiReference` | Section « Variables CSS » / « CSS variables » : nom, description avec la valeur par défaut, lus dans `styles` de `docs-json`. Absente pour un composant sans variable réglable. |
| Page « Thème » | Une section par famille de tokens, avec `TokenTable` clair et sombre, et l'ordre d'empilement expliqué. |
| `custom-elements.json`, `vscode-data.json` | Repris par la spec 011 sans changement : `cssProperties` vient des mêmes `@prop`. |
