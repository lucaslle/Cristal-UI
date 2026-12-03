# Tasks: APIs de formulaire uniformes

**Input**: Design documents from `/specs/001-apis-formulaire-uniformes/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/field-api.md, quickstart.md

**Tests**: inclus. Le principe V de la constitution impose des tests e2e par composant, et des tests unitaires pour toute logique pure.

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US6).

## Path Conventions

- Composants : `packages/core/src/components/cr-<nom>/cr-<nom>.tsx` et `.css`
- Utilitaires et styles partagés : `packages/core/src/utils/`, `packages/core/src/global/`
- Tests unitaires : `packages/core/test/` (Vitest, `--maxWorkers=2`)
- Démo et tests e2e : `playground/next/app/`, `playground/next/tests/` (Playwright, `--workers=2`, `test` et `expect` importés de `./fixtures`)
- Doc : `docs/content/docs/`, `docs/demos/` et `docs/demos/en/`

Les 16 champs : input, textarea, select, checkbox, switch, radio-group, slider, rating, quantity, otp, date-picker, file-upload, tag-input, card-input, search, segmented.

Règle pour toutes les tâches : chaque fichier source reste sous 200 lignes ; au-delà, extraire un utilitaire dans `packages/core/src/utils/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: passer `@cristal-ui/core` en ES2022, la condition du Mixin (research R1).

- [X] T001 Passer `target` et `lib` de `es2017` à `es2022` dans packages/core/tsconfig.json
- [X] T002 Construire tokens, core et react, puis lancer `vitest run --maxWorkers=2` (packages/core) et toute la suite e2e (playground/next, dont tests/ssr.spec.ts) ; corriger toute régression due à la nouvelle cible avant d'aller plus loin
- [X] T003 [P] Créer .changeset/apis-formulaire-uniformes.md : `minor` pour `@cristal-ui/core` et `@cristal-ui/react`, résumé des réglages communs et mention de la cible ES2022 (navigateurs à jour, Safari 16 ou plus)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: déclarer les réglages communs une seule fois et poser les outils de test partagés.

**⚠️ CRITICAL**: aucune user story ne commence avant la fin de cette phase.

- [X] T004 Créer le Mixin `fieldProps` dans packages/core/src/utils/field-props.ts. Il déclare, avec leur commentaire de doc en français :
  - `name?: string` (reflété) ;
  - `hint?: string` ;
  - `error?: string`, avec la règle « Non vide : champ invalide (`customError`) ; vide : retour à la validation automatique » ;
  - `required = false`, `disabled = false` et `readonly = false` (reflétés) ;
  - `size?: 's' | 'm' | 'l'` (reflété, sans défaut) ;
  - `errorAnimation: ErrorAnimation = 'none'` (reflété).
- [X] T005 Faire étendre `Mixin(fieldProps)` à cr-input, le modèle, et retirer ses `@Prop` en double, dans packages/core/src/components/cr-input/cr-input.tsx
- [X] T006 [P] Même migration pour packages/core/src/components/cr-textarea/cr-textarea.tsx
- [X] T007 [P] Même migration pour packages/core/src/components/cr-select/cr-select.tsx
- [X] T008 [P] Même migration pour packages/core/src/components/cr-checkbox/cr-checkbox.tsx
- [X] T009 [P] Même migration pour packages/core/src/components/cr-switch/cr-switch.tsx
- [X] T010 [P] Même migration pour packages/core/src/components/cr-radio-group/cr-radio-group.tsx
- [X] T011 [P] Même migration pour packages/core/src/components/cr-slider/cr-slider.tsx
- [X] T012 [P] Même migration pour packages/core/src/components/cr-rating/cr-rating.tsx (son `readonly` actuel passe au Mixin, même nom et même comportement)
- [X] T013 [P] Même migration pour packages/core/src/components/cr-quantity/cr-quantity.tsx
- [X] T014 [P] Même migration pour packages/core/src/components/cr-otp/cr-otp.tsx
- [X] T015 [P] Même migration pour packages/core/src/components/cr-date-picker/cr-date-picker.tsx
- [X] T016 [P] Même migration pour packages/core/src/components/cr-file-upload/cr-file-upload.tsx
- [X] T017 [P] Même migration pour packages/core/src/components/cr-tag-input/cr-tag-input.tsx
- [X] T018 [P] Même migration pour packages/core/src/components/cr-card-input/cr-card-input.tsx
- [X] T019 [P] Même migration pour packages/core/src/components/cr-search/cr-search.tsx
- [X] T020 [P] Même migration pour packages/core/src/components/cr-segmented/cr-segmented.tsx
- [X] T021 [P] Test unitaire packages/core/test/field-props.test.ts : les interfaces des 16 champs dans packages/core/src/components.d.ts déclarent toutes `name`, `hint`, `error`, `required`, `disabled`, `readonly`, `size` et `errorAnimation` (SC-001)
- [X] T022 [P] Créer la démo playground/next/app/fields-common-demo.tsx (les 16 champs dans un `<form data-testid="fields-form">`, chacun avec `label` et `name`, plus un `cr-button` de même taille), servie sur une page à part, playground/next/app/champs/page.tsx, avec son propre marqueur d'hydratation. Sur l'accueil, elle entrait en collision avec les tests existants qui ciblent les champs par nom
- [X] T023 [P] Créer l'aide e2e playground/next/tests/fields.ts : la liste des 16 champs, avec pour chacun le sélecteur, l'élément qui reçoit le focus et une action qui change la valeur au clavier ou à la souris
- [X] T024 Construire core et react, relancer toute la suite e2e : les tests existants passent sans modification (SC-006)

**Checkpoint**: les 16 champs exposent les réglages communs (sans effet visible pour l'instant sur ceux qui ne les utilisaient pas encore).

---

## Phase 3: User Story 1 - Aide et erreur sur n'importe quel champ (Priority: P1) 🎯 MVP

**Goal**: aide, message d'erreur et marque obligatoire affichés, reliés et annoncés de la même façon sur les 16 champs.

**Independent Test**: playground/next/tests/fields-help.spec.ts passe sur les 16 champs.

### Tests for User Story 1

- [X] T025 [P] [US1] Test e2e playground/next/tests/fields-help.spec.ts, en boucle sur les 16 champs de tests/fields.ts :
  - l'aide est reliée par `aria-describedby` ;
  - poser `error` donne `aria-invalid="true"`, le message et `form.checkValidity() === false` ; le retirer rend le champ valide ;
  - un champ `required` vide bloque `requestSubmit()` avec un message en français, puis en anglais avec `lang="en"` ;
  - la marque obligatoire est visible et l'élément focalisé porte `required` ou `aria-required` ;
  - avec aide et erreur ensemble, l'erreur vient en premier dans `aria-describedby` ;
  - axe ne trouve aucune violation dans les états aide, erreur et obligatoire.
- [X] T026 [P] [US1] Test unitaire packages/core/test/validation.test.ts : l'ordre de priorité du data-model, « error (message) > required et vide > validité native > valide », et un champ `readonly` ou `disabled` est toujours valide

### Implementation for User Story 1

- [X] T027 [US1] Ajouter dans packages/core/src/utils/validation.ts `fieldValidity`, une fonction pure, et `setFieldValidity`, qui remplace `internals.setValidity` dans les champs : lecture seule et désactivé valides, puis `error`, puis la validité propre du champ (obligatoire, format…), qui reste calculée par chaque champ
- [X] T028 [US1] Dans packages/core/src/utils/field.tsx, mettre l'erreur avant l'aide dans `describedBy`, et ajouter une aide pour poser `aria-required` sur un élément non natif
- [X] T029 [P] [US1] Aide, erreur et obligatoire sur cr-switch, avec `FieldText`, `syncValidity` et les styles `field-error*.css`, dans packages/core/src/components/cr-switch/cr-switch.tsx et .css
- [X] T030 [P] [US1] Aide et erreur sur cr-radio-group, ancre de validation sur le bouton radio focalisable, dans packages/core/src/components/cr-radio-group/cr-radio-group.tsx et .css
- [X] T031 [P] [US1] Aide, erreur et obligatoire sur cr-slider dans packages/core/src/components/cr-slider/cr-slider.tsx et .css
- [X] T032 [P] [US1] Aide, erreur et obligatoire sur cr-rating dans packages/core/src/components/cr-rating/cr-rating.tsx et .css
- [X] T033 [P] [US1] Aide et erreur sur cr-date-picker dans packages/core/src/components/cr-date-picker/cr-date-picker.tsx et .css
- [X] T034 [P] [US1] Erreur et obligatoire sur cr-file-upload dans packages/core/src/components/cr-file-upload/cr-file-upload.tsx et .css
- [X] T035 [P] [US1] Aide, erreur et obligatoire sur cr-search dans packages/core/src/components/cr-search/cr-search.tsx et .css
- [X] T036 [P] [US1] Aide, erreur et obligatoire sur cr-segmented dans packages/core/src/components/cr-segmented/cr-segmented.tsx et .css
- [X] T037 [US1] Corriger les 8 champs qui avaient déjà aide et erreur (input, textarea, select, checkbox, quantity, otp, tag-input, card-input) s'ils échouent à tests/fields-help.spec.ts (ordre, `aria-required`, message bilingue), dans leurs fichiers packages/core/src/components/cr-<nom>/
- [X] T038 [US1] Sortir les styles de la marque obligatoire, de l'aide et de l'erreur dans packages/core/src/global/field-text.css, inclus par les 16 champs (cr-segmented et cr-search n'utilisent pas tout field.css), pour un aspect et une place identiques (FR-007)

**Checkpoint**: US1 livrable seule. Une erreur serveur s'affiche de la même façon sur n'importe quel champ.

---

## Phase 4: User Story 2 - Une taille pour tout le formulaire (Priority: P2)

**Goal**: `size` `s`, `m` et `l` sur les 16 champs, alignés sur `cr-button`, et réglables pour tout un bloc avec `--cr-field-height`.

**Independent Test**: playground/next/tests/fields-size.spec.ts passe.

### Tests for User Story 2

- [X] T039 [P] [US2] Test e2e playground/next/tests/fields-size.spec.ts :
  - sans `size`, la hauteur est de 40 px, comme aujourd'hui ;
  - `s`, `m` et `l` donnent la même hauteur qu'un `cr-button` de même taille, au pixel près (SC-007) ;
  - `--cr-field-height: var(--cr-control-s)` sur le formulaire règle tous les champs sans `size`, et un `size="l"` l'emporte ;
  - une valeur inconnue donne `m` ;
  - en `s`, la cible cliquable de la case à cocher, du radio, de l'interrupteur, de la notation et du curseur fait au moins 24 × 24 px.

### Implementation for User Story 2

- [X] T040 [US2] Dans packages/core/src/global/field.css :
  - `:host([size='s'|'m'|'l']) { --cr-field-height: var(--cr-control-s|m|l) }` ;
  - remplacer `min-height: var(--cr-control-m)` par `var(--cr-field-height, var(--cr-control-m))` ;
  - commentaire `@prop --cr-field-height`.
- [X] T041 [P] [US2] Hauteur tirée de `--cr-field-height` dans les CSS de cr-input, cr-textarea (hauteur d'une ligne), cr-select, cr-date-picker et cr-search (packages/core/src/components/cr-<nom>/cr-<nom>.css)
- [X] T042 [P] [US2] Hauteur tirée de `--cr-field-height` dans les CSS de cr-quantity, cr-otp (côté des cases), cr-tag-input, cr-card-input et cr-file-upload (bouton)
- [X] T043 [P] [US2] Dimensions de cr-checkbox et cr-radio-group (côté de la case) et de cr-switch (rail et pastille) dérivées de `--cr-field-height`, avec une marge de clic d'au moins 24 px, dans leurs .css
- [X] T044 [P] [US2] Dimensions de cr-slider (pouce et rail), cr-rating (étoile) et cr-segmented (hauteur) dérivées de `--cr-field-height`, dans leurs .css

**Réalisé** : les règles `:host([size])` vivent dans packages/core/src/global/field-size.css, inclus par les 16 champs (cr-segmented n'utilise pas field.css). Chaque dimension garde sa valeur actuelle en repli. Seul écart d'aspect par défaut : la ligne de la case à cocher et de l'interrupteur fait au moins 24 px (cible de FR-011).

**Checkpoint**: US2 livrable seule. Un formulaire change de taille avec un seul réglage (SC-002).

---

## Phase 5: User Story 3 - Des événements prévisibles (Priority: P3)

**Goal**: `crInput` et `crChange` sur les 16 champs, avec le `detail` actuel de chacun.

**Independent Test**: playground/next/tests/fields-events.spec.ts passe.

### Tests for User Story 3

- [X] T045 [P] [US3] Test e2e playground/next/tests/fields-events.spec.ts, avec un journal des événements sur les 16 champs :
  - une interaction émet `crInput` puis `crChange`, avec le `detail` attendu du contrat ;
  - `crChange` n'est émis qu'une fois par validation ;
  - changer `value` par le code n'émet rien.

### Implementation for User Story 3

- [X] T046 [P] [US3] Ajouter `crChange<string>` à la perte du focus après modification dans packages/core/src/components/cr-textarea/cr-textarea.tsx
- [X] T047 [P] [US3] Ajouter `crInput<string | string[]>`, émis avant `crChange`, dans packages/core/src/components/cr-select/cr-select.tsx
- [X] T048 [P] [US3] Ajouter `crInput<boolean>` dans cr-checkbox et cr-switch (packages/core/src/components/cr-checkbox/cr-checkbox.tsx, cr-switch/cr-switch.tsx)
- [X] T049 [P] [US3] Ajouter `crInput` dans cr-radio-group (`string`), cr-rating (`number`) et cr-segmented (`string`)
- [X] T050 [P] [US3] Ajouter `crChange<string>`, quand le code est complet, dans packages/core/src/components/cr-otp/cr-otp.tsx (`crComplete` reste)
- [X] T051 [P] [US3] Ajouter `crInput<string>` dans packages/core/src/components/cr-date-picker/cr-date-picker.tsx
- [X] T052 [P] [US3] Ajouter `crInput` dans cr-file-upload (`File[]`) et cr-tag-input (`string[]`)
- [X] T053 [P] [US3] Ajouter `crChange<CardValue>` à la perte du focus du groupe dans packages/core/src/components/cr-card-input/cr-card-input.tsx
- [X] T054 [P] [US3] Ajouter `crChange<string>` à la perte du focus après modification dans packages/core/src/components/cr-search/cr-search.tsx (`crSubmit` reste)
- [X] T055 [US3] Vérifier qu'aucun des 16 champs n'émet `crInput` ou `crChange` depuis un `@Watch` ou un changement fait par le code (FR-014)

**Checkpoint**: US3 livrable seule.

---

## Phase 6: User Story 4 - Styler tous les champs d'un coup (Priority: P4)

**Goal**: zones `label`, `control`, `hint` et `error` communes, sans perdre les zones propres.

**Independent Test**: playground/next/tests/fields-parts.spec.ts passe.

### Tests for User Story 4

- [X] T056 [P] [US4] Test e2e playground/next/tests/fields-parts.spec.ts : une feuille de 4 règles `::part(label|control|hint|error)` change le style calculé des zones des 16 champs (SC-005) ; les zones propres existantes (`box`, `zone`, `star`, `segment`, `track`…) restent ciblables

### Implementation for User Story 4

- [X] T057 [P] [US4] Ajouter les noms communs manquants, avec leurs lignes `@part`, dans cr-textarea, cr-switch, cr-slider, cr-quantity et cr-card-input (packages/core/src/components/cr-<nom>/cr-<nom>.tsx)
- [X] T058 [P] [US4] Ajouter `control` sur le conteneur du groupe, avec `@part`, dans cr-radio-group, cr-rating, cr-otp (`part="box control"` ou conteneur) et cr-segmented
- [X] T059 [P] [US4] Ajouter `control` (`part="zone control"`) dans cr-file-upload et cr-tag-input, et `label` dans cr-search et cr-segmented

**Checkpoint**: US4 livrable seule.

---

## Phase 7: User Story 5 - Lecture seule partout (Priority: P5)

**Goal**: `readonly` sur les 16 champs. Le champ reste focalisable, refuse toute modification, envoie sa valeur et sort de la validation. `disabled` l'emporte.

**Independent Test**: playground/next/tests/fields-readonly.spec.ts passe.

### Tests for User Story 5

- [X] T060 [P] [US5] Test e2e playground/next/tests/fields-readonly.spec.ts, pour chacun des 16 champs en `readonly` :
  - le champ reçoit le focus au clavier et annonce son état (`readonly` ou `aria-readonly`) ;
  - le clic, le clavier et le glissement ne changent pas la valeur ;
  - `FormData` contient la valeur ;
  - `readonly` et `required` sur un champ vide ne bloquent pas l'envoi ;
  - `disabled` et `readonly` ensemble : pas de focus, valeur absente.

### Implementation for User Story 5

- [X] T061 [P] [US5] Passer `readonly` natif aux contrôles de cr-input, cr-textarea, cr-search, cr-quantity (boutons plus et moins inertes) et cr-otp (packages/core/src/components/cr-<nom>/cr-<nom>.tsx)
- [X] T062 [P] [US5] Lecture seule dans cr-select et cr-date-picker : la liste ou le calendrier ne s'ouvre pas, `aria-readonly` sur le combobox
- [X] T063 [P] [US5] Lecture seule dans cr-checkbox, cr-switch, cr-radio-group et cr-segmented : interactions ignorées, `aria-readonly`
- [X] T064 [P] [US5] Lecture seule dans cr-slider : flèches, glissement et clic ignorés, `aria-readonly` sur le slider
- [X] T065 [P] [US5] Lecture seule dans cr-file-upload (zone de dépôt et bouton inactifs, liste visible), cr-tag-input (ni ajout ni retrait) et cr-card-input (champs natifs en `readonly`)
- [X] T066 [US5] Les 16 champs appellent `syncValidity` (T027) avec `readonly`, et `setFormValue` continue d'envoyer la valeur en lecture seule

**Réalisé, avec deux exceptions assumées** :
- cr-rating garde son mode lecture seule existant, une image nommée par la note, sans arrêt de tabulation (FR-002 l'emporte) ;
- cr-file-upload n'a pas d'attribut ARIA pour annoncer la lecture seule d'un bouton de fichier ; la zone et le retrait sont inactifs.

**Checkpoint**: US5 livrable seule.

---

## Phase 8: User Story 6 - Une icône ou un texte avant et après la valeur (Priority: P6)

**Goal**: slots `start` et `end` dans la bordure de cr-input, cr-textarea, cr-select, cr-date-picker et cr-search.

**Independent Test**: playground/next/tests/fields-slots.spec.ts passe.

### Tests for User Story 6

- [X] T067 [P] [US6] Test e2e playground/next/tests/fields-slots.spec.ts :
  - le contenu `start` et `end` est dans la bordure ;
  - une valeur longue ne passe pas dessous (le texte du contrôle s'arrête avant la boîte du slot `end`) ;
  - une icône Cristal en slot n'est pas annoncée ;
  - un bouton en slot `end` est dans l'ordre de tabulation.

### Implementation for User Story 6

- [X] T068 [US6] Mise en page flex de la boîte bordée avec les emplacements `start` et `end`, alignés verticalement, dans packages/core/src/global/field.css
- [X] T069 [P] [US6] Slots `start` et `end`, avec leurs lignes `@slot`, dans cr-input et cr-search
- [X] T070 [P] [US6] Slot `start` dans cr-textarea (`end` existe déjà), et slots `start` et `end` dans cr-select et cr-date-picker

**Réalisé** : packages/core/src/utils/affix.ts (`watchAffixes`) mesure le contenu des slots et réserve sa place (`--cr-field-start`, `--cr-field-end`) ; la bordure reste sur `::part(control)`. Le slot end existant de cr-textarea passe aussi par cette mesure, à la place des 40 px fixes. Dans cr-search, les slots sont dans le flux de la barre ; dans cr-select, le contenu end se place après le chevron.

**Checkpoint**: les 6 user stories sont livrées.

---

## Phase 9: Polish & Cross-Cutting Concerns

- [ ] T071 [P] Test e2e playground/next/tests/fields-a11y.spec.ts : axe ne trouve aucune violation sur les 16 champs dans les 6 états (normal, aide, erreur, obligatoire, lecture seule, désactivé), en thème clair et en thème sombre (SC-004)
- [ ] T072 [P] Page docs/content/docs/formulaires.fr.mdx et formulaires.mdx :
  - les réglages communs ;
  - la taille par bloc avec `--cr-field-height` ;
  - les événements ;
  - les zones stylables ;
  - les slots ;
  - les priorités d'état du data-model.
- [ ] T073 [P] Démos docs/demos/fields-common.tsx et docs/demos/en/fields-common.tsx : les 16 champs dans les 3 tailles, et un champ texte, un sélecteur de date et un bouton alignés sur une ligne
- [ ] T074 Ajouter `formulaires` dans docs/content/docs/meta.json et meta.fr.json, et un lien vers « Formulaires » dans les 32 pages des 16 champs (docs/content/docs/composants/*.mdx)
- [ ] T075 Vérifier que chaque fichier touché sous packages/core/src fait moins de 200 lignes, et extraire un utilitaire sinon
- [ ] T076 Construire tout, lancer `vitest run --maxWorkers=2` et la suite e2e complète (`--workers=2`), puis suivre specs/001-apis-formulaire-uniformes/quickstart.md, vérification à l'écran comprise (serveur de doc arrêté ensuite)
- [ ] T077 Relire le diff : aucun nom d'employeur, aucune mention d'assistant ; commits au nom de Lucas LALICHE

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 puis T002 (la cible doit être validée seule) ; T003 est indépendant.
- **Foundational (Phase 2)** : dépend de T002. T004, puis T005 (modèle), puis T006 à T020 en parallèle ; T021 à T023 en parallèle ; T024 en dernier.
- **User stories (Phases 3 à 8)** : toutes dépendent de la phase 2.
  - US1 (P1) ne dépend d'aucune autre story.
  - US2 (P2) est indépendante ; elle touche surtout le CSS, alors que US1 touche le TSX.
  - US3 (P3) est indépendante.
  - US4 (P4) profite de US1, car `FieldText` pose déjà `part="hint"` et `part="error"`, mais reste faisable seule.
  - US5 (P5) dépend de T027 (`syncValidity`, US1) pour la validité en lecture seule.
  - US6 (P6) dépend de T040 et T068, car les deux modifient global/field.css : à faire après US2.
- **Polish (Phase 9)** : après les stories retenues.

### Within Each User Story

- Écrire le test e2e de la story d'abord et le voir échouer.
- Faire d'abord les modifications partagées (utils, global), puis celles des composants.
- Construire core et react avant de lancer les tests e2e.

### Parallel Opportunities

- T006 à T020 : un fichier par composant.
- Dans chaque story, les tâches [P] touchent des composants différents.
- Plusieurs stories touchent les mêmes fichiers de composant (US1, US3 et US5 sur les TSX ; US2 et US6 sur les CSS). Pour aller en parallèle, découper par composant plutôt que par story, ou enchaîner les stories.

---

## Parallel Example: User Story 1

```bash
# Tests en premier, en parallèle :
Task: "T025 [US1] e2e playground/next/tests/fields-help.spec.ts"
Task: "T026 [US1] unit packages/core/test/validation.test.ts"

# Après T027 et T028 (partagés), les composants en parallèle :
Task: "T029 [US1] cr-switch"
Task: "T030 [US1] cr-radio-group"
Task: "T031 [US1] cr-slider"
Task: "T032 [US1] cr-rating"
Task: "T033 [US1] cr-date-picker"
Task: "T034 [US1] cr-file-upload"
Task: "T035 [US1] cr-search"
Task: "T036 [US1] cr-segmented"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 : cible ES2022, validée seule.
2. Phase 2 : Mixin, démo, aides de test ; aucune régression.
3. Phase 3 : US1. Arrêt pour valider : une erreur serveur s'affiche partout de la même façon.
4. Livrable : une PR et une version mineure si on s'arrête là.

### Incremental Delivery

Une PR par phase, ou par groupe de phases, chacune avec sa suite e2e au vert. Le changeset T003 accompagne la première PR, et chaque PR suivante complète son texte. Ordre : US1, puis US2, US3, US4, US5, US6, puis la doc.

### Notes

- Machine : une seule suite lourde à la fois ; Vitest avec `--maxWorkers=2`, Playwright avec `--workers=2` ; serveurs Next avec `NODE_OPTIONS=--max-old-space-size=2048`, arrêtés après usage.
- Les tests e2e attendent des états, pas des durées (principe V).
