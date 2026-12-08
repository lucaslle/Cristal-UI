# Tasks: Plage de dates et sélecteur d'heure

**Input**: Design documents from `/specs/006-plage-dates-heure/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/champs-temporels.md, quickstart.md

**Tests**: inclus. La spec mesure la saisie au clavier (SC-002), les raccourcis (SC-003), l'égalité avec le sélecteur de date (SC-004), l'accessibilité (SC-005) et la non-régression (SC-006) ; le principe V impose des tests unitaires pour la logique pure (dates, heures).

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US4).

## Path Conventions

- Composants : `packages/core/src/components/cr-date-range/` et `cr-time-picker/` ; vues et logique dans `packages/core/src/utils/`.
- Tests : unitaires dans `packages/core/test/` (Vitest, `--maxWorkers=2`) ; e2e dans `playground/next/tests/` (`--project=e2e`, `--workers=2`) ; captures `pnpm --filter playground-next visual`.
- Playground : page `/champs` (`app/fields-common-demo.tsx`) et page des captures (`app/captures/fields.tsx`).
- Doc : `docs/content/docs/composants/plage-de-dates(.fr).mdx`, `selecteur-d-heure(.fr).mdx`, démos dans `docs/demos/` et `docs/demos/en/`.

Règles pour toutes les tâches :
- `cr-date-picker` ne change pas : `date-picker.spec.ts` et ses captures passent sans modification après chaque phase.
- Toute date se calcule en UTC (`utils/date.ts`) ; aucun test ne dépend du jour réel (date en paramètre ou `page.clock`).
- Les règles des champs : `Mixin(fieldProps)`, `FieldHeader`, `setFieldValidity`, `fieldStates`, `byField` et `restore`, comme `cr-date-picker`.
- Chaque fichier reste sous 200 lignes.

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 [P] Créer .changeset/plage-dates-heure.md : `minor` pour `@cristal-ui/core` et `@cristal-ui/react` (deux champs), en français puis en anglais.
- [X] T002 [P] Ajouter à packages/core/src/utils/messages-fr.ts et messages-en.ts les textes de data-model.md (« Textes intégrés ») : `rangeFrom`, `rangeTo`, `rangeChoose`, `rangeStart`, `rangeEnd`, `rangeStartMissing`, `rangeEndMissing`, `rangeOrder`, `rangePresets`, les cinq `preset…`, `timeHint`, `timeFormat`, `timeRange`, `timeChoose`, `timeList`. Si un fichier dépasse 200 lignes, regrouper ces textes dans un objet imbriqué.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose** : la logique pure des deux champs, testée à date fixe.

- [X] T003 [P] Créer packages/core/test/date-range.test.ts : `orderRange(a, b)` (du plus ancien au plus récent, un seul jour valide) ; `pickDay(state, day)` selon le tableau « Choix au calendrier » de data-model.md ; `dayMark(day, start, end, preview?)` (`start`, `end`, `inside`, `preview`) ; `presetRange(key, today)` pour les cinq mots-clés au 10 mars 2025 (« 7 derniers jours » = 4–10 mars), au 31 mai, et « Mois dernier » en janvier (décembre de l'année précédente) ; `parsePreset('2025-01-08/2025-02-04')` ; `rangeProblem` (ordre de data-model.md : format, bornes, obligatoire, début ou fin manquant, fin avant début ; saisie visée). Le voir échouer.
- [X] T004 [P] Créer packages/core/test/time.test.ts : `parseTime` pour chaque saisie acceptée et refusée de data-model.md ; `formatTime('fr-FR' | 'en-US', …)` (« 14:30 », « 2:30 PM », « 12:00 AM », « 12:00 PM », espace normale avant AM/PM) ; `timeSlots('09:00', '19:00', 30)` (21 créneaux), sans bornes (48), pas de 1 minute (1 440) ; `nearestSlot` ; `timeProblem` (format, bornes affichées dans la langue, obligatoire). Le voir échouer.
- [X] T005 Créer packages/core/src/utils/date-range.ts (sur utils/date.ts) et faire passer T003.
- [X] T006 Créer packages/core/src/utils/time.ts et faire passer T004.

---

## Phase 3: User Story 1 - Choisir une période (Priority: P1) 🎯 MVP

**Goal** : une période tapée ou choisie au calendrier, envoyée en deux dates ISO.

**Independent Test** : quickstart.md, scénarios « Saisie fr », « Calendrier », « Bornes », « Erreurs », « Noms » et « Mêmes dates que le sélecteur ».

### Tests for User Story 1

- [X] T007 [US1] Ajouter `cr-date-range` (« Période de commande », `name="f-periode"`) à la page `/champs` (playground/next/app/fields-common-demo.tsx), puis créer playground/next/tests/date-range.spec.ts :
  - « 1/3/2025 » et « 15/03/2025 » tapés puis champ quitté : affichage « 01/03/2025 » et « 15/03/2025 », formulaire `f-periode-start=2025-03-01`, `f-periode-end=2025-03-15` ;
  - calendrier : 1er puis 15 mars à la souris, puis au clavier ; `aria-selected` sur les 15 jours, début et fin annoncés par leur nom, forme différente des jours compris ; fermeture ;
  - 15 puis 1er : période remise dans l'ordre ;
  - `min` et `max` : jours hors bornes désactivés ;
  - obligatoire avec le seul début : envoi bloqué, « Saisissez la date de fin. » sur la saisie de fin ; fin avant début : message d'ordre ;
  - noms accessibles « Période de commande, du » et « …, au », format dans la description ;
  - SC-004 : un même jeu de saisies (fr et en, séparateurs variés, dates impossibles) donne le même affichage dans `cr-date-picker` et dans la plage.

  Le voir échouer.

### Implementation for User Story 1

- [X] T008 [US1] Étendre packages/core/src/utils/calendar-view.tsx : propriétés facultatives `range` (`start`, `end`) et `onPreview` ; avec une période, `aria-multiselectable` sur la grille, `aria-selected` sur les jours de la période, `data-mark` (`dayMark`) sur chaque jour, nom du début et de la fin complété (`rangeStart`, `rangeEnd`). Styles des marques dans packages/core/src/components/cr-date-picker/date-picker-calendar.css (pastilles pleines aux bouts, bande continue entre eux, aperçu au survol en pointillé), sans effet sans `data-mark`. Vérifier date-picker.spec.ts et les captures du sélecteur de date : inchangés.
- [X] T009 [US1] Créer packages/core/src/components/cr-date-range/ (tsx, css, et utils/date-range-view.tsx pour la boîte aux deux saisies) :
  - `start`, `end`, `min`, `max`, `fieldProps` ; deux saisies `part="control start"` et `part="control end"` reliées par `aria-labelledby` au libellé et à « du » ou « au » masqués ; bouton `part="button"` (icône calendrier) ;
  - saisie comme `cr-date-picker` (texte, valeur ISO, remise au format en quittant) ;
  - calendrier par `CalendarPanel` avec `range` et `pickDay` ; fermé après la fin ;
  - `FormData` `{name}-start` et `{name}-end` ; `rangeProblem` sur la saisie visée ; `fieldStates` (dont `open`) ;
  - `crInput` et `crChange` avec `{ start, end }` ;
  - `formResetCallback`, `formStateRestoreCallback` (lecture du `FormData`).
- [X] T010 [US1] Build, date-range.test.ts, date-range.spec.ts, date-picker.spec.ts, captures existantes sans régénération.

**Checkpoint** : US1 livrable.

---

## Phase 4: User Story 2 - Des raccourcis de période (Priority: P2)

**Goal** : choisir une période courante en deux actions.

**Independent Test** : quickstart.md, scénario « Raccourcis ».

### Tests for User Story 2

- [X] T011 [US2] Dans date-range.spec.ts, partie raccourcis, horloge figée au 10 mars 2025 (`page.clock.setFixedTime`) sur une plage avec `presets="today last-7-days last-30-days this-month last-month"` et l'option « Soldes d'hiver » :
  - ouvrir puis « 7 derniers jours » : 04/03/2025 – 10/03/2025, calendrier fermé (deux actions) ;
  - l'option propre remplit sa période ;
  - en rouvrant, le raccourci correspondant a `aria-pressed="true"` ;
  - avec `min="2025-03-05"`, « 30 derniers jours » est `aria-disabled` ;
  - `lang="en"` : « Last 7 days ».

  Le voir échouer.

### Implementation for User Story 2

- [X] T012 [US2] cr-date-range : `presets` ; options enfants lues par `readOptions` et `parsePreset` ; liste `part="presets"` de boutons `part="preset"` dans le panneau du calendrier (à côté de la grille, au-dessus sur écran étroit), dans le piège de Tab de `CalendarPanel` ; `aria-pressed` pour celui qui correspond, coche visible ; `aria-disabled` hors bornes ; un choix remplit, émet les signaux et ferme. Calcul des périodes à l'ouverture du calendrier.
- [X] T013 [US2] Build, date-range.spec.ts complet, date-range.test.ts.

**Checkpoint** : US2 livrable.

---

## Phase 5: User Story 3 - Choisir une heure (Priority: P3)

**Goal** : une heure tapée ou choisie dans une liste bornée.

**Independent Test** : quickstart.md, scénarios « Heure fr / en », « Liste » et « Erreurs heure ».

### Tests for User Story 3

- [X] T014 [US3] Ajouter `cr-time-picker` (« Heure de retrait », `name="f-heure"`, `min="09:00"`, `max="19:00"`) à la page `/champs`, puis créer playground/next/tests/time-picker.spec.ts :
  - « 14h30 » puis champ quitté : « 14:30 », envoi `f-heure=14:30` ;
  - `lang="en"` : « 2:30 pm » → « 2:30 PM », envoi `14:30` ;
  - Flèche bas ouvre la liste (`aria-expanded`), flèches et Entrée choisissent, la liste se ferme, le focus reste dans la saisie ; Échap ferme sans choisir ;
  - avec 14:10 saisi, la liste met 14:00 en avant (`aria-activedescendant`), et 14:10 reste accepté ;
  - aucun horaire avant 09:00 ni après 19:00 ; « 20:00 » : message des bornes, envoi bloqué ; « 25:10 » : message de format.

  Le voir échouer.

### Implementation for User Story 3

- [X] T015 [US3] Créer packages/core/src/components/cr-time-picker/ (tsx, css) :
  - `value`, `min`, `max`, `step` (30), `fieldProps` ;
  - saisie `role="combobox"` (`aria-autocomplete="none"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`), bouton `part="button"` (icône horloge) ;
  - liste `part="listbox"` par `createPopup` et `OptionList`, clavier par `keyMove` (plus Alt+Flèche bas, Page haut, Page bas), `revealInList` ;
  - texte remis au format en quittant ; `timeProblem` ; `fieldStates` (dont `open`) ; signaux ; reset et restauration comme `cr-date-picker`.
- [X] T016 [US3] Build, time.test.ts, time-picker.spec.ts.

**Checkpoint** : US3 livrable.

---

## Phase 6: User Story 4 - Les mêmes réglages que les autres champs (Priority: P4)

**Goal** : les deux champs suivent toutes les règles des specs 001 et 002 (SC-001 : 18 sur 18).

**Independent Test** : quickstart.md, scénario « Réglages communs, reset, restauration ».

- [X] T017 [US4] Ajouter `cr-date-range` et `cr-time-picker` à playground/next/tests/fields.ts : `fields` (`canBeEmpty: true`, `box`, `aligned: true`) et `interactions` (taper une période, une heure) ; dans fields-reset.spec.ts, leurs `pageValues` et `changes`. Lancer toutes les suites communes (`fields-*.spec.ts`, `field-states.spec.ts`, `field-error.spec.ts`, `fieldset.spec.ts`) et corriger les deux champs jusqu'à ce qu'elles passent sans modifier leurs attentes.
- [X] T018 [US4] Captures : ajouter les deux champs à la liste `FIELDS` de playground/next/tests/visual/capture.ts et à playground/next/app/captures/fields.tsx (une période et une heure posées), plus le calendrier de plage ouvert et la liste d'heures ouverte dans les captures ouvertes ; relire chaque nouvelle image, puis `-g` sur ces seules captures. Les captures existantes restent identiques.
- [X] T019 [US4] Seuils de poids des deux composants (`sizes --update`, qui n'ajoute que les manquants) ; variables documentées (`@prop`) ajoutées à css-variables.test.ts s'il y en a.

**Checkpoint** : toutes les stories livrées.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T020 [P] Créer playground/next/tests/temporal-a11y.spec.ts : axe sans violation pour les deux champs dans les états normal, aide, erreur, obligatoire, lecture seule et désactivé, plus calendrier et liste ouverts, dans les deux thèmes (SC-005) ; cibles du calendrier et des raccourcis d'au moins 24 × 24 px à 375 px de large, sans défilement horizontal.
- [X] T021 [P] Doc : pages docs/content/docs/composants/plage-de-dates et selecteur-d-heure (.fr.mdx et .mdx, après « Sélecteur de date » dans meta.json et meta.fr.json), avec démos (docs/demos/ et en/) et `ApiReference` ; page « Formulaires » (formulaires.fr.mdx et .mdx) : 18 champs, et les deux nouveaux dans la liste ; commentaire de `fieldProps` (« 18 champs »).
- [X] T022 [P] Vérifier `pnpm check:lines`, `pnpm --filter @cristal-ui/core sizes`, et relire le diff : aucun nom d'employeur ni mention d'outil.
- [X] T023 Dérouler quickstart.md de bout en bout, une suite lourde à la fois : Vitest, captures, toute la suite e2e ; build de la doc, pages vérifiées en français et en anglais.
- [ ] T024 [P] Passer la ligne 006 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **Page de test dédiée** : les tests propres aux deux champs tournent sur une page `/temps` (formulaire français, section anglaise, sélecteur de date témoin pour SC-004) ; la page `/champs` les reçoit pour les suites communes (US4).
- **Ordre et commits** : `/temps` utilise les deux champs ; le sélecteur d'heure (US3) a donc été écrit avec la plage, et US1 à US3 sont dans un même commit.
- **« Valeur validée » de la plage** : `crChange` part quand le focus quitte tout le champ (la boîte), pas en passant de « du » à « au » ni au bouton du calendrier ; une seule validation pour les deux dates. Le premier Tab après la date de fin mène au bouton du calendrier, encore dans le champ.
- **Clavier du calendrier de plage** : Entrée et Espace choisissent le jour focalisé de l'état, pas le bouton qui a le focus du DOM. Une frappe plus rapide que le rendu choisissait sinon le jour précédent.
- **Raccourcis** : `CalendarPanel` reçoit des enfants (la liste des raccourcis), placés à côté du mois et ajoutés à son piège de Tab ; sans enfants, le calendrier du sélecteur de date ne change pas. Avec raccourcis, le panneau s'élargit jusqu'à 560 px (au-dessus du mois sur un écran étroit).
- **Sélecteur d'heure** : un texte illisible (« 25:10 ») restait effacé par l'observateur de `value` ; il est gardé, pour que la personne le corrige. Page haut et Page bas ne sont pas gérés dans la liste (flèches, Début, Fin suffisent ; la spec ne les demande pas).
- **Correctif du sélecteur de date, demandé en cours de route** : une date retapée autrement (« 01.03.2025 » après « 01/03/2025 ») et quittée aussitôt gardait la frappe, parce que le texte remis au format égalait celui du dernier rendu et que le rendu ne réécrivait pas la saisie. `settle` (`utils/date-field.tsx`) écrit le texte dans l'élément ; il sert au sélecteur de date, à la plage et à l'heure. Un test couvre les trois champs ; le changeset le mentionne.
- **SC-004** : les deux champs sont vidés entre deux cas et comparés deux images après le départ du champ (affichage et `aria-invalid`).
- **Suites communes** : deux listes écrites à la main ont reçu les deux champs (le sélecteur du test du `fieldset`, la démo de restauration) ; la table des types de `detail` déclare `object` pour la plage, comme pour la carte bancaire. Aucune attente n'a changé. 290 tests sur 290.
- **Captures** : les deux champs sont en fin de page des captures (`time-fields.tsx`), pour ne déplacer aucun cadre existant ; aucune image existante ne change. Playwright écrit les images manquantes au premier passage : celles de la plage, écrites avant le réglage de la largeur du calendrier et de l'écart entre les dates, ont été régénérées et relues.
- **Écran étroit** : les deux saisies de la plage n'ont plus de largeur propre (`width: 0`, elles grandissent dans la boîte) ; sinon le champ débordait à 375 px, et le calendrier avec lui.
- **Poids** : seuils de `cr-date-range` (33,9 ko) et `cr-time-picker` (32,1 ko) ajoutés ; le seuil du total passe de 242,4 à 272,9 ko (mesure + 10 %, la règle de `sizes.mjs`), les deux champs ajoutant environ 8 ko propres.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 et T002 indépendants.
- **Foundational (Phase 2)** : T003 puis T005 ; T004 puis T006 ; les deux paires en parallèle. Bloque toutes les stories.
- **US1 (P1)** dépend de T002 et T005.
- **US2 (P2)** dépend de l'US1.
- **US3 (P3)** dépend de T002 et T006 seulement ; peut se faire pendant l'US1 ou l'US2.
- **US4 (P4)** dépend des US1 et US3.
- **Polish (Phase 7)** : après les stories retenues.

### Within Each User Story

- Écrire le test d'abord et le voir échouer.
- Construire core et react, puis le playground (mode compile en local si besoin), avant les e2e et les captures.
- Après chaque phase : date-picker.spec.ts et captures existantes sans régénération.

### Parallel Opportunities

- Phase 1 : T001 et T002.
- Phase 2 : T003/T005 et T004/T006.
- US3 entière en parallèle des US1 et US2.
- Phase 7 : T020, T021 et T022.

---

## Parallel Example: User Story 3 pendant User Story 1

```bash
Task: "T014 [US3] playground/next/tests/time-picker.spec.ts"
Task: "T008 [US1] packages/core/src/utils/calendar-view.tsx, période facultative"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : textes, logique pure.
2. Phase 3 : US1. Arrêt pour valider : une période tapée ou choisie, envoyée en deux dates, sélecteur de date inchangé.

### Incremental Delivery

Une seule branche, un commit par story, une PR.

### Notes

- Machine : une seule suite lourde à la fois, conteneur des captures compris, après vérification de `pgrep` en ignorant les boucles d'attente ; Vitest `--maxWorkers=2`, Playwright `--workers=2` ; serveurs Next avec `NODE_OPTIONS=--max-old-space-size=2048`, arrêtés par leur numéro de processus.
- Config locale : `-c pw-3170.config.ts --project=e2e`.
- Captures : jamais `visual:update` sur toute la suite ; `-g` sur les seules captures concernées.
- Navigateurs : seul Chromium est testé.
