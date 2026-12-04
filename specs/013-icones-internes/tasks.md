# Tasks: Icônes internes tirées du jeu d'icônes

**Input**: Design documents from `/specs/013-icones-internes/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/icones-internes.md, quickstart.md

**Tests**: inclus. La spec mesure l'absence de différence (SC-003), la source unique (SC-001, SC-002) et le poids (SC-005) ; le principe V impose un test unitaire pour la transformation au build. Les suites e2e existantes passent sans modification (SC-006).

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US3).

## Path Conventions

- Jeu : `packages/core/src/icons/paths.ts` ; React : `packages/react/src/icons.tsx`.
- Transformation : `packages/core/scripts/inline-icons.ts`, branchée dans `packages/core/stencil.config.ts`.
- Composants : `packages/core/src/components/cr-*/` et `packages/core/src/utils/` (liste complète dans data-model.md).
- Tests : unitaires dans `packages/core/test/` (Vitest, `--maxWorkers=2`) ; e2e dans `playground/next/tests/` (`--project=e2e`, `--workers=2`) ; captures `pnpm --filter playground-next visual`.
- Mesures de main : `/tmp/…/mesures-de-main.json` (hors du dépôt), prises en T002.

Règles pour toutes les tâches :
- Le composant garde son `<svg>`, sa taille, son épaisseur, sa jointure, sa classe, sa zone stylable et `aria-hidden` ; seul l'attribut `d` vient du jeu, joint en un seul chemin (`iconX.join('')`), sauf l'alerte (R4).
- L'import s'écrit `import { iconA, iconB } from '…/icons/paths';`, jamais renommé avec `as`.
- Chaque fichier reste sous 200 lignes.

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 [P] Créer .changeset/icones-internes.md : `patch` pour `@cristal-ui/core` et `@cristal-ui/react` ; les icônes des composants viennent du jeu, la poignée `grip` rejoint le jeu, la liste des harmonisations sera complétée en US2 et US3. En français puis en anglais.
- [X] T002 Builder main tel quel et enregistrer les mesures : `node scripts/sizes.mjs --json mesures-de-main.json` dans packages/core, fichier gardé hors du dépôt.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose** : la transformation au build et son test ; aucune icône migrée, le build publié ne change pas.

- [X] T003 [P] Créer packages/core/test/inline-icons.test.ts : sur un extrait de code, l'import `{ iconClose, iconCheck } from '../../icons/paths'` (sur une ligne, puis sur plusieurs) est retiré ; `iconClose.join('')` devient la chaîne `"M6 6l12 12M18 6L6 18"` ; un `iconCheck` seul devient le tableau littéral ; un module de `src/icons/` et un module sans cet import ne sont pas touchés. Le voir échouer.
- [X] T004 Créer packages/core/scripts/inline-icons.ts selon data-model.md (« Transformation au build ») : `transform(code, id)` qui remplace d'abord `iconX.join('')` par la chaîne jointe, puis chaque `iconX` restant par `JSON.stringify` du tableau, et retire l'import. Brancher `rollupPlugins: { before: [inlineIcons()] }` dans stencil.config.ts. Faire passer T003.
- [X] T005 Build : `sizes.mjs --baseline` identique aux mesures de T002, captures sans régénération.

---

## Phase 3: User Story 1 - Les icônes identiques viennent du jeu (Priority: P1) 🎯 MVP

**Goal** : 16 icônes au même tracé tirées du jeu, sans aucun effet visible ni poids de plus.

**Independent Test** : quickstart.md, scénarios « US1 migrée », « Aucune copie », « Une modification, partout » et « Poids ».

### Tests for User Story 1

- [X] T006 [US1] Dans packages/core/test/icons.test.ts, ajouter « no component copies a path of the set » : pour chaque tracé du jeu d'au moins 10 caractères (et pour chaque tracé joint d'une icône à plusieurs tracés), aucun fichier `.tsx`, `.ts` ou `.css` de `src/` hors de `src/icons/` ne le contient. Le voir échouer (chevrons, croix, coches, horloge aujourd'hui).

### Implementation for User Story 1

- [X] T007 [P] [US1] Chevron bas : utils/listbox-view.tsx (`.chevron`), cr-popover.tsx, cr-menu.tsx, cr-accordion-item.tsx prennent `iconChevronDown.join('')`. Chevrons gauche et droite : utils/pagination.tsx et utils/calendar-view.tsx (et leurs appelants qui passent `'M15 6l-6 6 6 6'` ou `'M9 6l6 6-6 6'`) prennent `iconChevronLeft` et `iconChevronRight`.
- [X] T008 [P] [US1] Croix : utils/overlay.tsx (modale, tiroir, palette ; 24 px), cr-alert.tsx (18 px), cr-grid-item.tsx (14 px, trait 2,2), cr-tag-input.tsx (14 px, trait 2,4) prennent `iconClose.join('')`.
- [X] T009 [P] [US1] Coche : utils/listbox-view.tsx (`.check`), cr-step.tsx, cr-progress-steps.tsx (part `check`), utils/stepper-views.tsx (trait 3), cr-code-block.tsx (état copié) prennent `iconCheck.join('')`. Horloge : utils/search-views.tsx (recherches récentes, 14 px) prend `iconClock.join('')` dans un seul `<path>` à la place de `<circle>` et `<path>` (R3).
- [X] T010 [US1] Build, puis : T006 passe ; captures sans régénération (si l'horloge seule diffère d'un pixel, la passer dans les harmonisations du changeset, R3) ; `sizes.mjs --baseline` : aucun composant au-dessus de sa mesure de T002 ; vérifier dans dist/components que la croix de cr-dialog est la chaîne d'aujourd'hui, sans module partagé nouveau.
- [X] T011 [US1] « Une modification, partout » (SC-002) : changer temporairement `iconClose` dans paths.ts, builder, vérifier que la modale, le tiroir, la palette, l'alerte, la tuile et l'étiquette changent (captures en échec sur ces seuls composants), puis annuler.
- [X] T012 [US1] Suites e2e des composants touchés sans modification (accessibilité des boutons, rendu serveur `ssr.spec.ts`, zones de `parts.spec.ts`), puis toute la suite e2e.

**Checkpoint** : US1 livrable ; chevrons, croix, coches et horloge n'existent plus qu'une fois.

---

## Phase 4: User Story 2 - Les icônes proches sont harmonisées (Priority: P2)

**Goal** : un seul dessin par idée ; chaque écart visible dans les captures et décrit dans le changeset.

**Independent Test** : quickstart.md, scénarios « US2 et US3 », « Animations » et « Poids ».

### Implementation for User Story 2

- [X] T013 [P] [US2] cr-command-palette.tsx (`iconSearch`), utils/date-field.tsx (`iconCalendar`), cr-file-upload.tsx (`iconUpload`), cr-code-block.tsx (`iconCopy`, à la place du `<g>` rectangle et chemin) : un seul `<path d={…join('')}>` chacun, avec `fill="none"`, `stroke-linecap` et `stroke-linejoin="round"` du jeu ; tailles et épaisseurs d'aujourd'hui (data-model).
- [X] T014 [P] [US2] cr-rating.tsx : `STAR` remplacée par `iconStar[0]`. utils/quantity-views.tsx : `iconPlus` et `iconMinus` joints, trait 2,5 gardé. Vérifier le remplissage et l'animation des étoiles (cr-rating.css inchangé si possible).
- [X] T015 [US2] utils/alert.tsx : `info`, `success`, `warning`, `danger` prennent `iconInfo`, `iconSuccess`, `iconWarning`, `iconError`, un `<path pathLength="1">` par tracé ; supprimer `marks`. cr-alert.css : le délai de tracé passe de `.icon :last-child` à `.icon :not(:first-child)` (contour, puis signe ; R4). Vérifier à l'œil avec et sans « réduire les animations ».
- [X] T016 [US2] cr-breadcrumb : remplacer le pseudo-élément `li + li::before` par un `<svg class="separator" aria-hidden="true">` avec `iconChevronRight.join('')` dans chaque élément de liste sauf le premier, comme le sélecteur d'aujourd'hui (élément « plus » compris) ; taille et trait réglés pour une largeur d'environ 8 px et un trait d'environ 1,5 px ; couleur `--cr-color-text-muted` par `color` ; retirer la règle `forced-colors` de la bordure ; garder le repli de l'élément déplié (l. 104). Mesurer le poids : s'il dépasse la mesure de T002, dessiner le séparateur une fois et le réutiliser par `<use>` (plan, Risques).
- [X] T017 [US2] Build, T006 (étendu aux tracés de l'US2), `sizes.mjs --baseline`, puis captures : seules celles de cr-command-palette, cr-date-picker, cr-code-block, cr-file-upload, cr-rating, cr-alert, cr-quantity et cr-breadcrumb diffèrent. Les régénérer par `scripts/visual.sh -g "<ces composants>" --update-snapshots`, relire chaque image, et décrire chaque écart dans le changeset (data-model, colonne « Écart attendu »). Toute autre capture en échec est un bug.
- [X] T018 [US2] Suites e2e des composants touchés (alerte, notation, quantité, fil d'Ariane, bloc de code, dépôt de fichiers, palette, sélecteur de date) sans modification, axe compris.

**Checkpoint** : US2 livrable.

---

## Phase 5: User Story 3 - La poignée de déplacement rejoint le jeu (Priority: P3)

**Goal** : une poignée dans le jeu, la même dans le tiroir, la tuile de grille et les applications.

**Independent Test** : quickstart.md, scénario « Poignée ».

### Implementation for User Story 3

- [X] T019 [US3] packages/core/src/icons/paths.ts : `export const iconGrip = [dot(9, 6), dot(15, 6), dot(9, 12), dot(15, 12), dot(9, 18), dot(15, 18)];` (R6). packages/react/src/icons.tsx : `CrIconGrip` (le test « gives every icon its React component » le vérifie). Page docs/content/docs/composants/icones(.fr).mdx : « 40 icônes » dans la description et la poignée dans la liste si elle est écrite à la main.
- [X] T020 [US3] cr-drawer.tsx (20 px) et cr-grid-item.tsx (16 px) : leurs six `<circle>` deviennent un `<path d={iconGrip.join('')}>` avec trait 2, bouts ronds, sans remplissage. Ajouter `cr-icon-grip` à playground/next/app/icon-demo.tsx si la démo liste les icônes à la main.
- [X] T021 [US3] Build, T006, icons.test.ts, editor-data.test.ts (autocomplétion de `cr-icon-grip`), icons.spec.ts ; captures : seules cr-drawer--ouvert et cr-grid-layout diffèrent, régénérées par `-g`, relues, et l'écart ajouté au changeset.

**Checkpoint** : toutes les stories livrées.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T022 [P] Vérifier `pnpm check:lines`, `sizes.mjs --baseline` (aucun composant au-dessus de main, total inférieur ou égal), et relire le diff : aucun nom d'employeur ni mention d'outil.
- [X] T023 Compléter la liste des exceptions de data-model.md si l'implémentation en a déplacé une ; ajouter la section « Écarts constatés » à ce fichier.
- [X] T024 Dérouler quickstart.md de bout en bout, une suite lourde à la fois : Vitest, captures, toute la suite e2e ; build de la doc (page « Icônes » en français et en anglais).
- [X] T025 [P] Passer la ligne 013 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **Build du playground en local** : `next build` échoue à la génération statique de la page d'accueil, sans message, sur main comme sur la branche (la page s'affiche sans erreur avec `next dev` et `next start`). Contourné pour les tests locaux par `next build --experimental-build-mode=compile` puis `next start` : les pages sont rendues côté serveur à la demande. La CI fait le build complet.
- **Transformation** : elle déclare `paths.ts` comme dépendance de chaque module qui l'importe (`addWatchFile`), pour qu'un `stencil build --watch` refasse les composants quand un tracé change.
- **T005** : sans icône migrée, la mesure est identique à main octet pour octet ; captures non relancées (aucune source de composant modifiée).
- **Horloge (R3)** : le cercle du jeu, tracé en deux arcs, diffère de quelques pixels d'anticrénelage du `<circle>` d'avant. Les captures des recherches récentes (cr-search s, m, l, ouvert ; cr-select ouvert, qui montre la recherche voisine) ont été régénérées en US1 et l'écart est dans le changeset.
- **T011** : changer la croix du jeu a changé les captures de la modale, du tiroir, des étiquettes et des notifications ; la palette, l'alerte et la tuile n'affichent pas de croix dans leurs captures, mais leurs fichiers construits portaient le nouveau tracé.
- **Quantité** : plus et moins du jeu ont la même forme qu'avant ; aucune capture ne change.
- **Fil d'Ariane** : chevron de 16 px, trait de 2,25 (1,5 px à l'écran), marge négative pour garder la place de l'ancien séparateur. Les réglages de trait sont dans le CSS, ce qui allège le gabarit.
- **Poids (FR-013, SC-005)** : total − 238 octets ; tiroir − 191, tuile de grille − 147, palette − 29, bloc de code − 19. Hausses : **fil d'Ariane + 81** (le séparateur en SVG coûte plus que le pseudo-élément CSS, même allégé ; le `<use>` du plan n'a pas été essayé, puisqu'il garderait un `<svg>` par séparateur) ; hausse acceptée par le mainteneur, pour garder le chevron du jeu (FR-002), sélecteur de date + 12 et recherche + 12 (tracés du calendrier et de l'horloge plus longs), alerte + 7. Les autres écarts, de − 6 à + 7 octets, touchent aussi des composants non modifiés : ce sont les noms de fichiers partagés et les clés internes de Stencil, qui changent avec le texte source. Tous les composants restent sous leur seuil.
- **Test de l'alerte modifié (SC-006)** : `alert.spec.ts` attendait un `<circle>` puis un `<path>` ; le contour du jeu est un `<path>`. Le test vérifie désormais le comportement : chaque tracé s'anime, le contour à 0,15 s puis le signe à 0,45 s. Les 673 autres tests e2e passent sans modification.
- **Animation de l'alerte** : vérifiée par ce test et par celui de « réduire les animations » ; pas relue à l'œil.
- **Grille** : la règle `.handle svg { fill: currentColor; }` de la tuile est retirée, la poignée étant tracée au trait.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 et T002 indépendants ; T002 avant toute modification du core.
- **Foundational (Phase 2)** : T003, puis T004, puis T005. Bloque toutes les stories.
- **US1 (P1)** dépend de la phase 2.
- **US2 (P2)** dépend de la phase 2 ; indépendante de l'US1, sauf cr-code-block.tsx (coche en US1, copier en US2) et T006.
- **US3 (P3)** dépend de la phase 2 ; touche cr-grid-item.tsx comme T008.
- **Polish (Phase 6)** : après les stories retenues.

### Within Each User Story

- Écrire le test d'abord et le voir échouer (T003, T006).
- Construire core et react, puis le playground, avant les captures et les e2e.
- Captures après chaque phase : aucune régénération en US1 ; en US2 et US3, seulement les composants listés.

### Parallel Opportunities

- Phase 1 : T001 et T002.
- US1 : T007, T008 et T009 (fichiers distincts, sauf listbox-view.tsx entre T007 et T009 : à faire l'un après l'autre).
- US2 : T013 et T014.
- Phase 6 : T022 et T025.

---

## Parallel Example: User Story 1

```bash
Task: "T007 [US1] chevrons de la liste, de la fenêtre contextuelle, du menu, de l'accordéon, de la pagination et du calendrier"
Task: "T008 [US1] croix de overlay.tsx, cr-alert, cr-grid-item et cr-tag-input"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : mesures de main, transformation au build.
2. Phase 3 : US1. Arrêt pour valider : captures identiques, poids identique, une seule copie de chaque tracé.

### Incremental Delivery

Une seule branche, un commit par story, une PR.

### Notes

- Machine : une seule suite lourde à la fois, conteneur des captures compris, après vérification de `pgrep` en ignorant les boucles d'attente ; Vitest `--maxWorkers=2`, Playwright `--workers=2` ; serveurs Next avec `NODE_OPTIONS=--max-old-space-size=2048`, arrêtés par leur numéro de processus.
- Config locale : `-c pw-3170.config.ts --project=e2e`.
- Jamais `visual:update` sur toute la suite : seulement `-g` sur les composants listés, et chaque image relue.
- Navigateurs : seul Chromium est testé.
