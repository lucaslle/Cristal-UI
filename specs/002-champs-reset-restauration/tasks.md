# Tasks: Réinitialisation et restauration des champs

**Input**: Design documents from `/specs/002-champs-reset-restauration/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/field-reset-restore.md, quickstart.md

**Tests**: inclus. La spec les exige (FR-013) et le principe V de la constitution impose des e2e par composant et des tests unitaires pour toute logique pure.

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US3).

## Path Conventions

- Composants : `packages/core/src/components/cr-<nom>/cr-<nom>.tsx`
- Utilitaire partagé : `packages/core/src/utils/field-memory.ts`
- Tests unitaires : `packages/core/test/` (Vitest, `--maxWorkers=2`)
- Démos et e2e : `playground/next/app/`, `playground/next/tests/` (Playwright, `--workers=2`, `test` et `expect` importés de `./fixtures`)
- Doc : `docs/content/docs/formulaires.fr.mdx` et `formulaires.mdx`

Règles pour toutes les tâches :
- **Lignes** : chaque fichier source reste sous 200 lignes. 5 champs en sont proches : `cr-segmented` (198), `cr-date-picker` (197), `cr-select` (194), `cr-search` (193) et `cr-quantity` (191). En cas de dépassement, extraire d'abord un rendu ou un calcul vers `packages/core/src/utils/`, comme dans la spec 001.
- **Aucun signal** : la réinitialisation et la restauration affectent la valeur directement, sans `crInput` ni `crChange` (FR-005, FR-011).
- **`error` intact** : la propriété `error` n'est jamais modifiée par ces rappels (FR-006).

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 [P] Créer .changeset/champs-reset-restauration.md : `patch` pour `@cristal-ui/core` et `@cristal-ui/react`, texte en français puis en anglais. Il dit que la recherche se réinitialise et se désactive avec son groupe, que la valeur de départ suit une règle unique, et que 13 champs sont restaurés au retour par l'historique, jamais la carte, le code, le mot de passe ni les fichiers.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: distinguer une écriture de la page d'une saisie de la personne (research R4), et poser les aides de test partagées.

**⚠️ CRITICAL**: aucune user story ne commence avant la fin de cette phase.

- [X] T002 Créer packages/core/src/utils/field-memory.ts. Exporter `byField(field, apply)`, qui lève `field.byField = true`, exécute `apply()`, puis remet le drapeau à `false` dans un `finally`. Ajouter le commentaire d'usage : envelopper toute affectation de la valeur qui ne vient pas de la page (saisie, restauration), pour que le `@Watch` de la valeur de départ l'ignore.
- [X] T003 [P] Créer packages/core/test/field-memory.test.ts. Vérifier que le drapeau est levé pendant `apply()`, qu'il est baissé après, et qu'il l'est aussi quand `apply()` lève une exception.
- [X] T004 [P] Ajouter à playground/next/tests/fields.ts, en réutilisant ce qui existe déjà dans les fichiers `fields-*.spec.ts` :
  - `setProp(page, tag, prop, value)`, qui pose une propriété comme le ferait la page puis attend un rendu (`requestAnimationFrame`) ;
  - `formEntries(page, testId = 'fields-form')`, qui renvoie les `FormData` du formulaire en objet `{ nom: valeurs[] }` ;
  - `recordEvents(page)`, qui compte les `crInput` et `crChange` reçus par chaque champ.

**Checkpoint** : `vitest run --maxWorkers=2` au vert dans packages/core.

---

## Phase 3: User Story 1 - La recherche se réinitialise comme les autres champs (Priority: P1) 🎯 MVP

**Goal**: `cr-search` revient à sa valeur de départ à la réinitialisation et se désactive avec son groupe (FR-001, FR-007 pour la recherche).

**Independent Test**: un formulaire avec une recherche (texte de départ, saisie, réinitialisation) et un groupe de champs désactivé.

### Tests for User Story 1

- [X] T005 [US1] Créer playground/next/tests/fields-reset.spec.ts avec un `describe('cr-search')` sur la page `/champs`, couvrant les 4 scénarios d'acceptation de l'US1 :
  1. Recherche vide, saisie de « chaussures » (`interactions['cr-search']` ou saisie directe), puis `form.reset()` : le champ est vide, `formEntries` le donne vide et le texte indicatif est visible.
  2. `setProp(…, 'value', 'sacs')`, saisie, puis réinitialisation : le champ affiche « sacs ».
  3. `required`, envoi refusé qui affiche l'erreur, puis réinitialisation : l'erreur a disparu.
  4. La recherche est déplacée dans un `<fieldset>` créé par le test, et le groupe est désactivé : elle n'est plus atteignable au Tab, n'est plus modifiable et sa valeur est absente de `formEntries`. À la réactivation, tout revient.

  Lancer le test et le voir échouer.

### Implementation for User Story 1

- [X] T006 [US1] Dans packages/core/src/components/cr-search/cr-search.tsx, poser la valeur de départ selon la règle de la spec :
  - `private initial = ''` et `byField = false` ;
  - `initial` est fixé dans `componentWillLoad` ;
  - `@Watch('value')` met `initial` à jour sauf si `this.byField` est vrai ;
  - chaque affectation de `value` faite par la personne passe par `byField(this, …)` : la frappe, le choix d'une recherche récente et l'effacement.
- [X] T007 [US1] Dans le même fichier, ajouter `formResetCallback()` (`value = initial` via `byField`, `touched = false`, aucun signal) et `formDisabledCallback(disabled) { this.disabled = disabled; }`. Si le fichier dépasse 200 lignes, extraire d'abord le défilement des mots du texte indicatif (`roll`, `MAX_ROLLS`, `ROLL_MS`) vers packages/core/src/utils/search-views.tsx ou un nouvel utilitaire.
- [X] T008 [US1] Construire tokens, core et react, puis lancer tests/fields-reset.spec.ts et toute la suite e2e : tout est au vert, et les tests de la spec 001 n'ont pas changé.

**Checkpoint** : US1 livrable seule (SC-001 et SC-002 atteints).

**Écarts constatés pendant l'implémentation** :
- **Groupe désactivé sur les 16 champs.** Le test a montré qu'aucun des 16 champs ne se réactivait avec son groupe. `formDisabledCallback` écrivait `disabled`, dont l'attribut reflété garde le champ désactivé. Le correctif est commun : un état `groupDisabled` et un accesseur `isDisabled` dans `utils/field-props.ts`, et `this.isDisabled` remplace `this.disabled` dans le rendu des 16 champs. Les règles CSS `:host([disabled])` reçoivent aussi `:host(:disabled)`. Un test couvre les 16 champs.
- **Réécriture du champ natif.** Une réinitialisation qui suit de près une frappe trouvait le rendu pas encore à jour, et Stencil ne réécrivait pas le champ natif. `formResetCallback` le réécrit donc directement. Le même problème concerne les autres champs de texte (US3).
- **Extraction.** Le texte indicatif défilant est passé dans `utils/search-views.tsx` (`RollingPlaceholder`), pour garder `cr-search.tsx` sous 200 lignes.

---

## Phase 4: User Story 2 - Retrouver sa saisie après « Précédent » (Priority: P2)

**Goal**: les 13 champs restaurables retrouvent la valeur de la personne au rechargement depuis l'historique ; les 4 cas sensibles ne confient rien au navigateur (FR-008 à FR-012).

**Independent Test**: une page avec les 16 champs remplis, un lien vers une autre page, puis `page.goBack()`.

### Tests for User Story 2

- [X] T009 [P] [US2] Créer la démo de restauration :
  - **Fichier** : playground/next/app/fields-restore-demo.tsx.
  - **Formulaire principal** (`data-testid="fields-form"`, pour réutiliser `interactions`) : les 16 champs, chacun avec un `name`, et **aucune valeur contrôlée** (pas de `value` ni de `checked` passé en React, research R8).
  - **Second formulaire** (`data-testid="extras"`) :
    - un `CrInput type="password" name="r-password"` ;
    - un `CrSelect multiple name="r-multi"` à trois options ;
    - un `cr-date-picker` en anglais (`lang="en"`), pour FR-012.
  - **Lien plein** : un `<a href="/champs/restauration/suite">`.
- [X] T010 [P] [US2] Créer les deux pages, chacune avec `<Hydrated />` :
  - playground/next/app/champs/restauration/page.tsx, qui affiche la démo ;
  - playground/next/app/champs/restauration/suite/page.tsx, une page simple.
- [X] T011 [US2] Créer playground/next/tests/fields-restore.spec.ts. Parcours : remplir les 16 champs avec `interactions`, remplir les extras, suivre le lien, `page.goBack()`, puis attendre l'hydratation (fixture `goto`, ou `waitForFunction` sur `data-hydrated`).

  Vérifications :
  - **Les 13 champs restaurables** (FR-009 ; input, textarea, select, checkbox, switch, radio-group, segmented, slider, rating, quantity, date-picker, tag-input, search) retrouvent la valeur saisie, affichée et présente dans `formEntries`. Le select multiple retrouve ses choix.
  - **Les 4 cas sensibles** (otp, card-input, file-upload, mot de passe) reviennent vides (FR-010, SC-004).
  - **Aucune erreur** n'est visible après la restauration (`[part~="error"]` vide).
  - **Aucun signal** : `recordEvents`, posé par `page.addInitScript` avant le retour, compte zéro `crInput` et zéro `crChange` pendant la restauration.
  - **Le date picker anglais** affiche la date au format anglais.
  - **Restauration puis `form.reset()`** : chaque champ revient à sa valeur de départ (vide dans cette démo), pas à la valeur restaurée.

  Voir le test échouer.

### Implementation for User Story 2

- [X] T012 [US2] Ajouter à packages/core/src/utils/field-memory.ts les deux fonctions de l'état mémorisé (research R2) :
  - `toState(value: string | number | boolean | string[] | undefined | null): string | null` :
    - `null` ou `undefined` donne `null` ;
    - un booléen donne `'true'` ou `'false'` ;
    - un tableau donne du JSON ;
    - sinon `String(value)`.
  - `fromState(state)` pour la relecture inverse : la chaîne, le booléen ou le tableau, et `undefined` si l'état est illisible.
  Compléter packages/core/test/field-memory.test.ts avec l'aller-retour de chaque forme et un état illisible.
- [X] T013 [P] [US2] cr-input :
  - passer en second argument de `setFormValue` `toState(this.value)`, ou `null` si `type === 'password'` ;
  - ajouter `formStateRestoreCallback(state)`, qui ignore le mot de passe et affecte `value` via `byField` sans toucher `touched`.

  Fichier : packages/core/src/components/cr-input/cr-input.tsx.
- [X] T014 [P] [US2] Même chose pour packages/core/src/components/cr-textarea/cr-textarea.tsx
- [X] T015 [P] [US2] cr-select, dans packages/core/src/components/cr-select/cr-select.tsx :
  - l'état est `toState` de `value`, ou de `values` en choix multiple ;
  - à la restauration, ignorer toute valeur absente des options (data-model, règles de validation) ;
  - appliquer via `setSelection` dans `byField`.
- [X] T016 [P] [US2] cr-checkbox et cr-switch : état `toState(this.checked)` (`'true'` ou `'false'`), et restauration de `checked`. Fichiers : packages/core/src/components/cr-checkbox/cr-checkbox.tsx et packages/core/src/components/cr-switch/cr-switch.tsx.
- [X] T017 [P] [US2] cr-radio-group : état et restauration de `value`. Fichier : packages/core/src/components/cr-radio-group/cr-radio-group.tsx.
- [X] T018 [P] [US2] cr-segmented : état et restauration de `value`, sauf en mode onglets, où l'état est `null`. Fichier : packages/core/src/components/cr-segmented/cr-segmented.tsx (198 lignes : extraire d'abord si besoin).
- [X] T019 [P] [US2] cr-slider et cr-rating : état du nombre en texte, et restauration avec `Number(state)`. Fichiers : packages/core/src/components/cr-slider/cr-slider.tsx et packages/core/src/components/cr-rating/cr-rating.tsx.
- [X] T020 [P] [US2] cr-quantity : état du nombre en texte, ou `null` si la valeur est vide. La restauration recale aussi `committed` et efface le brouillon. Fichier : packages/core/src/components/cr-quantity/cr-quantity.tsx.
- [X] T021 [P] [US2] cr-date-picker : l'état est la date ISO. À la restauration, affecter `value`, puis recalculer le texte affiché avec `formatDate(this.locale(), fromIso(value))` (FR-012). Fichier : packages/core/src/components/cr-date-picker/cr-date-picker.tsx (197 lignes : extraire d'abord si besoin).
- [X] T022 [P] [US2] cr-tag-input : l'état est le JSON des étiquettes, restauré dans `values`. Fichier : packages/core/src/components/cr-tag-input/cr-tag-input.tsx.
- [X] T023 [P] [US2] cr-search : état et restauration de `value`. Fichier : packages/core/src/components/cr-search/cr-search.tsx.
- [X] T024 [P] [US2] Champs sensibles : passer **explicitement** `null` en second argument de `setFormValue`. Sans second argument, le navigateur mémoriserait la valeur (research R3). Aucun `formStateRestoreCallback` pour ces champs. Fichiers :
  - packages/core/src/components/cr-otp/cr-otp.tsx ;
  - packages/core/src/components/cr-card-input/cr-card-input.tsx ;
  - packages/core/src/components/cr-file-upload/cr-file-upload.tsx.
- [X] T025 [US2] Construire, puis lancer tests/fields-restore.spec.ts et toute la suite e2e.

**Checkpoint** : SC-003 et SC-004 atteints.

---

## Phase 5: User Story 3 - Une réinitialisation propre sur tous les champs (Priority: P3)

**Goal**: la même règle de valeur de départ sur les 16 champs, et aucune trace de la saisie après réinitialisation (FR-001 à FR-006).

**Independent Test**: la page `/champs`. Pour chaque champ : une valeur posée après l'affichage, une modification, puis une réinitialisation.

### Tests for User Story 3

- [X] T026 [US3] Compléter playground/next/tests/fields-reset.spec.ts avec une boucle sur `fields` (tests/fields.ts). Pour chaque champ :
  - **Valeur posée après l'affichage** : `setProp` pose une valeur de départ, sauf pour card-input et file-upload, qui n'en ont pas. `interactions[tag]` modifie le champ, puis `form.reset()`.
    - Le champ revient à la valeur posée, affichée et dans `formEntries`. Card-input et file-upload reviennent vides.
    - `recordEvents` ne compte aucun signal pendant la réinitialisation.
    - Aucune erreur n'est visible.
  - **Erreur posée par le code** : `error` est posé, puis la réinitialisation : le message reste.
  - **Cas particuliers** :
    - cr-otp prérempli (`setProp('value', '1234')`), modifié, puis réinitialisé : il revient à « 1234 » ;
    - cr-input avec `completions` et une suggestion acceptée (flèche droite), puis réinitialisé : l'indication « Complété pour vous » a disparu ;
    - cr-tag-input avec un texte tapé et non ajouté, puis réinitialisé : la saisie est vide.

  Voir le test échouer.

### Implementation for User Story 3

Pour chaque champ, remplacer les `initialValue ??= …` et `initial ??= …` par la règle de T006 :
- valeur de départ fixée dans `componentWillLoad` ;
- `@Watch` sur la propriété de valeur, ignoré quand `byField` est levé ;
- saisies de la personne enveloppées dans `byField`.

Envelopper aussi dans `byField` l'affectation faite dans `formStateRestoreCallback` (US2), pour qu'une restauration ne change pas la valeur de départ (FR-011). Ensuite, compléter `formResetCallback` selon research R6.

- [X] T027 [P] [US3] cr-input : règle de départ sur `value`. La réinitialisation remet aussi `filled = false`. Fichier : packages/core/src/components/cr-input/cr-input.tsx.
- [X] T028 [P] [US3] cr-textarea : règle de départ sur `value`. Fichier : packages/core/src/components/cr-textarea/cr-textarea.tsx.
- [X] T029 [P] [US3] cr-select : règle de départ sur `value` et `values`. La réinitialisation efface aussi le texte de recherche de la liste. Fichier : packages/core/src/components/cr-select/cr-select.tsx.
- [X] T030 [P] [US3] cr-checkbox et cr-switch : règle de départ sur `checked`. Fichiers : packages/core/src/components/cr-checkbox/cr-checkbox.tsx et packages/core/src/components/cr-switch/cr-switch.tsx.
- [X] T031 [P] [US3] cr-radio-group et cr-segmented : règle de départ sur `value`, à la place de la capture à l'affichage. Le mode onglets de cr-segmented reste sans réinitialisation. Fichiers : packages/core/src/components/cr-radio-group/cr-radio-group.tsx et packages/core/src/components/cr-segmented/cr-segmented.tsx.
- [X] T032 [P] [US3] cr-slider et cr-rating : règle de départ sur `value`. Fichiers : packages/core/src/components/cr-slider/cr-slider.tsx et packages/core/src/components/cr-rating/cr-rating.tsx.
- [X] T033 [P] [US3] cr-quantity : règle de départ sur `value`, à la place de la capture à l'affichage. Brouillon, `committed` et sens d'animation restent remis à zéro. Fichier : packages/core/src/components/cr-quantity/cr-quantity.tsx.
- [X] T034 [P] [US3] cr-otp : règle de départ sur `value`. La réinitialisation revient à la valeur de départ au lieu de `''`. Fichier : packages/core/src/components/cr-otp/cr-otp.tsx.
- [X] T035 [P] [US3] cr-date-picker : règle de départ sur `value`, en retirant les deux `initialValue ??=` des gestionnaires de saisie et de calendrier. Fichier : packages/core/src/components/cr-date-picker/cr-date-picker.tsx.
- [X] T036 [P] [US3] cr-tag-input : règle de départ sur `values`. La réinitialisation vide aussi le texte en cours de saisie et l'annonce en attente. Fichier : packages/core/src/components/cr-tag-input/cr-tag-input.tsx.
- [X] T037 [P] [US3] cr-file-upload et cr-card-input : la réinitialisation est inchangée (retour à vide). Vérifier seulement qu'aucun signal n'est émis et qu'`error` reste. Fichiers : packages/core/src/components/cr-file-upload/cr-file-upload.tsx et packages/core/src/components/cr-card-input/cr-card-input.tsx.
- [X] T038 [US3] Construire, puis lancer tests/fields-reset.spec.ts, tests/fields-restore.spec.ts et toute la suite e2e.

**Checkpoint** : SC-005 atteint, SC-001 confirmé sur les 16 champs.

**Écarts constatés pendant l'implémentation (US2 et US3)** :
- **`formDisabledCallback` dans les réglages communs.** Le rappel est identique sur les 16 champs. Il est passé dans `utils/field-props.ts`, puisque Stencil cherche les rappels de formulaire dans toute la chaîne de prototypes. Cela libère 4 lignes par champ.
- **Restauration différée.** Le navigateur peut rendre la valeur avant le premier rendu. `restore()` attend donc `componentOnReady()`, pour que la valeur de départ prise au chargement reste celle de la page.
- **Liste déroulante.** Une valeur restaurée absente des options est ignorée : le champ garde son choix courant. Le calcul du choix (`selectionOf`) et le filtrage (`restoredSelection`) sont passés dans `utils/selection.ts`, avec leur test unitaire.
- **Contrôle segmenté.** Le suivi de la pastille est passé dans `utils/segmented-segments.ts` (`observeThumb`), pour rester sous 200 lignes.
- **Rendu en retard d'une image.** Stencil ne réécrit un champ natif que si sa propre valeur a changé depuis le dernier rendu. La réinitialisation réécrit donc directement le champ natif pour la recherche, le champ texte et la zone de texte. Pour les autres champs, une réinitialisation lancée par le code dans la même image qu'une saisie peut laisser l'affichage en retard. Une personne ne peut pas être aussi rapide, et les tests attendent une image après chaque saisie.
- **Ordre des tests.** Le test en boucle de l'US3 (T026) a été écrit après le code des champs, et non avant. Il couvre les 16 champs et passe 3 fois sur 3.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T039 [P] (FR-014) Ajouter une section « Réinitialisation et restauration » à docs/content/docs/formulaires.fr.mdx et formulaires.mdx :
  - la valeur de départ, qui est la dernière valeur posée par la page ;
  - ce que la réinitialisation efface, et ce qu'elle garde (`error`) ;
  - les 13 champs restaurés ;
  - les 4 jamais restaurés, avec la raison ;
  - un champ React qui reçoit `value` ou `checked` suit la page et n'est pas restauré, comme un champ natif contrôlé ;
  - le cache de pages et la navigation interne d'une application d'une seule page ne sont pas concernés.
- [X] T040 [P] Vérifier que les fichiers touchés font moins de 200 lignes (`wc -l`), et relire le diff : aucun nom d'employeur ni mention d'outil dans le code, la doc ou les commits.
- [X] T041 Dérouler quickstart.md de bout en bout : build, Vitest, les deux e2e de la 002, puis toute la suite e2e, une suite lourde à la fois.
- [X] T042 [P] Passer la ligne 002 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 est indépendant.
- **Foundational (Phase 2)** : T002 vient d'abord. T003 et T004 suivent, en parallèle.
- **User stories** : toutes dépendent de la phase 2.
  - **US1 (P1)** ne dépend d'aucune autre story.
  - **US2 (P2)** est indépendante de l'US3 : la restauration affecte la valeur sans toucher aux captures `??=` actuelles. Elle touche `cr-search`, tout comme l'US1 (T023 après T007).
  - **US3 (P3)** touche les mêmes fichiers que l'US2. Elle doit envelopper dans `byField` les affectations de restauration posées par l'US2, si l'US2 est déjà faite.
- **Polish (Phase 6)** : après les stories retenues.

### Within Each User Story

- Écrire le test e2e de la story d'abord et le voir échouer.
- Modifier l'utilitaire partagé d'abord (T002, T012), puis les composants.
- Construire tokens, core et react avant les tests e2e.

### Parallel Opportunities

- **T013 à T024**, puis **T027 à T037** : un ou deux fichiers de composant par tâche.
- **T009 et T010** (démo et pages) se font pendant T012.
- **US2 et US3** touchent les mêmes composants. Pour aller en parallèle, découper par composant plutôt que par story, ou les enchaîner.

---

## Parallel Example: User Story 2

```bash
# Démo et pages en parallèle :
Task: "T009 [US2] playground/next/app/fields-restore-demo.tsx"
Task: "T010 [US2] playground/next/app/champs/restauration/page.tsx et suite/page.tsx"

# Après T012 (toState / fromState), les composants en parallèle :
Task: "T013 [US2] cr-input"
Task: "T014 [US2] cr-textarea"
Task: "T015 [US2] cr-select"
Task: "T016 [US2] cr-checkbox et cr-switch"
Task: "T021 [US2] cr-date-picker"
Task: "T024 [US2] otp, card-input, file-upload"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 : changeset.
2. Phase 2 : `byField`, son test et les aides e2e.
3. Phase 3 : US1. Arrêt pour valider : la recherche se vide avec « Effacer les filtres » et se désactive avec son groupe.
4. Livrable : une PR et une version corrective si on s'arrête là.

### Incremental Delivery

Une PR par story, chacune avec sa suite e2e au vert. Le changeset T001 accompagne la première PR, et chaque PR suivante complète son texte. Ordre : US1, puis US2, puis US3, puis la doc.

### Notes

- **Machine** :
  - une seule suite lourde à la fois ;
  - Vitest avec `--maxWorkers=2`, Playwright avec `--workers=2` ;
  - serveurs Next lancés avec `NODE_OPTIONS=--max-old-space-size=2048` et arrêtés après usage.
- **Tests** : ils attendent des états, pas des durées (principe V).
- **Navigateurs** : la restauration n'est testée que dans Chromium (research R9).
