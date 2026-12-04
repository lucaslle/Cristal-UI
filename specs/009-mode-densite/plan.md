# Implementation Plan: Mode densité

**Branch**: `009-mode-densite` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/009-mode-densite/spec.md`

## Summary

Trois classes, `cr-density-compact`, `cr-density-normal` et `cr-density-comfortable`, livrées dans la feuille de tokens. Posée sur un conteneur, une classe règle les **variables publiques des composants** (spec 007) d'un cran vers le bas ou vers le haut, à partir des tokens : hauteur des champs, des boutons, des options, de la pagination, et marges des cartes, modales, tiroirs, alertes, accordéons, fenêtres contextuelles et lignes de tableau. L'héritage CSS fait le reste.

- La plus proche l'emporte. `cr-density-normal` remet les valeurs par défaut.
- Une taille précisée sur le composant l'emporte : le bouton passe sa taille dans la variable publique. Le tableau ne pose sa densité que si elle est précisée ou mémorisée.
- Rien ne change sans classe, et les composants de visualisation ne changent jamais.
- Quatre variables nouvelles : `--cr-option-height`, `--cr-palette-option-height`, `--cr-pagination-height` et `--cr-accordion-padding`.

## Technical Context

**Language/Version**: CSS, TypeScript 5, Stencil 4.45.2, style-dictionary.

**Primary Dependencies**: variables publiques de la spec 007 (lues avec repli, réglables depuis un conteneur) ; `--cr-field-height` de la spec 001 ; tokens `--cr-control-*` et `--cr-spacing-*`. Aucune dépendance nouvelle.

**Storage**: le choix de densité du tableau reste mémorisé comme aujourd'hui (`storageKey`).

**Testing** :
- **Captures** de la spec 011 sans régénération ;
- **Playwright e2e** : `density.spec.ts` et `density-a11y.spec.ts`, sur une page `/densite` ;
- **Vitest** : la densité effective du tableau.

**Target Platform**: navigateurs à jour (l'héritage des variables CSS suffit, rien de récent n'est requis).

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: aucun coût d'exécution. Le tableau lit `--cr-density` une fois au chargement et quand on lui demande sa densité.

**Constraints** :
- rendu par défaut identique ;
- cibles d'au moins 24 × 24 px en compact ;
- contour de focus entier ;
- fichiers de moins de 200 lignes ;
- doc en français et en anglais.

**Scale/Scope** :
- 1 fichier CSS de densité ;
- 4 variables nouvelles dans 5 composants (menus et listes, palette, pagination, accordéon) ;
- bouton et tableau retouchés ;
- 1 page de playground, 2 fichiers e2e, 1 page de doc.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Cibles d'au moins 24 px en compact (WCAG 2.5.8), contour de focus vérifié, axe dans 3 densités × 2 thèmes ; le texte ne rétrécit jamais. | Conforme |
| II. Web Components d'abord | Une classe CSS et l'héritage des variables : HTML, Vue, Angular et React de la même façon. | Conforme |
| III. Petit et lisible | Pas de composant conteneur ni de JavaScript, sauf la densité effective du tableau ; réutilise les variables de la spec 007. | Conforme |
| IV. Personnalisable par les tokens | Les crans sont des tokens : une marque qui change l'échelle voit la densité suivre. | Conforme |
| V. Testé à chaque niveau | Captures, e2e des hauteurs et des priorités, e2e d'accessibilité, Vitest de la logique du tableau. | Conforme |
| VI. Bilingue | Page « Densité » en français et en anglais. | Conforme |
| VII. Publication maîtrisée | Changeset `minor` pour les tokens et le core ; `density` du tableau devient optionnelle sans rupture. | Conforme |

**Re-check après Phase 1** : la recherche prend la hauteur des champs en compact et en confortable (R2), comme dans un bloc de champs. C'est documenté. Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/009-mode-densite/
├── plan.md               # Ce fichier
├── research.md           # Décisions R1 à R9
├── data-model.md         # Classes, crans, priorité, densité du tableau
├── quickstart.md         # Guide de validation
├── contracts/
│   └── densite.md        # Usage, garanties, limites
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/tokens/
├── src/density.css                   # NOUVEAU : les trois classes
└── config.json / build               # ajoute density.css à la fin de tokens.css

packages/core/src/
├── global/popup.css                  # --cr-option-height
├── components/cr-select/…, cr-command-palette/…, cr-pagination/…, cr-accordion-item/…   # variables nouvelles
├── components/cr-button/cr-button.css   # size → --cr-button-height publique
├── components/cr-table/…, utils/table-density.ts   # NOUVEAU : densité effective
packages/core/test/table-density.test.ts            # NOUVEAU

playground/next/
├── app/densite/page.tsx (+ sections)               # NOUVEAU : back-office, paiement
└── tests/{density,density-a11y}.spec.ts            # NOUVEAU

docs/content/docs/densite(.fr).mdx, docs/demos/density*.tsx (+ en/)   # NOUVEAU

.changeset/mode-densite.md
```

**Structure Decision**: monorepo existant, sans nouveau paquet. La densité vit dans la feuille de tokens, et chaque composant ne lit que des variables.

## Ordre de réalisation

1. **Classes de densité et variables nouvelles**, sans effet tant qu'aucune classe n'est posée. Captures sans régénération.
2. **US1, compact** (P1) : page `/densite`, `density.spec.ts` (compact), taille des cibles et contour de focus.
3. **US2, priorités** (P2) : taille du bouton en variable publique, densité effective du tableau.
4. **US3, confortable** (P3).
5. **Doc, changeset**, axe dans 3 densités × 2 thèmes, puis toute la suite.

## Risques

- **Une cible sous 24 px qui existe déjà** (croix d'étiquette, case de ligne) : on élargit sa zone cliquable sans changer le dessin. Les captures le vérifient.
- **Le tableau mémorise sa densité avec chaque disposition** (utils/table-columns.ts) : redimensionner une colonne enregistre aussi « normal », que personne n'a choisi. Il l'emporterait sur le conteneur. Décision :
  - désormais, la densité n'est enregistrée qu'après un choix dans la barre d'outils ;
  - une disposition déjà enregistrée avec « normal » est lue comme « pas de choix », parce qu'on ne peut pas la distinguer de la valeur par défaut ;
  - « compact » et « confortable » enregistrés restent des choix.
- **Des marges écrites en dur** dans les composants listés ne suivent pas la densité si elles ne passent pas par une variable. La liste des composants touchés est fixée par la spec, et le test mesure chacun.

## Complexity Tracking

Aucune violation de la constitution à justifier.
