# Implementation Plan: Icônes internes tirées du jeu d'icônes

**Branch**: `013-icones-internes` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/013-icones-internes/spec.md`

## Summary

Les composants importent leurs icônes depuis le jeu (`src/icons/paths.ts`) au lieu de les recopier. Ils gardent leur propre `<svg>`, avec leur taille et leur épaisseur ; seul le tracé vient du jeu.

- **Sans poids de plus** : une petite transformation au build écrit le tracé importé dans le fichier du composant. Aucun module partagé n'apparaît, et le fichier publié est le même qu'aujourd'hui pour les icônes identiques (R1).
- **US1** : 16 icônes au même tracé (chevrons, croix, coches, horloge), captures identiques.
- **US2** : 8 harmonisations (loupe, calendrier, copier, déposer, étoile, pictogrammes d'alerte, plus et moins, séparateur du fil d'Ariane), chacune listée dans le changeset.
- **US3** : `iconGrip` ajoutée au jeu, utilisée par le tiroir et la tuile de grille.
- **Garde-fou** : un test échoue si un tracé du jeu est réécrit ailleurs dans `src/`.

## Technical Context

**Language/Version**: TypeScript 5, TSX, CSS, Stencil 4.45.2 (Rollup).

**Primary Dependencies**: le jeu d'icônes de la PR #52 (fusionnée) ; captures et mesure du poids de la spec 011. Aucune dépendance nouvelle.

**Storage**: N/A.

**Testing** :
- **Captures** (spec 011) : identiques en US1 ; en US2 et US3, seules les images des composants concernés sont régénérées, puis relues ;
- **Vitest** : la transformation au build, et l'absence de copie de tracé ;
- **Playwright e2e** : les suites existantes, sans modification (SC-006) ;
- **Poids** : `sizes.mjs --baseline` contre les mesures de main.

**Target Platform**: navigateurs à jour, rendu serveur (`hydrate`).

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: aucun octet de plus par composant (FR-013) ; aucun coût d'exécution.

**Constraints** :
- rendu US1 identique au pixel près ;
- API, zones stylables et variables CSS inchangées ;
- fichiers de moins de 200 lignes ;
- doc en français et en anglais.

**Scale/Scope** :
- 1 transformation de build ;
- 26 endroits dans 23 fichiers, fil d'Ariane compris ;
- 1 icône ajoutée au jeu, avec son composant React ;
- 2 tests Vitest, un changeset.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Icônes décoratives, noms accessibles inchangés, `currentColor` en contraste élevé ; axe et e2e existants sans modification. | Conforme |
| II. Web Components d'abord | Le SVG reste dans le gabarit du composant ; aucun élément `cr-icon-*` requis, rendu serveur inchangé. | Conforme |
| III. Petit et lisible | Une transformation de build d'environ 15 lignes, justifiée par FR-013 et mesurée contre deux solutions sans elle (voir Complexity Tracking). Pas de fonction `Icon` partagée. | Conforme, justifié |
| IV. Personnalisable par les tokens | Rien ne change : couleur du texte, tailles des composants. | Conforme |
| V. Testé à chaque niveau | Captures, Vitest (transformation, source unique), e2e existants, mesure du poids. | Conforme |
| VI. Bilingue | Page « Icônes » (40 icônes, poignée) en français et en anglais. | Conforme |
| VII. Publication maîtrisée | Changeset `patch` pour le core et React, avec la liste des harmonisations. | Conforme |

**Re-check après Phase 1** : la recherche garde en US1 la jointure d'aujourd'hui (R2), pour tenir SC-003. Les `cr-icon-*` ont des jointures rondes, donc la pointe d'un chevron bas diffère à peine entre une `cr-icon-chevron-down` et la liste déroulante. Toujours conforme ; décision à confirmer par le mainteneur.

## Project Structure

### Documentation (this feature)

```text
specs/013-icones-internes/
├── plan.md               # Ce fichier
├── research.md           # Décisions R1 à R8, mesures du poids
├── data-model.md         # Chaque icône interne, son icône du jeu, les exceptions
├── quickstart.md         # Guide de validation
├── contracts/
│   └── icones-internes.md   # Ce qui change, ce qui ne change pas
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/
├── stencil.config.ts                 # rollupPlugins.before: [inlineIcons()]
├── scripts/inline-icons.ts           # NOUVEAU : tracé importé écrit au build
├── src/icons/paths.ts                # + iconGrip
├── src/utils/{listbox-view,pagination,calendar-view,overlay,stepper-views,search-views,date-field,alert,quantity-views}.tsx
├── src/components/cr-{popover,menu,accordion-item,alert,grid-item,tag-input,step,progress-steps,code-block,command-palette,file-upload,rating,drawer,breadcrumb}/…
├── src/components/cr-alert/cr-alert.css        # délai de l'animation sur :not(:first-child)
├── src/components/cr-breadcrumb/cr-breadcrumb.css   # séparateur en SVG
└── test/{icons,inline-icons}.test.ts           # source unique, transformation

packages/react/src/icons.tsx          # + CrIconGrip
docs/content/docs/composants/icones(.fr).mdx    # 40 icônes
playground/next/tests/visual/__screenshots__/   # images US2 et US3 régénérées
.changeset/icones-internes.md
```

**Structure Decision**: monorepo existant, sans nouveau paquet ni nouveau module partagé. Le jeu reste la seule source ; la transformation vit avec les autres scripts de build du core.

## Ordre de réalisation

1. **Mesures de main**, puis **transformation au build** et son test. Aucune icône migrée : le build publié est identique.
2. **US1** (P1) : 16 icônes, captures identiques, poids inchangé. Test de source unique pour les tracés de l'US1.
3. **US2** (P2) : 8 harmonisations, captures des composants concernés régénérées et relues, écarts dans le changeset.
4. **US3** (P3) : `iconGrip` dans le jeu, React, doc ; tiroir et tuile.
5. **Toute la suite**, poids contre main, changeset.

## Risques

- **Le fil d'Ariane** passe d'un pseudo-élément CSS à du SVG dans le gabarit : du JSX en plus, du CSS en moins. C'est le seul composant où FR-013 peut casser. Si la mesure dépasse, dessiner le séparateur une fois et le réutiliser par `<use>` ; à mesurer avant de choisir.
- **L'horloge** : cercle en arcs dans le jeu, `<circle>` aujourd'hui (R3). Un pixel de différence la ferait passer dans les harmonisations.
- **La transformation** repose sur une expression régulière : un import écrit autrement (sur plusieurs lignes, renommé avec `as`) ne serait pas remplacé. Le build resterait juste, mais un module partagé apparaîtrait. La mesure du poids le verrait, et le test couvre la forme sur plusieurs lignes.
- **Animation de l'alerte** : trois tracés au lieu de deux pour `info` et `danger`. Le délai passe à tous les tracés après le contour (R4) ; à vérifier à l'œil, avec et sans « réduire les animations ».

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Transformation Rollup au build (III, « pas d'abstraction ») | FR-013 : aucun composant ne doit grossir | Importer le tracé sans transformation : + 68 à + 76 octets par composant (mesure de la spec 011), + 23 à + 35 en bundle unique. Fonction `Icon` partagée : + 185 à + 207. |
