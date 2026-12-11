# Tasks: Lecture de droite à gauche

**Input**: Design documents from `/specs/010-lecture-droite-gauche/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/lecture-droite-gauche.md, quickstart.md

**Tests**: inclus.
- La spec les exige : un test de disposition et de clavier par composant (FR-018), le miroir (SC-001), les flèches (SC-003), axe (SC-004) et le rendu de gauche à droite inchangé (SC-005).
- Le principe V impose un test unitaire pour la logique pure (`utils/dir.ts`).

**Organization** :
- une phase par user story, dans l'ordre de priorité de la spec ;
- la mise en page (US1) d'abord : les autres histoires se vérifient sur des composants déjà en miroir.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US5).

## Path Conventions

- **Styles** : `packages/core/src/components/*/*.css` et `packages/core/src/global/*.css`.
- **Utilitaires** : `packages/core/src/utils/`, dont le nouveau `dir.ts`.
- **Tests** :
  - unitaires dans `packages/core/test/` (Vitest, sans DOM, `--maxWorkers=2`) ;
  - e2e dans `playground/next/tests/` (`-c pw-3170.config.ts --project=e2e --workers=2`) ;
  - captures : `sh scripts/visual.sh` depuis `playground/next`, avec `--update-snapshots=missing` pour les seules nouvelles images.
- **Playground** : `/captures?dir=rtl` ; ailleurs, les tests posent `document.documentElement.dir = 'rtl'` après le chargement.
- **Doc** : `docs/content/docs/`, démos dans `docs/demos/` et `docs/demos/en/`.

Règles pour toutes les tâches :
- **Gauche à droite intouchable** :
  - après chaque lot de fichiers de style, la suite de captures existante passe **sans** mise à jour ;
  - aucun test existant n'est modifié, seul `tests/visual/capture.ts` gagne un paramètre facultatif.
- **Propriétés logiques** : `inline-start` / `inline-end` à la place de `left` / `right`. Un élément centré par `left: 50%` et `translate: -50%` passe à `inset-inline-start: 50%` avec un `translate` multiplié par `var(--_dir)`.
- **Mouvement horizontal** : `--_dir: 1` sur l'hôte, `-1` sous `:host(:dir(rtl))`, multiplié dans `translate` et les `@keyframes` (R3).
- **Clavier** : la logique pure reste en gauche à droite ; seul l'appelant passe la touche par `logicalKey` (R4).
- Aucun sélecteur `:scope` dans le code lu au rendu serveur.
- Chaque fichier sous 200 lignes.
- Avant chaque push : `npx tsc --noEmit -p playground/next`.

---

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 [P] Créer le changeset `minor` de `@cristal-ui/core` au format bilingue : .changeset/lecture-droite-gauche.md.
- [x] T002 [P] Créer scripts/check-rtl.mjs et le script `check:rtl` du package.json racine, sur le modèle de check-lines.mjs (R11) :
  - il liste toute propriété physique gauche ou droite (`left`, `right`, `margin-left`…, `text-align: left|right`, coins physiques) dans `packages/core/src/**/*.css` ;
  - il compte aussi les raccourcis `margin`, `padding`, `inset` et `border-width` à quatre valeurs dont la gauche et la droite diffèrent (retrait de cr-tree, champ de cr-search) ;
  - il passe les exceptions de data-model.md, chacune avec sa raison affichée ;
  - attendu au départ : au moins 104 déclarations dans 41 fichiers, plus les raccourcis.
- [x] T003 [P] `/captures?dir=rtl` : playground/next/app/captures/page.tsx lit `searchParams` côté serveur et pose `dir` sur `<main>`. Ajouter à `open(page, theme, dir = 'ltr')` de tests/visual/capture.ts le paramètre facultatif, qui ouvre l'URL avec `?dir=rtl`.

---

## Phase 2: Foundational (Blocking Prerequisites)

- [x] T004 [P] Créer packages/core/test/dir.test.ts avec un `getComputedStyle` simulé :
  - `isRtl` vrai pour `direction: rtl`, faux sinon ;
  - `logicalKey` échange `ArrowLeft` et `ArrowRight` en droite à gauche, et laisse toute autre touche, y compris haut, bas, Début, Fin et les pages (FR-008) ;
  - en gauche à droite, toute touche inchangée.
- [x] T005 Créer packages/core/src/utils/dir.ts (`isRtl`, `logicalKey`, data-model.md) ; faire passer T004.
- [x] T006 Créer playground/next/tests/rtl-mirror.spec.ts (R10, data-model.md « Vérification géométrique ») :
  - pour chaque cadre, les boîtes des éléments de ses shadow DOM en gauche à droite puis avec `?dir=rtl`, comparées au miroir à 1 px près ;
  - les exceptions nommées de data-model.md ;
  - un écart rapporte le cadre, l'élément et son chemin ;
  - attendu au départ : la plupart des cadres en échec.

**Checkpoint** : le contrôle des styles et le test du miroir listent ce qu'il reste à faire.

---

## Phase 3: User Story 1 - Une mise en page miroir (Priority: P1) 🎯 MVP

**Goal** : chaque composant se met en miroir en droite à gauche, et rien ne bouge de gauche à droite.

**Independent Test** : `pnpm check:rtl` à zéro hors exceptions ; `rtl-mirror.spec.ts` vert ; captures existantes inchangées.

### Tests for User Story 1

- [x] T007 [US1] Créer playground/next/tests/rtl-layout.spec.ts, en droite à gauche (scénarios US1) :
  - **champ avec icône avant** : l'icône à droite, la valeur alignée à droite, le message d'erreur commence à droite ;
  - **interrupteur** : la pastille part de la droite et va vers la gauche ;
  - **tableau** : la première colonne et les colonnes épinglées au début à droite ; le défilement horizontal part de la droite, et l'ombre de défilement apparaît quand on défile ;
  - **rendu serveur** : `/captures?dir=rtl` sans JavaScript, l'icône du champ déjà à droite.
- [x] T008 [US1] Créer playground/next/tests/rtl-motion.spec.ts : en droite à gauche, l'onglet suivant, le mois suivant, une notification et le tiroir entrent par la droite, lus par la position de l'élément au début de l'animation.

### Implementation for User Story 1

- [x] T009 [P] [US1] Styles partagés en propriétés logiques : global/field.css, field-error.css, field-error-motion.css (signe `--_dir`), popup.css, overlay.css. Les fichiers de l'infobulle viennent en US4.
- [x] T010 [P] [US1] Champs : cr-textarea, cr-select, cr-date-range, cr-tag-input, cr-search (hors flèche, US3), cr-checkbox, cr-switch, cr-slider, cr-quantity (et ses keyframes), cr-card-input (card-editor.css compris ; la face dessinée de la carte, card-digits.css, reste de gauche à droite), date-picker-calendar.css, cr-segmented (segmented-clip.css), theme-toggle-switch.css.
- [x] T011 [P] [US1] Affichage : cr-alert, cr-avatar, cr-avatar-group, cr-background, cr-button, cr-icon-button, cr-divider, cr-loader, cr-progress, cr-progress-steps, cr-step, cr-stepper (stepper-line.css), cr-number (flap.css), cr-timeline, cr-tree (retrait par niveau), cr-error-summary, cr-command-palette, cr-pagination.
- [x] T012 [P] [US1] Tableau : table-resize.css, table-sort.css, table-tools.css. Dans cr-table.tsx, l'ombre de défilement lit `Math.abs(scrollLeft)`, car `scrollLeft` est négatif en droite à gauche. Les colonnes épinglées passent en `inset-inline-start`.
- [x] T013 [P] [US1] Fenêtres et dispositions :
  - cr-drawer : ses règles `:dir(rtl)` remplacées par des propriétés logiques ;
  - cr-menu, cr-toaster, popup-keyframes.css, cr-confirm, cr-sidebar ;
  - cr-grid-item (resize et variants).
- [x] T014 [US1] Signe `--_dir` dans les mouvements restants : cr-breadcrumb, cr-file-upload, cr-otp (motion), search-arrow.css (hors flèche, US3), les icônes du bouton de thème. cr-chart est une exception.
- [x] T015 [US1] Passer en revue les scripts qui lisent des positions, et corriger ceux qui supposent la gauche :
  - cr-background, cr-card-input, cr-pagination, cr-radio-group, cr-sidebar-group, cr-stepper, cr-theme-toggle, cr-weather ;
  - utils/segmented-segments.ts, sidebar-tooltip.ts, alert.tsx, overlay.tsx, search-views.tsx, popup.ts.
  - Les placements de panneaux viennent en US4, les pointeurs en US2.
- [x] T016 [US1] Faire passer T006, T007 et T008. Après chaque tâche T009 à T015, captures existantes sans mise à jour.

**Checkpoint** : la mise en page est en miroir et livrable seule.

---

## Phase 4: User Story 2 - Un clavier qui suit le sens de lecture (Priority: P2)

**Goal** : les flèches logiques s'échangent, les flèches physiques gardent leur sens (data-model.md, tableau des touches).

**Independent Test** : `rtl-keys*.spec.ts` et `rtl-pointer.spec.ts` verts ; les tests de clavier existants inchangés.

- [x] T017 [US2] Créer playground/next/tests/rtl-keys.spec.ts, en deux fichiers si besoin (200 lignes). Un test par ligne du tableau des touches (SC-003), en droite à gauche :
  - onglets et contrôle segmenté, boutons radio, notation (la flèche gauche augmente), calendrier (la flèche gauche va au jour suivant, haut et bas inchangés), accordéon ;
  - en-têtes du tableau (déplacer, élargir), barre d'outils, arborescence (la flèche gauche ouvre une branche) ;
  - suggestion du champ texte (la flèche gauche accepte) ;
  - graphique (la flèche droite avance dans le temps), tiroir déplaçable et grille déplaçable (la flèche gauche déplace vers la gauche de l'écran) ;
  - curseur natif vérifié ;
  - le sens changé page ouverte est pris à la touche suivante.
- [x] T018 [US2] Créer playground/next/tests/rtl-pointer.spec.ts, en droite à gauche :
  - glisser le bord d'une colonne vers la gauche l'élargit ;
  - un élément de la grille suit le pointeur ;
  - le coin du tiroir redimensionne du côté intérieur.
- [x] T019 [US2] `logicalKey` à l'entrée des gestionnaires : cr-segmented, cr-radio-group, cr-rating, cr-accordion, cr-input (suggestion).
- [x] T020 [US2] `logicalKey` chez les appelants de la logique pure :
  - calendrier (utils/date.ts), dans le sélecteur de date et la plage ;
  - en-têtes du tableau (utils/table-keys.ts) ;
  - barre d'outils (utils/toolbar.ts) ;
  - arborescence (cr-tree).
- [x] T021 [US2] Physique en droite à gauche :
  - grille : colonne de signe inversé, au clavier (appelant de utils/grid-keys.ts) et au pointeur (utils/grid-drag.ts, grid-layout.ts) ;
  - colonne : le décalage de utils/table-pointer.ts change de signe ;
  - tiroir : le coin de redimensionnement suit le bord intérieur réel, et le `shortcut:` de cr-drawer.tsx est retiré.
- [x] T022 [US2] Faire passer T017 et T018.

**Checkpoint** : le clavier et le pointeur suivent le sens de lecture.

---

## Phase 5: User Story 3 - Des icônes qui pointent dans le bon sens (Priority: P3)

- [x] T023 [US3] Créer playground/next/tests/rtl-icons.spec.ts, en droite à gauche :
  - les chevrons de la pagination, du calendrier, du fil d'Ariane, de la barre latérale et d'une branche fermée de l'arbre sont retournés ;
  - la flèche de la recherche ouverte pointe vers la droite, la loupe fermée n'est pas retournée ;
  - chevrons vers le bas, tri, tendance et flèches du chiffre clé inchangés.
- [x] T024 [US3] Créer packages/core/src/global/dir-icon.css (`:dir(rtl) [data-dir-icon] { scale: -1 1 }`). Poser `data-dir-icon` et ajouter le fichier aux `styleUrls` de cr-pagination (utils/pagination.tsx), du calendrier (utils/calendar-view.tsx), de cr-breadcrumb, cr-sidebar et cr-tree (utils/tree-view.tsx).
- [x] T025 [US3] Recherche : retourner l'icône dans son état ouvert seulement (search-arrow.css), la loupe jamais. Faire passer T023.

---

## Phase 6: User Story 4 - Menus et infobulles du bon côté (Priority: P4)

- [x] T026 [US4] Créer playground/next/tests/rtl-panels.spec.ts, en droite à gauche :
  - liste déroulante, menu, fenêtre contextuelle, carte au survol et calendrier alignés sur le bord droit du déclencheur ;
  - près du bord gauche de l'écran, décalés pour rester visibles ;
  - menu contextuel ouvert au pointeur : il s'étend à gauche du point ;
  - infobulle `start` à droite du déclencheur, `end` à gauche.
- [x] T027 [US4] `placeBelowOrAbove` (utils/listbox.ts) : aligner sur `rect.right` quand le panneau est de droite à gauche, avec le même rappel dans l'écran. Le menu contextuel en profite, son ancre étant un point.
- [x] T028 [US4] global/tooltip.css : `start` et `end` en `inset-inline-*`, `top` et `bottom` centrés avec le signe `--_dir`. Faire passer T026.

---

## Phase 7: User Story 5 - Nombres, dates et codes lisibles (Priority: P5)

- [x] T029 [US5] Créer playground/next/tests/rtl-numbers.spec.ts, en droite à gauche :
  - **affichage** : les chiffres du nombre animé de gauche à droite, un pourcentage négatif du chiffre clé, un montant avec unité, la quantité, les nombres de la pagination et les étiquettes du graphique, chacun dans l'ordre ;
  - **saisie** : la date, la carte et la quantité se saisissent de gauche à droite, et le code se remplit de gauche à droite ;
  - **calendrier** : le premier jour de la semaine est à droite.
- [x] T030 [US5] Isolation (R8) :
  - `direction: ltr` sur les chiffres de cr-number et sur le bloc de code (cr-code-block), le code se lisant toujours de gauche à droite ;
  - `unicode-bidi: isolate` sur l'évolution du chiffre clé, la date de la frise, la valeur de la progression, les numéros de la pagination, la quantité et les étiquettes du graphique.
- [x] T031 [US5] Saisies (R9) : `direction: ltr` et `text-align: end` en droite à gauche pour le sélecteur de date, la plage, le sélecteur d'heure, la carte bancaire, la quantité. Cases du code de gauche à droite. Faire passer T029.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [x] T032 Créer playground/next/tests/rtl-a11y.spec.ts : axe sans violation sur `/captures?dir=rtl` dans les deux thèmes, et sur un menu, une liste et un calendrier ouverts (SC-004).
- [x] T033 Créer playground/next/tests/visual/rtl.spec.ts : une référence `<cadre>--rtl.png` par cadre, thème clair. Générer avec `--update-snapshots=missing`, puis relire chaque image à l'œil.
- [x] T034 [P] Doc : page « Lecture de droite à gauche » (docs/content/docs/lecture-droite-gauche.mdx et .fr.mdx), dans meta.json et meta.fr.json après `densite` (FR-017) :
  - une démo en droite à gauche (formulaire, onglets, pagination, menu), en français et en anglais ;
  - le tableau des touches, celui des icônes, la liste des exceptions ;
  - la règle pour `iconArrowLeft` et `iconArrowRight` dans une application ;
  - les navigateurs (`:dir()`), et ce qui ne change pas (textes, chiffres, calendrier).
- [x] T035 [P] Constitution : la règle de droite à gauche dans les contraintes techniques, version 1.1.0 (FR-019). `pnpm check:rtl` ajouté à .github/workflows/ci.yml après `check:lines`.
- [x] T036 Vérifier :
  - `pnpm check:lines`, `pnpm check:rtl`, `pnpm check:changesets` ;
  - `node packages/core/scripts/sizes.mjs`, **sans** `--update`. Pour `cr-date-picker`, seuil relevé seulement s'il est dépassé, avec la mesure dans la PR (R13) ;
  - `npx tsc --noEmit -p playground/next` ;
  - le diff : aucun nom d'employeur, aucune mention d'outil ; aucun test existant modifié hors `capture.ts`.
- [x] T037 Dérouler quickstart.md de bout en bout, une suite lourde à la fois :
  - Vitest ;
  - captures existantes sans mise à jour, puis les références `--rtl` ;
  - toute la suite e2e ;
  - build de la doc.
- [ ] T038 [P] Passer la ligne 010 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **Taille du chantier.** `check:rtl` a trouvé 126 déclarations dans 55 fichiers de style, et non 104 dans 41 : il compte aussi les transitions et `will-change` qui nomment `left` ou `right`. En droite à gauche, une transition nommée `left` ne joue pas quand `inset-inline-start` devient `right` : les transitions portent les noms logiques (`inset-inline-start`, `margin-inline-start`).
- **Éléments en ligne.** `rtl-mirror.spec.ts` ne mesure pas les éléments `display: inline` : leur boîte suit le texte, pas le miroir.
- **Nombres.** `unicode-bidi: isolate` seul ne garde pas l'ordre d'un nombre dans une page de droite à gauche. Les nombres prennent `unicode-bidi: plaintext` (montants du tableau, évolution du chiffre clé, dates de la frise) ou `direction: ltr` (tout `cr-number`, montant du chiffre clé, pourcentage de la progression, combinaison de `cr-kbd`, intérieur de `cr-chart`). Les chiffres de la pagination, seuls, n'en ont pas besoin.
- **Relecture des références `--rtl` (T033).** Elle a corrigé : la quantité, centrée comme en gauche à droite ; la place de l'icône dans le numéro de carte ; le remplissage du curseur, du côté du début ; la date de la frise, calée au début de la ligne ; « Ctrl + K » et « 48 230 € » dans leur ordre. Les montants écrits par l'application (liste de description, grille) restent à isoler par elle : la doc donne `<bdi>`.
- **Tableau.** La case masquée du choix de densité prend `margin: 0` ; l'indicateur de dépôt d'une colonne se décale par `translate` au lieu d'une marge.
- **Tiroir.** Le bord de la poignée suit des classes `at-start` et `at-end` ; ses styles de redimensionnement passent dans `drawer-resize.css`, pour tenir sous 200 lignes.
- **Infobulle de la barre latérale.** Les fenêtres posées à côté d'un élément (infobulle, groupe replié) se placent par `afterEnd()` en `inset-inline-start`.
- **Animations.** Les images clés `cr-wipe-in` et `cr-wipe-out` se mettent en miroir avec `--_dir`.
- **Calendrier et grille.** `dateForKey()` reçoit l'élément pour échanger les flèches ; `columnStep()` donne un pas de colonne signé, négatif en droite à gauche.
- **Taille.** `cr-date-picker` passe à 29 700 octets (mesure : environ 29 576, +280 octets pour le sens de lecture) (R13).
- **Accessibilité.** L'audit des panneaux ouverts sur `/` se limite au panneau : la page porte une violation `target-size` déjà présente en gauche à droite, sur son bouton d'envoi.
- **Test instable.** `sidebar-mobile.spec.ts:51` échoue une fois sur trois, sur `main` comme sur la branche : la vérification de `:modal` n'attend pas. Laissé tel quel.
- **Icônes.** `global/dir-icon.css` reste un fichier à part, comme prévu, ajouté aux seuls composants qui retournent une icône.

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1** : aucune dépendance.
- **Phase 2** : T005 après T004 ; T006 après T003.
- **US1** : après la phase 2. Les autres histoires se vérifient sur des composants déjà en miroir, donc après US1.
- **US2 à US5** : indépendantes entre elles, après US1.
- **Phase 8** : après les histoires livrées.

### Within Each User Story

- Écrire le test d'abord et le voir échouer.
- Construire core, react, puis le playground (mode compile en local, et `tsc --noEmit`), avant les e2e et les captures.
- Captures existantes sans régénération après chaque lot de fichiers ; les références `--rtl` à la fin seulement (T033), une fois le miroir stable.

### Parallel Opportunities

- Phase 1 : T001, T002 et T003.
- US1 : T009 à T013, sur des fichiers de style distincts.
- US2 à US5 : fichiers différents, sauf utils/listbox.ts (US4) et cr-tree (US2, US3), à finir l'un après l'autre.
- Phase 8 : T034 et T035.

---

## Parallel Example: les styles de l'US1

```bash
Task: "T009 [US1] global/field*.css, popup.css"
Task: "T010 [US1] champs"
Task: "T011 [US1] affichage"
Task: "T012 [US1] tableau"
Task: "T013 [US1] fenêtres et dispositions"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : changeset, contrôle des styles, `/captures?dir=rtl`, `dir.ts`, test du miroir.
2. Phase 3 : US1. Arrêt pour valider : `check:rtl` à zéro, miroir vert, captures existantes inchangées.

### Incremental Delivery

- Une seule branche, une PR, un changeset (R13).
- Un commit par histoire, et un pour les outils. Les fichiers partagés (size-limits.json, capture.ts) prennent dans chaque commit la part de son histoire.
