# Tasks: Sélecteur de date plus complet

**Input**: Design documents from `/specs/019-selecteur-date-complet/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/date-complete.md, quickstart.md

**Tests**: inclus. La spec mesure les chemins vers un jour indisponible (SC-001), la saisie au clavier (SC-003), le nombre de clics (SC-004), le petit écran (SC-005), l'accessibilité (SC-006) et la non-régression (SC-007) ; le principe V impose des tests unitaires pour la logique pure.

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule, après celles dont elle dépend.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US4).

## Path Conventions

- Composants : `packages/core/src/components/` ; vues et logique dans `packages/core/src/utils/`.
- Tests : unitaires dans `packages/core/test/` (Vitest, `--maxWorkers=2`) ; e2e dans `playground/next/tests/` (projets `e2e`, `firefox`, `webkit`, `--workers=2`) ; captures `pnpm --filter playground-next visual`.
- Playground : page `/temps` (`app/temps/page.tsx`) pour les tests propres aux champs, `/champs` (`app/fields-common-demo.tsx`) pour les suites communes, `/captures` pour les images.
- Doc : `docs/content/docs/`, démos dans `docs/demos/` et `docs/demos/en/`.

Règles pour toutes les tâches :
- Aucun test existant de `date-picker.spec.ts`, `date-range.spec.ts` et `time-picker.spec.ts` ne change, et aucune capture existante n'est régénérée (SC-007).
- Les nouveaux champs de `/temps` vont dans une section à part, hors du formulaire `time-form` : les tests actuels lisent tout ce qu'il envoie.
- Toute date se calcule en UTC ; aucun test ne dépend du jour réel (valeur fixe ou `page.clock`).
- Chaque fichier reste sous 200 lignes. `messages-fr.ts` et `messages-en.ts` en ont 196.

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Relever l'état de départ : `git diff origin/main --stat`, `pnpm --filter @cristal-ui/core sizes`, puis date-picker.spec.ts, date-range.spec.ts, time-picker.spec.ts et temporal-a11y.spec.ts (playground/next/tests/) dans les trois moteurs. Tout doit être vert avant de commencer.
- [X] T002 [P] Créer .changeset/date-complete.md : `minor` pour `@cristal-ui/core` et `@cristal-ui/react`, en français puis en anglais : `unavailable`, `months`, `cr-date-time`, et la correction du message de la plage.
- [X] T003 [P] Ajouter les cinq textes de data-model.md (« Textes ajoutés ») à packages/core/src/utils/messages-fr.ts, messages-en.ts et au type `Messages` de i18n.ts : `dateUnavailable`, et un objet `dateTime` d'une ligne (`date`, `time`, `timeMissing`, `dateMissing`).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose** : le découpage, sans aucun changement visible. Il fait la place aux trois stories.

- [X] T004 [P] Créer packages/core/test/calendar-state.test.ts : les trois fonctions de R4, selon le tableau « État du calendrier » de data-model.md, avec un et deux mois. Cas à couvrir : ouvrir sur une valeur hors bornes ; 31 mars → 1er avril sans déplacer deux mois (`first` inchangé) ; dernier jour du second mois → avance d'un mois ; jour plus tôt ; 31 janvier + un mois ; `min` et `max` au changement de mois ; `direction`. Le voir échouer.
- [X] T005 Créer packages/core/src/utils/calendar-state.ts et faire passer T004.
- [X] T006 Utiliser calendar-state.ts dans packages/core/src/components/cr-date-picker/cr-date-picker.tsx et cr-date-range/cr-date-range.tsx, à la place de `show`, `move` et du changement de mois recopiés. HTML rendu identique.
- [X] T007 [P] Sortir de packages/core/src/components/cr-time-picker/cr-time-picker.tsx la vue de la liste vers packages/core/src/utils/time-view.tsx et la lecture des touches vers utils/time.ts (R8) ; compléter packages/core/test/time.test.ts pour les touches (flèches, Début, Fin, Alt+flèche bas, Entrée, Échap).
- [X] T008 Contrôler le découpage : build de core et react, Vitest, puis les quatre fichiers de T001 dans les trois moteurs, `pnpm check:lines`, et `pnpm --filter playground-next visual` sans régénération. Commit.

**Checkpoint** : rien n'a changé pour les utilisateurs, et les trois composants ont de la place.

---

## Phase 3: User Story 1 - Bloquer les jours impossibles (Priority: P1) 🎯 MVP

**Goal** : `unavailable` sur le sélecteur de date et la plage ; aucun chemin ne permet d'envoyer un jour bloqué.

**Independent Test** : quickstart.md, partie 4, scénario « Livraison ».

### Tests for User Story 1

- [X] T009 [P] [US1] Compléter packages/core/test/date.test.ts : lecture de `unavailable` (`saturday sunday 2026-12-25`, espaces multiples, mot inconnu et `2026-02-31` ignorés, chaîne vide) ; `dateProblem` avec un jour bloqué (`customError`, message propre, l'intervalle l'emporte s'il est aussi dépassé). Compléter date-range.test.ts : `rangeProblem` avec un début ou une fin bloqués, période qui traverse des jours bloqués acceptée. Le voir échouer.
- [X] T010 [US1] Ajouter à playground/next/app/temps/page.tsx une section « Livraison » : un sélecteur (`unavailable="saturday sunday 2026-12-25"`, `value="2026-12-18"`) dans son formulaire, et une plage avec les mêmes jours, des raccourcis propres (l'un finit un samedi) et `required`. Si la page dépasse 200 lignes, sortir la section dans app/temps/delivery.tsx.
- [X] T011 [US1] Créer playground/next/tests/date-unavailable.spec.ts :
  - calendrier : samedis, dimanches et 25 décembre barrés, sur deux mois visités ; clic et toucher sans effet ;
  - du vendredi 18, flèche droite : le samedi a le focus, `aria-disabled="true"`, Entrée et Espace ne le choisissent pas ;
  - « 25/12/2026 » tapé puis champ quitté : message d'indisponibilité, envoi bloqué ; même chose en anglais ;
  - valeur bloquée posée par le code : gardée, champ invalide ;
  - aujourd'hui bloqué (`page.clock` un dimanche) : le calendrier s'ouvre dessus ; mois entièrement bloqué : la navigation marche ;
  - `unavailable` changé, calendrier ouvert : affichage et validité à jour, focus et valeur gardés ;
  - plage : du jeudi au mardi acceptée, samedi refusé aux deux bouts, à la souris et au clavier ; raccourci bloqué `aria-disabled`.

  Le voir échouer.
- [X] T012 [US1] Ajouter un test à playground/next/tests/date-range.spec.ts, sans toucher aux autres : dans une plage obligatoire, passer de « du » à « au » avec Tab n'affiche aucun message ; quitter le champ affiche « Saisissez la date de fin. ». Le voir échouer (R10).

### Implementation for User Story 1

- [X] T013 [US1] packages/core/src/utils/date.ts : lecture de `unavailable` en un test de jour (R1), et `dateProblem` avec ce test facultatif (R3). Faire passer T009 pour les dates.
- [X] T014 [US1] packages/core/src/utils/calendar-view.tsx : test de jour facultatif ; un jour bloqué dans l'intervalle porte `aria-disabled="true"`, garde le focus et refuse le clic (R2). Dans cr-date-picker/date-picker-calendar.css, le barré de `.day:disabled` vaut aussi pour `.day[aria-disabled='true']`, y compris à l'intérieur d'une période et en contraste forcé.
- [X] T015 [US1] packages/core/src/components/cr-date-picker/cr-date-picker.tsx : propriété `unavailable`, lue une fois par rendu, observée pour la validité (FR-006).
- [X] T016 [US1] packages/core/src/components/cr-date-range/cr-date-range.tsx, utils/date-range.ts et utils/date-range-calendar.tsx : `unavailable`, refus dans Entrée et Espace, `rangeProblem`, raccourcis dont un bout est bloqué.
- [X] T017 [US1] packages/core/src/utils/date-range-typing.ts et cr-date-range.tsx : passer d'une saisie à l'autre remet au format sans marquer le champ « touché » ; le départ du champ entier, calendrier compris, le marque, avec `afterPress` (R10). Vérifier field-press.spec.ts.
- [X] T018 [US1] Contrôler : build, Vitest, date-unavailable.spec.ts et les quatre fichiers de T001 dans les trois moteurs, captures sans régénération, `pnpm check:lines`. Commit.

**Checkpoint** : US1 livrable seule.

---

## Phase 4: User Story 2 - Choisir une date et une heure ensemble (Priority: P2)

**Goal** : `cr-date-time`, un libellé, une valeur `AAAA-MM-JJTHH:MM`.

**Independent Test** : quickstart.md, partie 4, scénario « Rendez-vous ».

### Tests for User Story 2

- [X] T019 [P] [US2] Créer packages/core/test/date-time.test.ts : lecture et écriture de la valeur (vide tant qu'une moitié manque) ; `min` et `max` en moment ou en date seule (« une date seule vaut pour toute la journée ») ; horaires d'un jour selon R9 (ouverture 9 h, pas de 30, premier moment 14 h 10 : la liste commence à 14:30) ; liste entière sans date ; jour sans horaire indisponible ; les six problèmes de data-model.md, dans l'ordre, avec la saisie désignée. Le voir échouer.
- [X] T020 [US2] Ajouter à playground/next/app/temps/page.tsx (ou au fichier de la section) deux formulaires « Rendez-vous », en français et en anglais : `name="rdv"`, `min="2027-01-12T14:00"`, `min-time="09:00"`, `max-time="19:00"`, `unavailable="sunday"`, avec la valeur envoyée et les signaux affichés.
- [X] T021 [US2] Créer playground/next/tests/date-time.spec.ts :
  - « 12/1/2027 », Tab, « 14h30 » : « 12/01/2027 » et « 14:30 », envoi de la seule valeur `rdv=2027-01-12T14:30` ; « 1/12/2027 » et « 2:30 pm » en anglais, même valeur ; aucun panneau ouvert (SC-003) ;
  - jour au calendrier puis heure dans la liste, à la souris puis au clavier ; ouvrir un panneau ferme l'autre ;
  - date sans heure : aucun message en passant à l'heure, à un bouton ou à un panneau ; message en quittant le champ, sans déplacer le focus ; à l'envoi, focus sur l'heure. Même chose pour une heure sans date, champ facultatif compris ;
  - 12 janvier : rien avant 14:00 ; 13 janvier : dès 09:00 ;
  - 20:00, un dimanche, et une date changée après l'heure (13 à 10:00 puis 12) : message, envoi bloqué, heure gardée ; 14:10 accepté ;
  - noms « Rendez-vous, date » et « Rendez-vous, heure », format dans la description, `aria-invalid` sur la seule saisie fautive ;
  - `crInput` et `crChange` selon data-model.md (« Signaux »).

  Le voir échouer.

### Implementation for User Story 2

- [X] T022 [US2] Créer packages/core/src/utils/date-time.ts, sur date.ts et time.ts, et faire passer T019.
- [X] T023 [US2] Rendre réglables `DateBox` (packages/core/src/utils/date-field.tsx) et `TimeBox` (utils/time-view.tsx) : identifiant, `part` en plus de `control`, noms reliés, contenus `start` et `end`. Sans ces propriétés, HTML identique.
- [X] T024 [US2] Créer packages/core/src/components/cr-date-time/cr-date-time.tsx et cr-date-time.css :
  - propriétés du contrat (`value`, `min`, `max`, `min-time`, `max-time`, `step` 30, `unavailable`) et `fieldProps` ;
  - calendrier par `CalendarPanel` et calendar-state.ts, liste par la vue partagée ; un seul panneau ouvert ;
  - problème désigné par date-time.ts : message, `aria-invalid`, et ancre de validité sur la bonne saisie ;
  - « quitter » = sortir du composant entier, avec `afterPress` (R10) ;
  - signaux, `fieldStates` dont `open`, zones du contrat, réinitialisation et restauration (spec 002) ;
  - les deux boîtes côte à côte, l'une sous l'autre quand la place manque, sans défilement à 320 px.
- [X] T025 [US2] Contrôler : build de core et react (enveloppe `CrDateTime` générée), Vitest, date-time.spec.ts, time-picker.spec.ts et date-picker.spec.ts dans les trois moteurs, `pnpm check:lines`, `pnpm check:rtl`. Commit.

**Checkpoint** : US2 livrable.

---

## Phase 5: User Story 3 - Voir deux mois côte à côte (Priority: P3)

**Goal** : `months="2"` sur les trois champs, un seul mois quand l'écran est étroit.

**Independent Test** : quickstart.md, partie 4, scénario « Congés ».

### Tests for User Story 3

- [X] T026 [US3] Ajouter à la page `/temps` une plage « Congés » (`months="2"`, raccourcis), et un sélecteur et une date et heure avec `months="2"` ; puis créer playground/next/tests/date-months.spec.ts :
  - mars et avril côte à côte, chaque grille nommée par son mois, une seule paire de boutons, un seul `tabindex="0"` ;
  - 20 mars puis 10 avril en deux clics (SC-004), période marquée dans les deux mois, chaque jour présent une fois ;
  - 31 mars, flèche droite : 1er avril, mêmes mois affichés ; dernier jour du second mois, flèche droite : un mois de plus ;
  - `min` au milieu du premier mois et `max` au milieu du second : jours barrés, boutons arrêtés ;
  - 660 px et plus : deux mois ; en dessous : un seul ; largeur changée calendrier ouvert, dans les deux sens : il reste ouvert et le jour garde le focus ;
  - 320 px : aucun défilement horizontal, avec et sans raccourcis (SC-005) ;
  - droite à gauche : premier mois à droite, flèches dans le sens de lecture ; animations réduites : aucun glissement ;
  - les trois champs passent les mêmes contrôles d'ouverture et de clavier.

  Le voir échouer.

### Implementation for User Story 3

- [X] T027 [US3] packages/core/src/utils/calendar-view.tsx : un en-tête et une grille par mois (R6), « Mois précédent » dans le premier, « Mois suivant » dans le dernier, identifiants `month` et `month-2`, boutons bloqués selon le premier et le dernier mois affichés. Avec un mois, HTML identique. Si le fichier dépasse 200 lignes, sortir la grille d'un mois dans utils/calendar-month.tsx.
- [X] T028 [US3] packages/core/src/utils/date-field.tsx (`calendarPopup`) : suivre la largeur de l'écran par `matchMedia` tant que le calendrier est ouvert (seuil de 660 px, R5), et retirer l'écoute à la fermeture.
- [X] T029 [US3] Propriété `months` (1 par défaut, 2 accepté) dans cr-date-picker.tsx, cr-date-range.tsx et cr-date-time.tsx (packages/core/src/components/) ; styles des deux mois dans cr-date-picker/date-picker-calendar.css, raccourcis au-dessus sous 800 px dans cr-date-range/cr-date-range.css.
- [X] T030 [US3] Contrôler : build, Vitest, date-months.spec.ts et les quatre fichiers de T001 dans les trois moteurs, captures sans régénération, `pnpm check:lines`, `pnpm check:rtl`. Commit.

**Checkpoint** : US3 livrable.

---

## Phase 6: User Story 4 - Le même champ que les autres (Priority: P4)

**Goal** : `cr-date-time` suit toutes les règles des champs, avec sa page de doc.

**Independent Test** : les suites communes des champs passent à 19 champs sans changer leurs attentes.

- [X] T031 [US4] Ajouter `cr-date-time` aux suites communes : playground/next/app/fields-common-demo.tsx, fields-restore-demo.tsx et etats/fields.tsx ; tests/fields.ts (`fields` et saisie), les listes de fields-reset.spec.ts et fields-events.spec.ts (`string`), et field-press.spec.ts. Lancer `fields*.spec.ts`, `field-*.spec.ts` et `fieldset.spec.ts` ; corriger le composant, pas les attentes.
- [X] T032 [US4] Captures : `cr-date-time` en trois tailles (`FIELDS` de playground/next/tests/visual/capture.ts et app/captures/), plus trois vues ouvertes dans overlays.spec.ts : jours indisponibles, deux mois avec une période, liste d'horaires. Placer les cadres en fin de page. Produire ces seules images avec `-g`, dans le conteneur, et relire chacune dans les deux thèmes.
- [X] T033 [P] [US4] Doc : créer docs/content/docs/composants/date-et-heure.fr.mdx et .mdx, avec l'entrée de meta.fr.json et meta.json après « Sélecteur d'heure » ; démos date-time-basic.tsx et date-picker-unavailable.tsx dans docs/demos/ et docs/demos/en/ ; `cr-date-time` dans docs/components/api-states.ts.
- [X] T034 [P] [US4] Doc : compléter selecteur-de-date et plage-de-dates (.fr.mdx et .mdx) avec `unavailable` (un exemple pour les week-ends, un pour les jours fériés, prêts à copier) et `months` ; passer formulaires.fr.mdx et formulaires.mdx de 18 à 19 champs et de 13 à 14 champs restaurés, si la restauration du nouveau champ passe.

**Checkpoint** : toutes les stories livrées.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T035 [P] Compléter playground/next/tests/temporal-a11y.spec.ts : axe sans violation pour les six états de `cr-date-time`, calendrier avec jours indisponibles, deux mois et liste ouverts, dans les deux thèmes (FR-018) ; cibles d'au moins 24 × 24 px à 375 px de large.
- [X] T036 [P] Poids : mesurer avec `pnpm --filter @cristal-ui/core sizes`, puis ajouter ou relever à la main dans packages/core/size-limits.json les seuls seuils concernés, et noter les écarts dans ce fichier. Pas de `--update`.
- [X] T037 Relire le diff entier : `pnpm check:lines`, `check:rtl`, `check:changesets`, `test:scripts` ; aucun nom d'employeur ni mention d'outil ; aucun test existant modifié dans les trois fichiers de SC-007.
- [ ] T038 Dérouler quickstart.md, une suite lourde à la fois : Vitest, captures, puis toute la suite dans les trois moteurs ; build de la doc, pages lues en français et en anglais. Noter les écarts en fin de ce fichier. L'essai au lecteur d'écran reste à faire par une personne.
- [ ] T039 Quand la PR 74 est fusionnée : reprendre `main` dans la branche (fusion, sans réécrire l'historique), relancer les tests des champs temporels, puis ouvrir la PR à la demande de Lucas.
- [ ] T040 Passer la ligne 019 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **Calendrier et liste partagés** : au-delà des fonctions pures prévues, l'ouverture, le clavier et le focus sont dans deux compléments de classe, `utils/calendar-field.ts` et `utils/time-list-field.ts` (sur le modèle de `fieldProps`). Sans eux, `cr-date-time` faisait 222 lignes.
- **Commits** : les phases 1 à 6 partagent des fichiers (vue du calendrier, page `/temps`) et sont dans un même commit.
- **Entrée et Espace au calendrier** : le sélecteur de date choisit maintenant le jour focalisé de l'état, comme la plage. Une touche plus rapide que le rendu choisissait sinon le jour précédent.
- **Entrée juste après la frappe** : `cr-date-time` transmet sa valeur au formulaire avant l'envoi. Elle ne suivait sinon qu'au rendu, et le formulaire partait avec l'ancienne. Les autres champs qui envoient avec Entrée avaient le même défaut, corrigé à part (branche `entree-derniere-frappe`).
- **Noms des saisies** : « Rendez-vous date », sans virgule, comme « Période de commande du » dans la plage.
- **Format rappelé** : une seule phrase, « Format : JJ/MM/AAAA HH:MM ».
- **Plage, premier jour choisi au calendrier** : il n'affiche plus « Saisissez la date de fin. » ; seul le départ du champ, ou une période complète, montre un message.
- **Raccourcis et week-ends** : « Aujourd'hui » et « 7 derniers jours » sont désactivés un samedi quand les week-ends sont bloqués, puisqu'ils finissent ce jour-là (FR-005).
- **Restauration** : la doc comptait 13 champs restaurés, sans la plage ni l'heure ; elle en compte 16, comme les tests.
- **États stylables** : la référence d'API oubliait la plage et l'heure ; elles y sont, avec la date et heure.
- **Captures existantes** : quatre références régénérées, `cr-color-picker` et `cr-context-menu` ouverts, dans les deux thèmes. La page des captures est plus longue, donc ces deux cadres défilent autrement ; le rendu des composants est le même.
- **Poids** : seuil de `cr-date-picker` 30,2 → 31,5 ko, `cr-date-time` 37,0 ko (mesuré 36,2), `cr-menu` 18,6 → 18,7 ko (dépassé de 7 octets par les textes communs).

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 d'abord ; T002 et T003 indépendants.
- **Foundational (Phase 2)** : T004, T005, T006 à la suite ; T007 en parallèle ; T008 ferme la phase. Bloque toutes les stories.
- **US1 (P1)** dépend de la phase 2 et de T003.
- **US2 (P2)** dépend de l'US1 : un jour sans horaire est un jour indisponible.
- **US3 (P3)** dépend de la phase 2 pour le sélecteur et la plage ; de l'US2 pour `cr-date-time` (T026, T029).
- **US4 (P4)** dépend de l'US2 ; ses captures et sa doc dépendent aussi des US1 et US3.
- **Polish (Phase 7)** : après toutes les stories. T039 attend la fusion de la PR 74.

### Within Each User Story

- Écrire le test d'abord et le voir échouer.
- Logique pure, puis vue partagée, puis composants.
- Construire core et react, puis le playground, avant les e2e et les captures.
- Un commit par phase, poussé aussitôt.

### Requirements Coverage

| Exigences | Tâches |
|---|---|
| FR-001 à FR-006, SC-001, SC-002 | T009 à T018 ; T021 et T024 pour `cr-date-time` |
| FR-007 à FR-012, SC-003 | T019 à T025 |
| FR-013 | T024, T031 |
| FR-014 à FR-016, SC-004, SC-005 | T004, T005, T026 à T030 |
| FR-017 | T003, T033, T034 |
| FR-018, SC-006 | T035 |
| SC-007 | T001, T008, T018, T030, T037 |

### Parallel Opportunities

- Phase 1 : T002 et T003.
- Phase 2 : T004 à T006 d'un côté, T007 de l'autre.
- US1 : T009 pendant T010. US2 : T019 pendant T020.
- US4 : T033 et T034 pendant T032. Phase 7 : T035 et T036.

---

## Parallel Example: Phase 2

```bash
Task: "T004 packages/core/test/calendar-state.test.ts"
Task: "T007 packages/core/src/utils/time-view.tsx, liste d'horaires partagée"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : état de départ vert, découpage sans changement visible.
2. Phase 3 : US1. Arrêt pour valider : les week-ends bloqués dans le sélecteur et la plage.

### Incremental Delivery

Une seule branche, un commit par phase, une PR à la fin.

### Notes

- Machine : une seule suite lourde à la fois, conteneur compris, après vérification de `pgrep` ; Vitest `--maxWorkers=2`, Playwright `--workers=2` ; serveurs Next avec `NODE_OPTIONS=--max-old-space-size=2048`, arrêtés ensuite.
- Pendant une story, lancer les seuls fichiers concernés ; la suite entière dans les trois moteurs passe en T038.
- Firefox et le moteur de Safari tournent dans le conteneur Playwright.
