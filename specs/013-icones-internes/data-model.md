# Data model : icônes internes

## Icône du jeu

- **Nom** : clé de `packages/core/src/icons/paths.ts` (`iconChevronDown`), élément `cr-icon-chevron-down`, composant React `CrIconChevronDown`.
- **Tracé** : liste de chaînes `d` sur une grille de 24 × 24.
- **Réglages de rendu des `cr-icon-*`** : trait de 2, bouts et jointures ronds, couleur du texte.
- **Nouvelle** : `iconGrip` (US3).

## Icônes internes tirées du jeu

Colonnes : endroit, icône du jeu, taille affichée (px), épaisseur du trait, jointure ronde aujourd'hui.

### US1 : même tracé, rendu identique

| Endroit | Icône | Taille | Trait | Jointure ronde |
|---|---|---|---|---|
| `utils/listbox-view.tsx` `.chevron` (liste déroulante) | chevron-down | 20 | 2 | non |
| `cr-popover.tsx` `.chevron` | chevron-down | 20 | 2 | non |
| `cr-menu.tsx` `.chevron` | chevron-down | 20 | 2 | non |
| `cr-accordion-item.tsx` `.chevron` | chevron-down | 20 | 2 | non |
| `utils/pagination.tsx` | chevron-left, chevron-right | 20 | 2 | oui |
| `utils/calendar-view.tsx` `NavIcon` (sélecteur de date) | chevron-left, chevron-right | 20 | 2 | oui |
| `utils/overlay.tsx` (modale, tiroir, palette) | close | 24 | 2 | non |
| `cr-alert.tsx` `.close` | close | 18 | 2 | non |
| `cr-grid-item.tsx` `.remove` | close | 14 | 2,2 | non |
| `cr-tag-input.tsx` `.remove` | close | 14 | 2,4 | non |
| `utils/listbox-view.tsx` `.check` (option choisie) | check | 20 | 2 | non |
| `cr-step.tsx` `.tick` | check | 16 | 3 | non |
| `cr-progress-steps.tsx` `.tick` (part `check`) | check | 16 | 3 | non |
| `utils/stepper-views.tsx` `.tick` | check | variable | 3 | non |
| `cr-code-block.tsx` (copié) | check | 16 | 2 | oui |
| `utils/search-views.tsx` (recherches récentes) | clock | 14 | 2 | non |

Les chevrons de la pagination et du calendrier reçoivent aujourd'hui leur tracé en chaîne : `'M15 6l-6 6 6 6'` et `'M9 6l6 6-6 6'` deviennent `iconChevronLeft` et `iconChevronRight`.

### US2 : tracé harmonisé, écart listé dans le changeset

| Endroit | Icône | Taille | Écart attendu |
|---|---|---|---|
| `cr-command-palette.tsx` `.search-icon` | search | 20 | loupe décalée d'un demi-pixel vers le bas et la droite |
| `utils/date-field.tsx` | calendar | 20 | cadre d'un pixel plus haut, anneaux plus écartés (8 et 16 au lieu de 9 et 15) |
| `cr-code-block.tsx` (copier) | copy | 16 | feuilles d'un pixel plus petites, coins moins arrondis |
| `cr-file-upload.tsx` `.icon` | upload | 28 | flèche au-dessus d'un trait au lieu d'un plateau |
| `cr-rating.tsx` `.icon` | star | CSS | étoile un peu plus petite (pointe à 3,5 au lieu de 3,2) |
| `utils/alert.tsx` `AlertIcon` | info, success, warning, error | 20 | cercle de rayon 9 au lieu de 10, signes redessinés |
| `utils/quantity-views.tsx` `.glyph` | plus, minus | 20 (trait 2,5) | aucun attendu : même forme |
| `cr-breadcrumb` séparateur (CSS) | chevron-right | ≈ 12 | chevron du jeu au lieu d'un angle de bordures |

### US3 : poignée ajoutée au jeu

| Endroit | Icône | Taille | Écart attendu |
|---|---|---|---|
| `cr-drawer.tsx` (déplaçable) | grip | 20 | points de rayon visible 2 au lieu de 1,5 |
| `cr-grid-item.tsx` `.handle` | grip | 16 | points de rayon visible 2 au lieu de 1,6 |

## Exceptions (FR-004)

**Pictogrammes sans équivalent, utilisés à un seul endroit** (8) :

| Endroit | Dessin | Raison |
|---|---|---|
| `utils/table-head.tsx` | flèches de tri | deux flèches dont une s'allume selon l'ordre |
| `utils/table-view.tsx` | épingle de colonne | propre au tableau |
| `cr-drawer.tsx` | coin de redimensionnement | grille de 16, propre au tiroir |
| `utils/pause-toggle.tsx` | lecture et pause | fond animé et météo, déjà partagé par ce module |
| `cr-switch.tsx` | marques de l'interrupteur | animées avec le curseur |
| `cr-avatar.tsx` | marques de statut | propres au badge de statut |
| `utils/card-layouts.tsx` | carte bancaire | propre au champ de carte |
| `utils/listbox-view.tsx` `.box` | case à cocher | case pleine animée, grille de 20 |

**Dessins qui ne sont pas des icônes** (17) : illustrations des états vides (`utils/illustrations.tsx`, 3), graphiques (`utils/chart-plot.tsx`, `utils/chart-shapes.tsx`), courbe (`cr-sparkline`), parcours par étapes en chemin et en jauge (`utils/stepper-views.tsx`, 2), vagues du fond (`cr-background`), bascule de thème (`utils/theme-toggle-views.tsx`, 3), loupe animée de la recherche (`utils/search-views.tsx`), chargement (`cr-loader`), puce et sans-contact de la carte dessinée (`utils/card-visual.tsx`, 2), tracé lumineux des fenêtres (`utils/popup-view.tsx`).

## Transformation au build

- **Entrée** : un module source qui contient `import { iconA, iconB } from '…/icons/paths'`.
- **Sortie** : l'import retiré ; `iconA.join('')` remplacé par la chaîne jointe ; chaque autre `iconA` remplacé par le tableau littéral.
- **Ignorés** : les modules de `src/icons/` (le jeu lui-même, ses éléments et ses exportations publiques).
