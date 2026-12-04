# Tasks: Mode densité

**Input**: Design documents from `/specs/009-mode-densite/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/densite.md, quickstart.md

**Tests**: inclus. La spec mesure chaque effet (hauteurs, marges, priorités, SC-002), exige la taille des cibles et l'audit axe (FR-010 à FR-012), et le principe V impose un test unitaire pour la logique du tableau.

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US3).

## Path Conventions

- Classes : `packages/tokens/src/density.css`, ajoutée à la fin de `packages/tokens/build/tokens.css` par le build des tokens.
- Composants : `packages/core/src/global/popup.css` (options des menus, de la liste et du panneau des colonnes), `components/cr-command-palette/`, `cr-pagination/`, `cr-accordion-item/`, `cr-button/`, `cr-table/` et `utils/table-columns.ts`.
- Tests : unitaires dans `packages/core/test/` (Vitest, `--maxWorkers=2`) ; e2e dans `playground/next/tests/` (`--project=e2e`, `--workers=2`) ; captures `pnpm --filter playground-next visual` sans régénération.
- Doc : `docs/content/docs/densite(.fr).mdx`, `docs/demos/density-*.tsx` et `docs/demos/en/`.

Règles pour toutes les tâches :
- Sans classe de densité, rien ne change : captures sans régénération après chaque phase.
- Une variable nouvelle est lue avec sa valeur actuelle en repli, jamais définie par le composant (spec 007), et documentée par `@prop`.
- Chaque fichier reste sous 200 lignes.

---

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 [P] Créer .changeset/mode-densite.md : `minor` pour `@cristal-ui/tokens` (classes de densité) et `@cristal-ui/core` (quatre variables, densité du tableau héritée, taille du bouton en variable publique), en français puis en anglais.
- [ ] T002 Créer packages/tokens/src/density.css avec `.cr-density-compact`, `.cr-density-normal` et `.cr-density-comfortable` selon data-model.md (`--cr-density` et les douze variables ; `initial` pour normal). Dans le build des tokens, l'ajouter à la fin de `build/tokens.css` (format personnalisé, comme `config-dark.js`, ou une étape à la suite dans le script `build`). Vérifier que les tokens existants ne changent pas (diff du fichier construit) et que l'enveloppe React copie bien la feuille complète.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose** : les quatre variables nouvelles et la page de démonstration ; sans classe, aucun changement.

- [ ] T003 [P] Options : dans global/popup.css, `.item` lit `min-height: var(--cr-option-height, var(--cr-control-s))` (menus, options de la liste déroulante, panneau des colonnes du tableau) ; dans cr-command-palette.css, `.option` lit `var(--cr-palette-option-height, var(--cr-control-m))`. `@prop` dans les deux fichiers.
- [ ] T004 [P] Pagination : les hauteurs `var(--cr-control-s)` de cr-pagination.css lisent `var(--cr-pagination-height, var(--cr-control-s))`. Accordéon : la marge horizontale du titre et du contenu (`--cr-spacing-lg` dans cr-accordion-item.css) lit `var(--cr-accordion-padding, var(--cr-spacing-lg))`. `@prop` dans les deux fichiers.
- [ ] T005 Créer la page playground/next/app/densite/page.tsx et ses sections (sous 200 lignes chacune) : un sélecteur de densité (`data-testid="density"`) qui pose la classe sur le conteneur `data-testid="screen"` ; un écran « back-office » (barre de filtres avec recherche, liste déroulante, sélecteur de date et boutons ; tableau de 20 commandes sans `density` ; menu d'actions ; pagination ; alerte ; carte ; accordéon) ; un formulaire de paiement ; à l'intérieur, une partie `cr-density-normal` (`data-testid="normal-part"`), un bouton `size="l"`, un champ `size="m"` et un bloc qui pose `--cr-field-height`.
- [ ] T006 Build, captures sans régénération, et test css-variables (spec 007) complété des quatre variables.

---

## Phase 3: User Story 1 - Un écran compact d'un seul réglage (Priority: P1) 🎯 MVP

**Goal** : une classe sur le conteneur resserre champs, boutons, options, lignes de tableau et marges, sans rien casser pour l'accessibilité.

**Independent Test** : quickstart.md, scénarios « Back-office en compact », « Partie intérieure en normal », « Lignes visibles », « Cibles en compact » et « Contour de focus ».

### Tests for User Story 1

- [ ] T007 [US1] Créer playground/next/tests/density.spec.ts, partie compacte, sur `/densite` : avec `cr-density-compact`, hauteur de la zone `control` des champs sans taille et des boutons = `--cr-control-s` ; options ouvertes du menu et de la liste = `--cr-control-xs` ; marge des lignes du tableau = 4px ; marges de la carte, de l'alerte, de la fenêtre contextuelle et de l'accordéon un cran plus bas (data-model) ; la partie `cr-density-normal` garde les valeurs d'aujourd'hui ; hors du conteneur, rien ne change ; avec une fenêtre de 1280 × 800, au moins 20 % de lignes de tableau et de champs visibles en plus qu'en normal (SC-002). Le voir échouer.
- [ ] T008 [US1] Créer playground/next/tests/density-a11y.spec.ts : en compact, chaque élément focalisable ou cliquable de l'écran (shadow DOM compris) fait au moins 24 × 24 px, ou un disque de 24 px centré sur lui ne touche aucune autre cible (SC-003) ; le test nomme chaque cible en défaut. Contour de focus d'un champ, d'une option ouverte et d'une ligne de tableau entier dans les trois densités. Le voir échouer s'il y a lieu.

### Implementation for User Story 1

- [ ] T009 [US1] Faire passer T007 avec les classes de T002 et les variables de T003 et T004 ; corriger un composant listé dont une marge ne suit pas sa variable.
- [ ] T010 [US1] Faire passer T008 : une cible sous 24 px (déjà en normal ou en compact) reçoit une zone cliquable élargie (pseudo-élément ou marge négative compensée) sans changer son dessin ; un contour de focus rogné passe en `outline-offset` négatif. Captures sans régénération après chaque correction.
- [ ] T011 [US1] Build, captures, density.spec.ts (compact), density-a11y.spec.ts, et toute la suite e2e.

**Checkpoint** : US1 livrable ; le back-office passe en compact d'une classe.

---

## Phase 4: User Story 2 - Respecter les réglages plus précis (Priority: P2)

**Goal** : taille précisée, puis bloc de champs, puis densité ; le tableau garde la densité choisie par la personne.

**Independent Test** : quickstart.md, scénarios « Bouton size="l", champ size="m", bloc de champs » et « Tableau sans densité, puis choix confortable ».

### Tests for User Story 2

- [ ] T012 [P] [US2] Créer packages/core/test/table-density.test.ts pour `effectiveDensity(prop, saved, container)` : propriété précisée, puis choix mémorisé (« normal » mémorisé compte comme « pas de choix »), puis densité du conteneur, puis `normal`. Le voir échouer.
- [ ] T013 [US2] Dans density.spec.ts, partie priorités : en compact, le bouton `size="l"` garde `--cr-control-l`, le champ `size="m"` garde `--cr-control-m`, les champs du bloc gardent la hauteur du bloc ; le tableau sans `density` est compact, la barre d'outils affiche « compact » ; après le choix « confortable », il est confortable et le reste au rechargement (`storageKey`) ; un redimensionnement de colonne sans choix de densité ne mémorise pas de densité. Le voir échouer.

### Implementation for User Story 2

- [ ] T014 [US2] Bouton (cr-button.css) : les tailles explicites (`:host([size='xs'|'s'|'l'])`) posent la variable publique `--cr-button-height` sur l'hôte au lieu de la privée ; la taille par défaut reste privée. Vérifier que le bouton-icône suit.
- [ ] T015 [US2] Créer packages/core/src/utils/table-density.ts (`effectiveDensity`, et la lecture de `--cr-density` sur l'hôte). Dans cr-table.tsx : `density` devient optionnelle ; la densité effective sert au rendu (`data-density`) et à la barre d'outils ; `--cr-table-row-padding` n'est posée sur l'hôte que pour une densité précisée ou choisie. Dans utils/table-columns.ts : la densité n'est enregistrée qu'après un choix dans la barre d'outils.
- [ ] T016 [US2] Build, captures, table-density.test.ts, density.spec.ts (priorités) et les tests existants du tableau.

**Checkpoint** : US2 livrable.

---

## Phase 5: User Story 3 - Un écran confortable (Priority: P3)

**Goal** : un cran plus haut et plus aéré, sans sortir de l'échelle.

**Independent Test** : quickstart.md, scénario « Paiement en confortable ».

### Tests for User Story 3

- [ ] T017 [US3] Dans density.spec.ts, partie confortable : avec `cr-density-comfortable`, champs et boutons sans taille à `--cr-control-l`, options à `--cr-control-m`, marges un cran plus haut (data-model) ; un bouton `size="l"` reste à `--cr-control-l` ; le formulaire de paiement ne déborde pas (aucun élément plus large que son conteneur). Le voir échouer.

### Implementation for User Story 3

- [ ] T018 [US3] Faire passer T017 avec les classes de T002 ; corriger un composant dont la mise en page casse en confortable.
- [ ] T019 [US3] Build, captures, density.spec.ts complet.

**Checkpoint** : toutes les stories livrées.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T020 [US1] Dans density-a11y.spec.ts, axe sur l'écran dans 3 densités × 2 thèmes : aucune violation (SC-005).
- [ ] T021 [P] Créer la page de doc docs/content/docs/densite.fr.mdx et densite.mdx (et l'entrée de navigation, meta.json et meta.fr.json) : principe, démonstration `density-switch.tsx` (et en/) qui bascule entre les trois niveaux sur un petit écran (filtres, tableau, boutons), règle de priorité, crans (tableau de data-model), composants concernés et non concernés, limites ; ajouter les quatre variables nouvelles aux références d'API par leurs `@prop`.
- [ ] T022 [P] Vérifier `pnpm check:lines` et `pnpm --filter @cristal-ui/core sizes`, et relire le diff : aucun nom d'employeur ni mention d'outil.
- [ ] T023 Dérouler quickstart.md de bout en bout, une suite lourde à la fois ; vérifier la page « Densité » dans le HTML produit en français et en anglais, et à l'écran si possible.
- [ ] T024 [P] Passer la ligne 009 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 et T002 indépendants.
- **Foundational (Phase 2)** : T003 et T004 en parallèle, T005, puis T006.
- **US1 (P1)** dépend de la phase 2.
- **US2 (P2)** dépend de T002 et T005 ; T012 et T015 indépendants du reste de l'US1.
- **US3 (P3)** dépend de T002 et T005.
- **Polish (Phase 6)** : après les stories retenues.

### Within Each User Story

- Écrire le test d'abord et le voir échouer.
- Construire tokens, core et react, puis le playground, avant les e2e.
- Captures sans régénération après chaque phase.

### Parallel Opportunities

- Phase 2 : T003 et T004.
- US2 : T012 (logique pure) pendant T013.
- Phase 6 : T021 et T022.

---

## Parallel Example: User Story 2

```bash
Task: "T012 [US2] packages/core/test/table-density.test.ts"
Task: "T014 [US2] taille du bouton en variable publique"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : classes, variables nouvelles, page `/densite`.
2. Phase 3 : US1. Arrêt pour valider : le back-office compact d'une classe, cibles et focus conformes.

### Incremental Delivery

Une seule branche, un commit par story, une PR.

### Notes

- Machine : une seule suite lourde à la fois, conteneur des captures compris, après vérification de `pgrep` en ignorant les boucles d'attente ; Vitest `--maxWorkers=2`, Playwright `--workers=2` ; serveurs Next avec `NODE_OPTIONS=--max-old-space-size=2048`, arrêtés par leur numéro de processus.
- Config locale : `-c pw-3170.config.ts --project=e2e`.
- Tests : états attendus, pas des durées (principe V) ; les mesures se lisent dans le style calculé avec `expect.poll`.
- Navigateurs : seul Chromium est testé.
