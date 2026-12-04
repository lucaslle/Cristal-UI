# Tasks: Zones et états stylables

**Input**: Design documents from `/specs/008-zones-etats-stylables/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/etats-et-zones.md, quickstart.md

**Tests**: inclus. La spec décrit chaque état par un scénario observable (US1 à US4, SC-001 à SC-004), et le principe V impose des tests unitaires pour la logique pure (`setStates`, `isEmpty`).

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US4).

## Path Conventions

- **Utilitaire** : `packages/core/src/utils/states.ts`. Validité des champs : `packages/core/src/utils/validation.ts` (`setFieldValidity`, appelée par les 16 champs).
- **Composants** : `packages/core/src/components/cr-*/cr-*.tsx`. Tableau : `utils/table-*.tsx`. Grille : `utils/grid-*.ts(x)`. Nombre : `utils/number-views.tsx`.
- **Tests** :
  - unitaires : `packages/core/test/states.test.ts` (Vitest, `--maxWorkers=2`) ;
  - e2e : `playground/next/tests/` (`--project=e2e`, `--workers=2`) ;
  - captures : `pnpm --filter playground-next visual`, jamais `visual:update`.
- **Doc** : `docs/components/api-reference.tsx`, `docs/content/docs/theme(.fr).mdx`.

Règles pour toutes les tâches :
- **Rendu** : aucun style de Cristal ne dépend des nouveaux états. Le rendu par défaut ne change pas (captures sans régénération).
- **Mise à jour** : un état est mis à jour au rendu du composant (`componentDidRender`) ou dans `setFieldValidity`, jamais dans un minuteur.
- **Documentation** : chaque état a sa balise `@state nom - sens`, et chaque zone sa balise `@part nom - rôle`, dans le commentaire du composant.
- **Lignes** : chaque fichier reste sous 200 lignes.

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Après la fusion de la PR #61 : rebaser `008-zones-etats-stylables` sur `main` et pousser (`--force-with-lease`). Vérifier que les captures passent sans régénération.
- [X] T002 [P] Créer .changeset/zones-etats-stylables.md : `minor` pour `@cristal-ui/core`, en français puis en anglais. Il annonce les états par famille et les zones nouvelles.
- [X] T003 Essai jetable (non commité) : sur un composant qui n'est pas un champ (cr-menu), ajouter `@AttachInternals() internals` et `internals.states.add('open')` à l'ouverture. Vérifier dans Chromium que `cr-menu:state(open)` s'applique et que le composant n'est pas associé au formulaire (`FormData` inchangé). Noter le résultat dans « Écarts constatés » (research R4, risque du plan).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose** : l'utilitaire commun, la page de test et la section de doc. Toutes les stories en dépendent.

- [X] T004 [P] Créer packages/core/test/states.test.ts pour T005 :
  - `setStates` ne fait rien sans `internals.states`, ajoute les états vrais et retire les faux ;
  - `isEmpty` couvre case et interrupteur (`checked`), liste vide, fichiers, notation à 0, `''`, `null`, `undefined`, `NaN`, et un curseur jamais vide.

  Le voir échouer.
- [X] T005 Créer packages/core/src/utils/states.ts (research R2, R3) :
  - `setStates(internals, record)` ;
  - `isEmpty(field)` ;
  - `fieldStates(field)` : `invalid`, `user-invalid` (`invalid` et `touched`), `required`, `disabled` (`isDisabled`), `readonly` et `empty`.
- [X] T006 Créer la page playground/next/app/etats/page.tsx et ses sections (sous 200 lignes chacune) :
  - un formulaire `data-testid="states-form"` avec les 16 champs obligatoires et vides, plus un bouton d'envoi et un bouton de réinitialisation ;
  - un champ en lecture seule et un champ désactivé ;
  - les 9 composants à panneau, avec un bouton qui ouvre chacun par le code ;
  - case à cocher, case indéterminée, interrupteur ;
  - bouton en chargement, bouton-icône à bascule ;
  - dépôt de fichiers, grille déplaçable ;
  - un tableau avec sélection, colonne épinglée et chargement progressif ;
  - un nombre animé et des étapes de traitement.
- [X] T007 Dans docs/components/api-reference.tsx, ajouter la section « États » / « States » après les zones : la liste des `docsTags` nommés `state` (nom, sens), avec l'exemple `{tag}:state(nom) { … }`, absente sans état. Intitulés traduits.

---

## Phase 3: User Story 1 - Styler un champ selon son état (Priority: P1) 🎯 MVP

**Goal** : les 16 champs exposent `invalid`, `user-invalid`, `required`, `disabled`, `readonly` et `empty`, au bon moment.

**Independent Test** : quickstart.md, scénarios des champs et « Une règle `:state(user-invalid)` ».

### Tests for User Story 1

- [X] T008 [US1] Créer playground/next/tests/field-states.spec.ts sur `/etats`, pour chacun des 16 champs (une aide `hasState(locator, nom)` lit `el.matches(':state(nom)')`) :
  - au chargement : `invalid`, `required` et `empty`, sans `user-invalid` ;
  - après une saisie puis une sortie du champ, ou un envoi refusé : `user-invalid` ;
  - `error` posé par le code puis vidé : entre puis quitte `invalid` et `user-invalid` ;
  - une valeur saisie ou choisie : quitte `empty` ;
  - `reset` du formulaire : quitte `user-invalid` ;
  - lecture seule : `readonly`, jamais `invalid` ; désactivé : `disabled` ;
  - SC-004 : une seule règle `:state(user-invalid)` sur les 16 balises colore tous les champs après un envoi refusé, aucun avant.

  Le voir échouer.

### Implementation for User Story 1

- [X] T009 [US1] Dans packages/core/src/utils/validation.ts, `setFieldValidity` appelle `fieldStates(field)` après `setValidity`. Élargir le type de `field` au minimum nécessaire (`touched`, `required`, `isDisabled`, `readonly`, valeur).
- [X] T010 [US1] cr-segmented : appeler `fieldStates(this)` aussi après son appel direct à `internals.setValidity`. Ajouter `touched` au contrôle segmenté et au curseur, avec la règle des autres champs (`change`, ou `invalid` à l'envoi refusé), remis à faux au `reset` (spec 002).
- [X] T011 [US1] Ajouter les balises `@state` des 6 états dans un fichier partagé lu par les 16 champs (commentaire de `utils/field-props.ts`, ou en tête de chaque composant si Stencil ne reprend pas les balises d'un mixin). Vérifier dans `docs-json` que les 16 champs les listent.
- [X] T012 [US1] Build, captures sans régénération, field-states.spec.ts, test unitaire, et toute la suite e2e.

**Checkpoint** : US1 livrable. Une règle d'une ligne met en évidence tous les champs en erreur après un envoi refusé.

---

## Phase 4: User Story 2 - Styler un composant ouvert ou coché (Priority: P2)

**Goal** : choix binaires, 9 panneaux, boutons et composants à glisser exposent leurs états.

**Independent Test** : quickstart.md, scénarios des panneaux, des choix binaires, des boutons et du glisser.

### Tests for User Story 2

- [X] T013 [US2] Créer playground/next/tests/component-states.spec.ts sur `/etats` :
  - **Les 9 panneaux** : `open` à l'ouverture à la souris, au clavier et par le code ; plus `open` après Échap, après un choix (liste, menu, date) et après un clic dehors.
  - **Case et interrupteur** : `checked` une fois cochés. La case indéterminée a `indeterminate` sans `checked`.
  - **Boutons** : `loading` et `disabled` ; `pressed` après un clic sur le bouton-icône à bascule, plus après le second.
  - **Glisser** : `drag-over` pendant le survol d'un fichier simulé (`dragenter`, puis `dragleave` et `drop`) ; `dragging` pendant le déplacement d'un élément de la grille au clavier.
  - Chaque état dit la même chose que l'attribut `checked` ou `open` quand il existe.

  Le voir échouer.

### Implementation for User Story 2

- [X] T014 [P] [US2] cr-checkbox, cr-switch : `setStates(this.internals, { checked, indeterminate })` au rendu, avec `@state`.
- [X] T015 [US2] Panneaux déjà associés au formulaire (cr-select, cr-date-picker) : `open` depuis leur état interne, au rendu.
- [X] T016 [US2] Panneaux sans `internals` (cr-menu, cr-popover, cr-hover-card, cr-dialog, cr-drawer, cr-command-palette, cr-accordion-item) : `@AttachInternals()` selon le résultat de T003, puis `open` au rendu, avec `@state`.
- [X] T017 [P] [US2] cr-button, cr-icon-button : `disabled`, `loading` et `pressed` (bouton-icône à bascule) au rendu.
- [X] T018 [P] [US2] cr-file-upload : `drag-over` depuis son état de survol. cr-grid-layout : `@AttachInternals()` et `dragging` depuis l'état de déplacement de utils/grid-drag.ts et utils/grid-keys.ts.
- [X] T019 [US2] Build, captures sans régénération, component-states.spec.ts, et toute la suite e2e.

**Checkpoint** : US2 livrable.

---

## Phase 5: User Story 3 - Styler les parties d'un tableau (Priority: P3)

**Goal** : le tableau expose `toolbar`, `title`, `table`, `head`, `header`, `row`, `cell`, `status` et `footer`, plus `selected`. `columns` reste.

**Independent Test** : quickstart.md, scénario des zones du tableau.

### Tests for User Story 3

- [X] T020 [US3] Créer playground/next/tests/parts.spec.ts, partie tableau, sur `/etats`. Une règle par zone (couleur repérable) :
  - chaque zone prend la règle, et seulement elle ;
  - les en-têtes de la colonne épinglée aussi ;
  - les lignes ajoutées par le chargement progressif aussi ;
  - une ligne sélectionnée et ses cellules prennent `::part(row selected)` et `::part(cell selected)`, les autres non.

  Le voir échouer.

### Implementation for User Story 3

- [X] T021 [US3] Poser les attributs `part` dans le rendu du tableau :
  - `toolbar` et `title` (cr-table.tsx, utils/table-view.tsx) ;
  - `table` ;
  - `head` et `header` (utils/table-head.tsx) ;
  - `row` et `selected` (utils/table-rows.tsx) ;
  - `cell` et `status` (utils/table-cells.tsx) ;
  - `footer`.

  Avec les balises `@part`. Un élément qui a déjà une zone la garde (`columns`).
- [X] T022 [US3] Build, captures sans régénération, parts.spec.ts (tableau), et les tests existants du tableau.

**Checkpoint** : US3 livrable. Le tableau passe de 1 à 11 zones.

---

## Phase 6: User Story 4 - Styler la grille, le nombre animé et les étapes (Priority: P4)

**Goal** : grille `grid`, `slot` et `placeholder` ; nombre `digits`, `digit` et `trend` ; étapes `list`, `step`, `check` et `spinner`.

**Independent Test** : quickstart.md, scénarios des zones de la grille, du nombre et des étapes.

### Tests for User Story 4

- [X] T023 [US4] Dans parts.spec.ts, partie grille, nombre et étapes :
  - **Grille** : l'empreinte de dépôt prend `::part(placeholder)` pendant un déplacement au clavier, et les cases de repère `::part(slot)`.
  - **Nombre** : `::part(digit)` s'applique pendant l'animation (valeur changée) et après.
  - **Étapes** : la coche d'une étape terminée prend `::part(check)`, l'étape en cours `::part(spinner)`.

  Le voir échouer.

### Implementation for User Story 4

- [X] T024 [P] [US4] Grille : `part` sur la grille (cr-grid-layout.tsx), les cases de repère et l'empreinte (utils/grid-overlay.tsx), avec `@part`.
- [X] T025 [P] [US4] Nombre animé : `digits` sur l'ensemble, `digit` sur chaque `.cell` (toutes les animations), `trend` sur `.marker` (utils/number-views.tsx, cr-number.tsx), avec `@part`. Pas de zone sur les moitiés du rabat (FR-017).
- [X] T026 [P] [US4] Étapes de traitement : `list`, `step`, `check` (`.tick`) et `spinner` (cr-progress-steps.tsx), avec `@part`.
- [X] T027 [US4] Build, captures sans régénération, parts.spec.ts, et les tests existants de ces composants.

**Checkpoint** : toutes les stories livrées.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T028 [P] Dans docs/content/docs/theme.fr.mdx et theme.mdx, ajouter une section « États » / « States » (FR-015) :
  - le principe (`:state(nom)`) ;
  - un exemple de formulaire avec `:state(user-invalid)` et la variable `--cr-field-background` ;
  - la liste des états par famille ;
  - la limite des navigateurs plus anciens.
- [X] T029 [P] Vérifier `pnpm check:lines` et `pnpm --filter @cristal-ui/core sizes` (relever un seuil à la main si un composant le dépasse, et le noter), et relire le diff : aucun nom d'employeur ni mention d'outil.
- [X] T030 Dérouler quickstart.md de bout en bout, une suite lourde à la fois. Ensuite :
  - vérifier dans le HTML de la doc la section « États » des pages Champ texte, Liste déroulante, Case à cocher et Modale, et les zones du Tableau et de la Grille, en français et en anglais ;
  - relire à l'écran si possible.
- [ ] T031 [P] Passer la ligne 008 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **T001** : la branche a été rebasée sur `main` après la fusion de la PR #61, sans conflit. Le code était identique à celui de la branche 007, dont les captures passaient : elles n'ont pas été relancées à ce moment-là.
- **T003** : l'essai est concluant. `@AttachInternals()` fonctionne sur un composant qui n'est pas un champ : `cr-menu:state(open)` s'applique, et le menu ne rejoint pas le formulaire (`FormData` inchangé, `form` absent). Le menu a gardé ce code, qui fait partie de T016.
- **États documentés côté doc** : les 16 champs, la liste et le sélecteur de date sont déjà à 198 ou 199 lignes, sans place pour six balises `@state`. Les états sont donc listés une seule fois, par famille, dans `docs/components/api-states.ts`, que lit la section « États » de la référence d'API. Il n'y a pas de balise `@state` dans les composants.
- **`fieldStates` pose aussi `open`, `checked` et `indeterminate`** pour un champ qui a ces propriétés. La liste, le sélecteur de date, la case et l'interrupteur les reçoivent sans changer leur fichier (T014, T015). `checked` n'est jamais posé en même temps que `indeterminate`.
- **Champs jamais vides ni invalides parce que vides** :
  - le curseur, qui a toujours une valeur ;
  - le contrôle segmenté, qui envoie sa première option sans choix, et que `isEmpty` traite comme le curseur ;
  - la quantité, qui démarre à 0.

  Le contrôle segmenté et le curseur tiennent maintenant « touché » (`invalid` à l'envoi, changement, remis à zéro au `reset`) : `user-invalid` les concerne quand le code leur donne une erreur. En mode onglets, le contrôle segmenté n'est pas un champ et ne pose pas d'état.
- **`user-invalid` comme la pseudo-classe native** : une sortie sans changement de valeur (vide, puis vide) ne compte pas. Le test le vérifie.
- **`dragging`** suit le déplacement au pointeur (empreinte `ghost`). Au clavier, la grille déplace l'élément d'un coup, sans état intermédiaire.
- **La carte au survol** n'a pas de propriété `open` : elle ne s'ouvre qu'au survol ou au focus, et son état suit.
- **Typage** : le TypeScript de Stencil ne déclare pas `add` ni `delete` sur `CustomStateSet`. L'utilitaire le traite comme un `Set<string>`.
- **Extractions pour rester sous 200 lignes** :
  - le compteur du contrôle segmenté (`countFor`, utils/segmented-segments.ts) ;
  - la surveillance de largeur de la grille (`watchNarrow`, utils/grid-drag.ts) ;
  - le tableau de la référence d'API (`NamedTable`, docs/components/api-sections.tsx).
- **`custom-elements.json`** ne liste pas les états : Stencil ne remplit pas `cssStates` (research R7).
- **Ordre des tests** : le test des états des champs a été écrit avant le branchement de `fieldStates`. Ceux des autres états et des zones l'ont été en même temps que le code. Plusieurs corrections portaient sur les tests eux-mêmes, et pas sur les composants :
  - la carte bancaire n'affiche l'échéance qu'après le numéro ;
  - le dépôt de fichiers reçoit le glisser sur son champ natif ;
  - la grille doit être à l'écran pour un déplacement au pointeur.
- **T030** : les sections « États » (Champ texte, Liste déroulante, Case à cocher, Modale, en français et en anglais), les zones du Tableau et de la Grille, et la section de la page « Thème » ont été vérifiées dans le HTML produit, mais pas relues à l'écran.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 attend la fusion de la PR #61. T002 et T003 sont indépendants.
- **Foundational (Phase 2)** : T004 et T005 (utilitaire), T006 (page) et T007 (doc) sont indépendants entre eux.
- **US1 (P1)** dépend de T005 et T006.
- **US2 (P2)** dépend de T003, T005 et T006.
- **US3 et US4** ne dépendent que de T006.
- **Polish (Phase 7)** : après les stories retenues.

### Within Each User Story

- Écrire le test d'abord, et le voir échouer.
- Construire core et react, puis la page, avant les tests e2e.
- Captures sans régénération après chaque story.

### Parallel Opportunities

- **Phase 2** : T004, T006 et T007.
- **US2** : T014, T017 et T018 (fichiers différents).
- **US3 et US4** : en parallèle l'une de l'autre. T024, T025 et T026 aussi.

---

## Parallel Example: User Story 4

```bash
Task: "T024 [US4] zones de la grille"
Task: "T025 [US4] zones du nombre animé"
Task: "T026 [US4] zones des étapes de traitement"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 : rebase sur `main`, changeset, essai `@AttachInternals()`.
2. Phase 2 : utilitaire, page `/etats`, section « États » de la doc.
3. Phase 3 : US1. Arrêt pour valider : une règle `:state(user-invalid)` met en évidence les champs en erreur.

### Incremental Delivery

Une seule branche, un commit par story, une PR. US3 et US4 (zones) peuvent partir dans une PR à part si la relecture le demande.

### Notes

- **Machine** :
  - une seule suite lourde à la fois, le conteneur des captures compris, après vérification de `pgrep`, en ignorant les boucles d'attente ;
  - Vitest avec `--maxWorkers=2`, Playwright avec `--workers=2` ;
  - serveurs Next lancés avec `NODE_OPTIONS=--max-old-space-size=2048`, arrêtés par leur numéro de processus.
- **Config locale** : `-c pw-3170.config.ts --project=e2e`.
- **Tests** : ils attendent des états, pas des durées (principe V). `el.matches(':state(nom)')` se lit dans une fonction attendue (`expect.poll`).
- **Navigateurs** : seul Chromium est testé.
