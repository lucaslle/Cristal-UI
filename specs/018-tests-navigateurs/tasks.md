# Tasks: Tests sur Firefox et Safari

**Input**: Design documents from `/specs/018-tests-navigateurs/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/tests-navigateurs.md, quickstart.md

**Tests**: les tests existent déjà : ce sont les 41 tests en échec de la sonde (research R5). Un test neuf n'est écrit que si une correction touche un comportement qu'aucun test ne vérifie.

**Organization** : une phase par user story. L'US1 et l'US2 sont toutes deux P1 ; l'US1 vient d'abord, parce qu'elle rend les écarts visibles. Le script local (US3) est posé dès la phase 2, car toutes les corrections s'en servent.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US4).

## Path Conventions

- **Tests e2e** : `playground/next/tests/`. **Composants** : `packages/core/src/`. **Doc** : `docs/content/docs/`.
- **Lancer un test**, depuis la racine, après T004 :

  ```bash
  pnpm --filter playground-next browser --project=firefox --workers=2 tests/tooltip.spec.ts
  ```

  `--project=webkit` pour le moteur de Safari, `--project=e2e` pour Chromium.

Règles pour toutes les tâches :
- **La cause d'abord.** R5 donne des symptômes et des causes probables. Chaque correction commence par le test seul, dans son moteur, et la valeur reçue. Si le composant est juste, on corrige le test ; sinon, le composant.
- **Un test corrigé vérifie toujours la même chose** : pas d'assertion retirée, pas de délai allongé, pas de relance.
- **`skipOn` en dernier recours**, pour une raison qui relève du navigateur ou de l'outil. Au plus 19 tests écartés par moteur (SC-001).
- **Chromium ne régresse pas** : après une correction, le fichier de test passe dans les trois moteurs.
- Construire core, react, puis le playground (mode compile en local, et `npx tsc --noEmit -p playground/next`) avant les e2e.
- Une seule suite lourde à la fois, deux processus au plus.
- Captures existantes sans régénération. Fichiers sous 200 lignes. `sizes.mjs` sans `--update`.

---

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 Installer (`pnpm install --frozen-lockfile`) et construire les paquets et le playground (packages/tokens, packages/core, packages/react, playground/next). `git status` reste propre.

---

## Phase 2: Foundational (Blocking Prerequisites)

**⚠️ CRITICAL** : aucune correction ne peut être vérifiée avant T005.

- [ ] T002 Ajouter à playground/next/playwright.config.ts les projets `firefox` et `webkit` (`testIgnore: 'visual/**'`, `use: { browserName }`), et `trace: 'retain-on-failure'` aux trois projets e2e. `visual` ne change pas, `retries` n'est pas posé (FR-004, FR-006).
- [ ] T003 [P] Ajouter `skipOn(browsers: ('firefox' | 'webkit')[], reason: string)` à playground/next/tests/fixtures.ts : `test.skip` avec une condition sur `browserName` (research R3). `tsc` refuse un appel sans raison et un appel avec `chromium`.
- [ ] T004 [P] Créer playground/next/scripts/container.sh à partir de visual.sh (research R6) :
  - tous les arguments vont à `playwright test` ;
  - `--ulimit core=0`, et `NODE_OPTIONS=--max-old-space-size=2048` ;
  - playground/next/scripts/visual.sh se réduit à un appel avec `--project=visual` ;
  - script `browser` dans playground/next/package.json.

  `pnpm --filter playground-next visual` passe comme avant.
- [ ] T005 Relancer toute la suite dans Firefox puis WebKit avec ce script. Comparer aux 29 et 24 échecs de research R5, et noter pour chacun la valeur reçue complète, que la sonde n'avait pas gardée. Les rapports restent hors du dépôt.

**Checkpoint** : les trois moteurs tournent en local ; la liste des échecs est à jour.

---

## Phase 3: User Story 1 - La CI teste les trois moteurs (Priority: P1) 🎯 MVP

**Goal**: la CI fait tourner toute la suite dans Firefox et WebKit, et nomme le moteur et le test en échec.

**Independent Test**: sur une PR, un test qui n'échoue que dans un moteur fait échouer la tâche de ce moteur, le nomme et dépose sa trace.

### Tests qui dépendent de Chromium

- [ ] T006 [P] [US1] playground/next/tests/context-menu-touch.spec.ts : `skipOn(['firefox', 'webkit'], …)` en tête de fichier ; l'appui long au doigt passe par CDP, propre à Chromium (4 tests).
- [ ] T007 [P] [US1] playground/next/tests/content.spec.ts:58 : remplacer les permissions du presse-papiers par un espion sur `navigator.clipboard.writeText` posé par `addInitScript`. Le test vérifie toujours le texte copié et l'annonce.
- [ ] T008 [P] [US1] playground/next/tests/heading-text.spec.ts:21 : comparer les polices sans leurs guillemets.
- [ ] T009 [P] [US1] playground/next/tests/cr-button.spec.ts:17 : comparer les hauteurs avec `toBeCloseTo` (29,99998 px dans Firefox).
- [ ] T010 [P] [US1] playground/next/tests/density-a11y.spec.ts:74 : passer en navigation au clavier par Tab au lieu de Maj. Si le contour manque encore, le défaut est dans le composant du statut et passe en US2.

### CI

- [ ] T011 [US1] Ajouter la tâche `e2e-navigateurs` à .github/workflows/ci.yml (research R2) :
  - matrice `browser: [firefox, webkit]` × `shard: [1/2, 2/2]`, `fail-fast: false` ;
  - conteneur `mcr.microsoft.com/playwright:v1.65.0-noble`, `--ipc=host`, `HOME: /root` (sans quoi Firefox ne démarre pas en root) ;
  - mêmes étapes d'installation et de construction que `visual` ;
  - `playwright test --project=… --shard=…` ;
  - en cas d'échec, artefact `traces-<moteur>-<moitié>` (une barre oblique est interdite dans son nom) ; `traces-chromium` dans la tâche `build`.
- [ ] T012 [US1] Commit de la phase 2 et de l'US1, puis push. La CI ne tourne que sur une PR : **ouvrir la PR en brouillon demande l'accord de Lucas**. Sans lui, T013 attend la PR finale.
- [ ] T013 [US1] Sur la PR, vérifier .github/workflows/ci.yml en vrai : les quatre tâches démarrent, celles qui échouent nomment le moteur et le test, les traces se téléchargent et s'ouvrent, « N skipped » s'affiche (FR-002, FR-003, SC-005). Relever la durée de chaque tâche.

**Checkpoint** : les écarts sont visibles en CI. Elle reste rouge jusqu'à la fin de l'US2.

---

## Phase 4: User Story 2 - Chaque composant marche dans les trois moteurs (Priority: P1)

**Goal**: zéro échec dans les trois moteurs, hors exceptions justifiées.

**Independent Test**: toute la suite passe dans Chromium, Firefox et WebKit ; chaque `skipOn` porte une raison qui ne relève pas de Cristal.

### Arrêt de Firefox (le plus grave : l'onglet de l'utilisateur tombe)

- [ ] T014 [US2] Isoler l'arrêt de Firefox : a11y.spec.ts:54, advanced-a11y.spec.ts:20 (deux thèmes), rtl-a11y.spec.ts:21 dans playground/next/tests/.
  - Refaire les mêmes gestes **sans axe**. Si Firefox s'arrête encore, un utilisateur peut le subir : trouver le composant et la règle CSS ou l'appel en cause dans packages/core/src/, et le corriger ou le contourner.
  - S'il ne s'arrête qu'avec axe, trouver la règle axe : désactiver cette seule règle dans Firefox pour ces audits, sinon `skipOn`, avec le lien du défaut s'il est signalé.

### Éditeur de texte riche (research R8)

- [ ] T015 [US2] Lire et reposer la sélection dans packages/core/src/utils/rich-text-edit.ts :
  - `rangeIn` : `shadowRoot.getSelection` s'il existe ; sinon `getComposedRanges`, sous ses deux formes (`{ shadowRoots: [root] }` et `(root)`), dont le `StaticRange` devient un `Range` ; sinon `document.getSelection` ;
  - `resume` : `setBaseAndExtent` au lieu de `addRange`.

  rich-text.spec.ts:27 et :65 passent dans WebKit : « Gras » et « Lien » suivent la sélection.
- [ ] T016 [US2] Même HTML dans les trois moteurs, dans packages/core/src/utils/rich-text-clean.ts :
  - le texte nu de premier niveau va dans un `<p>` (Firefox) ;
  - le `<br>` final d'un `<p>` ou d'un `<li>` qui a un autre contenu est retiré (WebKit) ; une ligne vide voulue garde le sien.

  Ajouter les deux cas à playground/next/tests/rich-text-clean.spec.ts. rich-text.spec.ts:45 passe partout, et le curseur ne saute pas pendant la frappe.
- [ ] T017 [US2] rich-text.spec.ts:107 dans Firefox : vérifier si le `ClipboardEvent` construit par le test porte bien ses données. Si non, les poser autrement dans le test ; si oui, corriger `onTransfer` dans packages/core/src/utils/rich-text-edit.ts.
- [ ] T018 [US2] **Décision** : si T015 ne suffit pas dans WebKit, appliquer le repli de la spec 017 (FR-008) dans packages/core/src/components/cr-rich-text/ : zone `contenteditable` dans le DOM léger, rangée dans un slot. Valeur, événements et `part` inchangés ; rendu serveur et captures revérifiés. Sinon, cocher en notant que le repli est inutile.

### Tiroir et infobulle

- [ ] T019 [US2] overlays.spec.ts:100 (Firefox, WebKit) : établir si le tiroir glisse, avec la trace, avant de toucher à packages/core/src/components/cr-drawer/cr-drawer.css. S'il glisse, mesurer dans le test depuis l'ouverture réelle, pas depuis avant le clic.
- [ ] T020 [US2] overlays.spec.ts:121 et :159 (Firefox) : tiroir flottant qui n'arrive pas à sa place, et taille de 1 264 px au lieu de 280. Corriger dans packages/core/src/components/cr-drawer/ ou packages/core/src/utils/drawer-move.ts.
- [ ] T021 [P] [US2] tooltip.spec.ts:31 (Firefox) : trouver laquelle des trois attentes échoue. L'ouverture au survol est en CSS seul (`:host(:hover)`, `@media (hover: hover)`) dans packages/core/src/components/cr-tooltip/cr-tooltip.css.

### Pointeur

- [ ] T022 [US2] color-picker.spec.ts:46 (WebKit) : dans packages/core/src/utils/drawer-move.ts, donner à `followPointer` un `onEnd` facultatif, appelé sur `pointerup` et `pointercancel`. L'utiliser à la place de `lostpointercapture` dans packages/core/src/utils/color-view.tsx et, pour garder un seul chemin, packages/core/src/components/cr-panel-group/cr-panel-group.tsx. panels.spec.ts passe toujours.
- [ ] T023 [P] [US2] grid-layout.spec.ts:145 (WebKit) : poignée qui s'arrête une colonne et une ligne trop tôt. Comparer la position de la poignée et les mouvements reçus dans les trois moteurs, puis corriger packages/core/src/utils/grid-drag.ts ou le test.

### Animations

- [ ] T024 [P] [US2] number.spec.ts:60, :69, :102 (WebKit) : trouver l'étape qui attend 30 s (le clic, la lecture des chiffres ou axe). Si une animation bloque la page dans WebKit, corriger packages/core/src/components/cr-number/ ; un utilisateur d'iPhone le sentirait aussi.
- [ ] T025 [P] [US2] stepper.spec.ts:86 (WebKit) : attendre l'animation de la bille par `expect.poll`. Si elle n'arrive jamais, corriger packages/core/src/components/cr-stepper/cr-stepper.tsx.
- [ ] T026 [P] [US2] field-error.spec.ts:45 et :99 (Firefox) : les cinq règles en échec passent par `.field:has(> .error)`. Vérifier si l'animation joue au premier envoi. Si `:has()` est en cause, poser une classe sur `.field` au rendu, dans `FieldHeader` ou les champs, et l'utiliser dans packages/core/src/global/field-error-motion.css.

### Droite à gauche

- [ ] T027 [P] [US2] rtl-keys.spec.ts:123 (WebKit) : la flèche gauche doit augmenter la valeur de droite à gauche (spec 010). Gérer les flèches gauche et droite par `logicalKey` dans packages/core/src/components/cr-slider/cr-slider.tsx, avec le pas, les bornes, `crInput` et `crChange` d'un curseur natif. Même correction pour la barre de teintes de packages/core/src/utils/color-view.tsx, avec son test dans color-picker.spec.ts. La lecture seule bloque toujours les touches.

### Contrastes

- [ ] T028 [P] [US2] WebKit : a11y.spec.ts:12 et :54, frame-a11y.spec.ts:17 (menu de compte), temporal-a11y.spec.ts:46 (liste d'heures). Relever l'élément et les deux couleurs. Un fond natif non réinitialisé se corrige dans packages/core/src/global/ ou, si le bouton appartient à la page de démo, dans playground/next/app/. Une couleur encore en transition se corrige dans le test, qui attend la fin des animations.
- [ ] T029 [P] [US2] Firefox : fields-a11y.spec.ts:25, thème sombre. Si la transition de fond de la zone de dépôt est en cause, attendre aussi les animations des shadow roots dans le test, et couper cette transition avec « réduire les animations » dans packages/core/src/components/cr-file-upload/cr-file-upload.css.

### Restauration des champs

- [ ] T030 [US2] fields-restore.spec.ts:39, :59, :66 (Firefox) : établir si Firefox appelle `formStateRestoreCallback`.
  - S'il l'appelle, corriger packages/core/src/utils/field-memory.ts.
  - Sinon, `skipOn(['firefox'], …)` avec le lien du défaut, et une phrase dans « Restauration » de docs/content/docs/formulaires.mdx et formulaires.fr.mdx (FR-010). Pas de contournement par stockage (plan, « Risques »).

### Clôture

- [ ] T031 [US2] Toute la suite dans les trois moteurs : zéro échec, exceptions comptées et sous 19 par moteur. Un échec nouveau, caché jusqu'ici par le premier, reçoit sa propre tâche ici.
- [ ] T032 [US2] Créer .changeset/firefox-safari.md (`patch`, `@cristal-ui/core` et `@cristal-ui/react`, bilingue) : ce que voit l'utilisateur, pour les composants déjà publiés. Ceux de la spec 017 ne le sont pas encore.

**Checkpoint** : les trois moteurs passent. Un commit par famille ci-dessus.

---

## Phase 5: User Story 3 - Reproduire un échec sur son poste (Priority: P2)

**Goal**: une commande documentée relance un test dans le moteur qui a échoué.

**Independent Test**: suivre le README sur un poste sans Firefox installé : le fichier tourne dans Firefox et dans WebKit.

- [ ] T033 [US3] Ajouter une section « Firefox et Safari » à README.md, après « Captures d'écran » : les commandes du contrat, les préalables (Docker, `pnpm build`), `skipOn`, et la règle des deux versions à garder égales, l'image et `@playwright/test` (research R9).
- [ ] T034 [US3] Dérouler quickstart.md, étape 1, en suivant seulement README.md : moins de 5 minutes (SC-007), et aucun fichier `core` dans playground/next.

---

## Phase 6: User Story 4 - Savoir quels navigateurs sont pris en charge (Priority: P3)

**Goal**: une page donne les versions minimales, les dégradations et les différences connues.

**Independent Test**: ouvrir la page en français puis en anglais ; les versions citées ailleurs sont les mêmes.

- [ ] T035 [US4] Revérifier dans les données de compatibilité de MDN chaque version de research R7, `getComposedRanges` et `scrollend` compris, et les fonctions que R7 n'a pas comptées (`@starting-style`, `allow-discrete`). Corriger research.md et data-model.md s'il le faut.
- [ ] T036 [US4] Écrire docs/content/docs/navigateurs.mdx et navigateurs.fr.mdx selon le plan du contrat (cinq parties), avec les exceptions retenues en T014 et T030. L'ajouter après `lecture-droite-gauche` dans docs/content/docs/meta.json et meta.fr.json.
- [ ] T037 [P] [US4] Renvoyer à cette page depuis theme(.fr).mdx et lecture-droite-gauche(.fr).mdx dans docs/content/docs/, avec les mêmes versions (FR-013).

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T038 Contrôles : `check:lines`, `check:rtl`, `check:changesets`, Vitest (`--maxWorkers=2`), `test:scripts`, `tsc` sur playground/next, seuils de packages/core/size-limits.json, captures sans mise à jour, build de docs/ (docs/AGENTS.md restauré).
- [ ] T039 Dans specs/017-composants-avances/tasks.md, compléter T037 : l'éditeur est testé automatiquement dans Firefox et dans le moteur de Safari. La cocher (SC-006), en notant que Safari sur macOS et iOS n'a pas été essayé.
- [ ] T040 Sur la PR, relancer la CI (.github/workflows/ci.yml) trois fois sans changement : zéro échec (SC-003), et moins de 17 min 30 s du push au résultat (SC-004). Au-delà, passer à trois parts par moteur.
- [ ] T041 **Réglage du dépôt, à décider par Lucas** : la règle « protected » de `main` demande une PR, mais aucune tâche de CI. Un échec n'empêche donc pas la fusion. Pour que « bloque la PR » soit vrai (FR-002), rendre obligatoires `build`, `visual` et les quatre tâches de .github/workflows/ci.yml.
- [ ] T042 [P] Consigner les écarts au plan à la fin de ce fichier, specs/018-tests-navigateurs/tasks.md.
- [ ] T043 [P] Passer la ligne 018 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1**, puis **phase 2** : T002 avant T005 ; T004 avant T005.
- **US1** : après la phase 2. T013 demande une PR ouverte.
- **US2** : après T005. Elle ne dépend pas de la CI.
- **US3** : après T004.
- **US4** : T036 après T014 et T030, qui décident des exceptions.
- **Phase 7** : après les histoires livrées. T040 demande une PR ouverte.

### Within User Story 2

- T014 en premier : c'est le seul défaut qui peut fermer l'onglet d'un utilisateur, et il cache la suite des audits qu'il interrompt.
- T015, puis T016 et T017, puis T018.
- T019 avant T020 (mêmes fichiers). T022 après T020 (`drawer-move.ts`). T027 après T022 (`color-view.tsx`).
- T031 après toutes les corrections, puis T032.

### Parallel Opportunities

- T003 et T004. T006 à T010 : cinq fichiers de test différents.
- T021, T023, T024, T025, T026, T028 et T029 touchent des composants différents. Leurs **exécutions** restent l'une après l'autre : une seule suite lourde à la fois sur le poste.

---

## Parallel Example: tests qui dépendent de Chromium

```bash
Task: "T006 [US1] playground/next/tests/context-menu-touch.spec.ts"
Task: "T007 [US1] playground/next/tests/content.spec.ts"
Task: "T008 [US1] playground/next/tests/heading-text.spec.ts"
Task: "T009 [US1] playground/next/tests/cr-button.spec.ts"
Task: "T010 [US1] playground/next/tests/density-a11y.spec.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phases 1 et 2 : les trois moteurs tournent en local, la liste des échecs est à jour.
2. Phase 3 : la CI les fait tourner. L'US1 seule ne se fusionne pas : elle laisserait `main` rouge. Le premier lot livrable est US1 + US2.

### Incremental Delivery

- Une branche, une PR, un commit par famille de corrections.
- US3 et US4 s'ajoutent sans toucher aux composants.
- Si une correction de l'US2 grossit (repli de l'éditeur, arrêt de Firefox), elle peut partir dans sa propre PR avant celle-ci : elle sert aussi sans la CI.
