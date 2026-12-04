# Tasks: Outillage qualité

**Input**: Design documents from `/specs/011-outillage-qualite/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/outils.md, quickstart.md

**Tests**: inclus. La spec demande de prouver que chaque filet détecte ce qu'il doit (SC-002, SC-004, US4 scénario 3), et le principe V impose des tests unitaires pour toute logique pure (mesure des poids, données de l'éditeur).

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US4).

## Path Conventions

- **Scripts** :
  - `scripts/check-lines.mjs` (racine) ;
  - `packages/core/scripts/` (`sizes.mjs`, `editor-data.ts`) ;
  - `docs/scripts/sizes.mjs`.
- **Captures** :
  - page `playground/next/app/captures/` ;
  - tests `playground/next/tests/visual/` ;
  - références `playground/next/tests/visual/__screenshots__/`.
- **Tests unitaires** : `packages/core/test/` (Vitest, `--maxWorkers=2`).
- **CI** : `.github/workflows/ci.yml`.
- **Doc** :
  - `docs/content/docs/{installation,formulaires}(.fr).mdx` ;
  - `docs/components/api-reference.tsx` ;
  - `README.md`, section « Développement ».

Règles pour toutes les tâches :
- **Lignes** : chaque fichier écrit, y compris les scripts et les tests, reste sous 200 lignes.
- **Dépendances** : aucune dépendance npm nouvelle (Playwright, Stencil, `zlib`, `gh` suffisent).
- **Références** : une image de référence n'est produite que dans le conteneur `mcr.microsoft.com/playwright:v1.65.0-noble`, jamais sur le poste directement.
- **Découpage CSS** : il vient après le commit des références. Aucune référence n'est régénérée pour lui (SC-006).

---

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 [P] Créer .changeset/outillage-qualite.md : `minor` pour `@cristal-ui/core`, texte en français puis en anglais. Il annonce :
  - `custom-elements.json` ;
  - `vscode-data.json` et l'autocomplétion dans l'éditeur ;
  - le poids de chaque composant dans la doc.
- [ ] T002 [P] Dans playground/next/playwright.config.ts, deux projets :
  - **`e2e`** : `testIgnore: 'visual/**'`, ce qui garde le comportement actuel ;
  - **`visual`** : `testMatch: 'visual/**/*.spec.ts'`, fenêtre 1024 × 768, `reducedMotion: 'reduce'`, et des options `expect.toHaveScreenshot` par défaut : `threshold: 0.05`, `maxDiffPixels: 0`, `animations: 'disabled'`, `caret: 'hide'`.

  Ajouter `snapshotPathTemplate: '{testDir}/visual/__screenshots__/{arg}{ext}'`, sans suffixe de plateforme. Le script `test:e2e` passe à `playwright test --project e2e`.
- [ ] T003 [P] Dans playground/next/package.json, ajouter les scripts :
  - `test:visual` : `playwright test --project visual`, lancé tel quel dans le conteneur de la CI ;
  - `visual` et `visual:update` : la même commande dans `docker run --rm --ipc=host`, avec le dépôt monté sur `/work`, `--user` de la personne, `HOME` et `COREPACK_HOME` dans `/tmp` et l'image `mcr.microsoft.com/playwright:v1.65.0-noble`. `visual:update` ajoute `--update-snapshots`.

  Garder chaque script sur une ligne lisible. Si la commande Docker dépasse, la mettre dans `playground/next/scripts/visual.sh`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose** : la page qui montre tous les composants, figés. Les US1 et US4 en dépendent.

- [ ] T004 Créer la page playground/next/app/captures/page.tsx et ses sections, chacune sous 200 lignes :
  - `fields.tsx` : les 16 champs, chacun en `s`, `m` et `l` ;
  - `display.tsx` : affichage et mise en page ;
  - `actions.tsx` : boutons, menus, navigation ;
  - `overlays.tsx` : les déclencheurs des composants qui s'ouvrent.

  Règles :
  - **Cadres** : chaque composant public est dans un cadre `data-capture="<balise>"`. Les champs sont dans `data-capture="<balise>-<taille>"`. Aucun cadre n'est dans un état modifié par un autre test.
  - **Données** : fixes (graphique, courbe, tableau, avatars, compteurs), sans `Math.random` ni `Date.now`.
  - **Parties d'un parent** : `cr-accordion-item`, `cr-grid-item`, `cr-step` et `cr-tab-panel` sont dans le cadre de leur parent. `cr-toaster` est dans un cadre avec une notification fixe (`duration` nul).
- [ ] T005 Créer playground/next/tests/visual/capture.ts. Il exporte :
  - `open(page, theme)` : heure figée (`page.clock.setFixedTime('2026-06-15T10:00:00')`), `goto('/captures')`, thème posé sur `html`, attente de `document.fonts.ready` et de la classe `hydrated` sur tous les `cr-*` ;
  - `frames(page)` : la liste des `data-capture` présents ;
  - `PARTS` : la table des parties d'un parent (data-model).

---

## Phase 3: User Story 1 - Voir les régressions d'apparence (Priority: P1) 🎯 MVP

**Goal** : chaque composant est comparé à sa référence, dans les deux thèmes ; les champs le sont en trois tailles, et les composants qui s'ouvrent le sont ouverts.

**Independent Test** : quickstart.md, scénarios « Captures stables », « Couleur de token changée », « Bordure décalée », « Nouveau composant sans capture » et « Changement voulu ».

### Tests for User Story 1

- [ ] T006 [US1] Créer playground/next/tests/visual/coverage.spec.ts. Il lit `docs/generated/components.json`, puis échoue en nommant chaque balise :
  - qui n'a pas de cadre sur `/captures` ;
  - et qui n'est pas dans `PARTS` (FR-001).

  Il vérifie aussi que chacun des 16 champs a ses trois tailles (FR-002).
- [ ] T007 [US1] Créer playground/next/tests/visual/components.spec.ts : pour `light` puis `dark`, une capture par cadre, avec `expect(frame).toHaveScreenshot('<balise>[--<taille>]--<thème>.png')`, selon le nommage du data-model. Un test par thème, qui boucle sur les cadres avec `expect.soft`, pour que tous les écarts soient listés en un passage.
- [ ] T008 [US1] Créer playground/next/tests/visual/overlays.spec.ts (FR-003). Pour chaque composant qui s'ouvre, dans les deux thèmes :
  - ouvrir au clavier ou au clic ;
  - attendre l'état ouvert, pas une durée ;
  - capturer la page entière : `'<balise>--ouvert--<thème>.png'`.

  Composants : `cr-select`, `cr-date-picker`, `cr-menu`, `cr-popover`, `cr-tooltip`, `cr-hover-card`, `cr-dialog`, `cr-drawer`, `cr-confirm`, `cr-command-palette`, et les propositions de `cr-search`.

### Implementation for User Story 1

- [ ] T009 [US1] Build (tokens, core, react, playground), puis `pnpm --filter playground-next visual:update` dans le conteneur : premières références dans tests/visual/__screenshots__/. Relire quelques images de chaque famille : composant visible, entier, sans état de chargement.
- [ ] T010 [US1] Stabilité (FR-006, SC-003) : lancer `visual` 10 fois de suite sans rien changer.
  - Pour chaque échec, figer la source (donnée, heure, animation) dans la page ou dans `open()`.
  - En dernier recours seulement, masquer la zone (`mask`), avec un commentaire qui en dit la raison.
  - Recommencer jusqu'à 10 passages sans échec.
- [ ] T011 [US1] Dans .github/workflows/ci.yml, ajouter le job `visual`, parallèle à `build` :
  - `container: mcr.microsoft.com/playwright:v1.65.0-noble` ;
  - `pnpm/action-setup`, installation, build des paquets et du playground ;
  - `pnpm --filter playground-next test:visual` ;
  - en cas d'échec, `actions/upload-artifact` de `playground/next/test-results` (FR-004).

  Le job `build` lance maintenant `test:e2e` sur le seul projet `e2e`.
- [ ] T012 [US1] Essais jetables, non commités (SC-002, FR-005) :
  - changer la valeur de `--cr-color-border` : les composants à bordure échouent, et `test-results` contient les images attendue, obtenue et la différence ;
  - décaler d'un pixel la bordure d'un champ : ce champ échoue ;
  - retirer un cadre de `/captures` : `coverage.spec.ts` nomme la balise.

  Tout annuler, et noter le résultat dans « Écarts constatés ».
- [ ] T013 [US1] Commiter les références avec la page et les tests, avant toute tâche de l'US4.

**Checkpoint** : US1 livrable seule. Une PR qui ne change aucun style passe, et un changement de token est visible composant par composant.

---

## Phase 4: User Story 2 - Suivre le poids de la librairie (Priority: P2)

**Goal** : chaque PR montre le poids de chaque composant et son écart avec `main`. La CI bloque un composant qui dépasse son seuil, et la doc affiche le poids de la version publiée.

**Independent Test** : quickstart.md, scénarios « Seuil dépassé », « Composant sans seuil », « Rapport dans la PR » et « Poids dans la doc ».

### Tests for User Story 2

- [ ] T014 [P] [US2] Créer packages/core/test/sizes.test.ts, sur des fichiers en mémoire, pour les fonctions pures de T015 :
  - le parcours des imports suit `from"./x.js"` et `import"./x.js"`, de proche en proche, sans compter deux fois un fichier partagé ;
  - la comparaison donne « dépasse » au-dessus du seuil et « sans seuil » pour une balise absente ;
  - `--update` ajoute poids + 10 %, arrondi à la centaine supérieure, et ne touche pas un seuil existant ;
  - le rapport affiche l'écart quand une mesure de référence est donnée, et le met de côté quand il est nul.

### Implementation for User Story 2

- [ ] T015 [US2] Créer packages/core/scripts/sizes.mjs (research R8 à R10).
  - **Fonctions exportées** :
    - `measure(componentsDir, tokensDir)`, qui renvoie `{ components, total, tokens }` ;
    - `importsOf` ;
    - `check(measures, limits)` ;
    - `withMissing(measures, limits)` ;
    - `report(measures, limits, baseline)`.
  - **Ligne de commande** :
    - sans option : rapport en console et code 1 en cas d'échec, avec le composant, son poids et son seuil ;
    - `--update` ;
    - `--json <fichier>` (mesures) ;
    - `--report <fichier>` (Markdown) ;
    - `--baseline <sizes.json>`.
  - **Script** : ajouter `"sizes": "node scripts/sizes.mjs"` dans packages/core/package.json.
- [ ] T016 [US2] Build, puis `pnpm --filter @cristal-ui/core sizes --update` : créer packages/core/size-limits.json (toutes les balises, `total` et `tokens`). Relancer `sizes` : il passe.
- [ ] T017 [US2] Dans .github/workflows/ci.yml, job `build`, après `pnpm build` :
  - **Droits** : `pull-requests: write` et `actions: read`.
  - **Sur une PR** :
    - récupérer `sizes.json` du dernier passage réussi sur `main` (`gh run list` puis `gh run download`), sans échouer s'il n'y en a pas ;
    - lancer `sizes --json sizes.json --report sizes.md --baseline …` ;
    - ajouter `sizes.md` à `$GITHUB_STEP_SUMMARY` ;
    - commenter la PR avec `gh pr comment --edit-last --create-if-none --body-file sizes.md`, sans faire échouer le job si le jeton ne le permet pas (fork).
  - **Sur `main`** : envoyer `sizes.json` en artefact `sizes`.
- [ ] T018 [US2] Créer docs/scripts/sizes.mjs (research R11) :
  - `npm pack @cristal-ui/core@latest @cristal-ui/tokens@latest` dans un dossier temporaire, puis extraction et `measure()` de packages/core/scripts/sizes.mjs ;
  - écriture de docs/generated/sizes.json avec la version publiée ;
  - sans réseau, un fichier sans composants et un message en console, sans échec.

  Dans docs/package.json, `build` devient `node scripts/sizes.mjs && next build`.
- [ ] T019 [US2] Dans docs/components/api-reference.tsx, après le titre des propriétés, ajouter la ligne « Poids : 4,5 ko compressé (version 0.2.0) » / « Size: 4.5 kB gzipped (version 0.2.0) ». Le nombre est au format de la langue, et la ligne est absente sans mesure (FR-013).
- [ ] T020 [US2] Essais jetables, non commités (SC-004) :
  - abaisser un seuil sous le poids mesuré : `sizes` échoue en nommant le composant, son poids et son seuil ;
  - retirer une clé : échec « sans seuil », puis `--update` la remet.

  Tout annuler, et noter dans « Écarts constatés ».

**Checkpoint** : US2 livrable. Le rapport apparaît dans la PR, et un dépassement la bloque.

---

## Phase 5: User Story 3 - Autocomplétion des balises `cr-*` dans l'éditeur (Priority: P3)

**Goal** : le paquet publié contient le manifeste standard et un fichier de données pour VS Code. Une ligne de configuration donne les balises, les attributs et les valeurs, avec la description et deux liens vers la doc.

**Independent Test** : quickstart.md, scénario « Données pour l'éditeur », et la vérification à la main dans VS Code (SC-005).

### Tests for User Story 3

- [ ] T021 [P] [US3] Créer packages/core/test/editor-data.test.ts, pour la fonction pure `editorData(docs, pages, icons)` de T023, sur une petite entrée écrite dans le test :
  - une balise avec sa description en Markdown ;
  - les attributs des propriétés qui en ont un, et pas les autres ;
  - des valeurs seulement pour un union de chaînes (`size` : `s`, `m`, `l`) ;
  - deux références, française et anglaise ;
  - une partie liée à la page de son parent ;
  - une icône `cr-icon-*` avec `size`, `color` et `label` ;
  - une erreur qui nomme une balise sans page de doc.

### Implementation for User Story 3

- [ ] T022 [P] [US3] Dans docs/content/docs/formulaires.fr.mdx et formulaires.mdx, ajouter `<ApiReference tag="…" />` pour `cr-field`, `cr-fieldset` et `cr-error-summary`, à la fin de leurs sections, en suivant les autres pages. Cela donne une page à chaque balise (FR-016).
- [ ] T023 [US3] Créer packages/core/scripts/editor-data.ts (research R12, data-model) :
  - `editorData()`, pure ;
  - `pagesFromDocs(dir)`, qui lit les `<ApiReference tag="…">` des pages `.fr.mdx` et en déduit le chemin de la page ;
  - les icônes tirées des clés de `src/icons/paths.ts` (avec `iconName`) ;
  - l'adresse de base de la doc dans une constante unique ;
  - un générateur `docs-custom` qui écrit `vscode-data.json` à la racine du paquet.
- [ ] T024 [US3] Dans packages/core/stencil.config.ts, ajouter les sorties `{ type: 'docs-custom-elements-manifest', file: 'custom-elements.json' }` et le `docs-custom` de T023. Dans packages/core/package.json :
  - `"customElements": "custom-elements.json"` ;
  - les deux fichiers dans `files`.

  Ignorer les deux fichiers dans .gitignore, puis faire un build. Vérifier :
  - que `npm pack --dry-run` les liste ;
  - que le manifeste contient des balises, des attributs, des événements et des zones stylables.
- [ ] T025 [P] [US3] Dans docs/content/docs/installation.fr.mdx et installation.mdx, ajouter une section « Autocomplétion dans l'éditeur » (FR-017) :
  - la ligne `html.customData` de `.vscode/settings.json` ;
  - ce qu'elle donne en HTML, en Vue et dans un template Angular en fichier `.html` ;
  - que les descriptions viennent des commentaires des composants, en français.
- [ ] T026 [US3] Vérification à la main (SC-005), à faire par la mainteneuse : dans un projet vierge, suivre la section, puis taper `<cr-` dans un `.html`, un `.vue` et un template Angular. Noter le résultat dans « Écarts constatés ».

**Checkpoint** : US3 livrable. Les deux fichiers sont dans l'archive npm, et les propositions suivent chaque nouvelle version sans autre geste.

---

## Phase 6: User Story 4 - Des fichiers CSS de moins de 200 lignes (Priority: P4)

**Goal** : aucun fichier écrit à la main n'atteint 200 lignes, et la CI l'empêche, sans aucun changement à l'écran.

**Independent Test** : quickstart.md, scénarios « Fichier trop long » et « Découpage CSS ».

**Prérequis** : T013 (références commitées).

### Tests for User Story 4

- [ ] T027 [US4] Créer scripts/check-lines.mjs (research R13, data-model), et le script racine `"check:lines": "node scripts/check-lines.mjs"`. Le lancer : il doit échouer en nommant exactement les 9 fichiers du Contexte de la spec, avec leur nombre de lignes.

### Implementation for User Story 4

Après chaque tâche : build de core, puis `visual` **sans** `--update-snapshots`. Aucune image ne doit changer. Le découpage suit les parties du composant, et les nouveaux fichiers prennent la place de l'ancien dans `styleUrls`, dans le même ordre (research R14).

- [ ] T028 [US4] packages/core/src/global/popup.css (340 lignes) : découper, et mettre à jour `styleUrls` dans cr-date-picker, cr-menu, cr-hover-card, cr-table, cr-popover et cr-select.
- [ ] T029 [P] [US4] packages/core/src/components/cr-search/cr-search.css (337).
- [ ] T030 [P] [US4] packages/core/src/components/cr-table/cr-table.css (315).
- [ ] T031 [P] [US4] packages/core/src/components/cr-card-input/card-visual.css (290).
- [ ] T032 [P] [US4] packages/core/src/components/cr-segmented/cr-segmented.css (276).
- [ ] T033 [P] [US4] packages/core/src/components/cr-chart/cr-chart.css (274).
- [ ] T034 [P] [US4] packages/core/src/components/cr-stepper/cr-stepper.css (259) et shapes.css (229).
- [ ] T035 [P] [US4] packages/core/src/components/cr-date-picker/cr-date-picker.css (227).
- [ ] T036 [US4] `pnpm check:lines` passe. Dans .github/workflows/ci.yml, l'ajouter en première étape du job `build` (FR-019).
- [ ] T037 [US4] Essai jetable, non commité : porter un fichier CSS à 200 lignes, et vérifier que `check:lines` le nomme. Annuler, et noter dans « Écarts constatés ».

**Checkpoint** : zéro fichier à 200 lignes ou plus, zéro référence régénérée (SC-006).

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T038 [P] Dans README.md, section « Développement », ajouter trois paragraphes en français :
  - **Captures** : quand régénérer, la commande `visual:update`, Docker sur Linux ou WSL, et ne jamais régénérer hors du conteneur ;
  - **Poids** : lire le rapport, relever un seuil dans la PR, `sizes --update` pour un nouveau composant ;
  - **Limite de 200 lignes** : `check:lines`.
- [ ] T039 [P] Vérifier que les fichiers touchés font moins de 200 lignes (`pnpm check:lines`), et relire le diff : aucun nom d'employeur ni mention d'outil dans le code, la doc ou les commits.
- [ ] T040 Dérouler quickstart.md de bout en bout, une suite lourde à la fois (vérifier `pgrep` avant chacune) :
  - Vitest ;
  - `sizes` ;
  - `visual` ;
  - toute la suite e2e (`--project e2e`).

  Puis relire dans le navigateur, en français et en anglais, les pages « Installation », « Formulaires » et une page de composant (ligne « Poids »), et arrêter le serveur.
- [ ] T041 Sur la PR : vérifier que le rapport des poids est en commentaire et dans le résumé du job, que le job `visual` passe, et que la durée totale de la CI n'a pas augmenté de plus de 5 minutes par rapport à la PR #59 (SC-007).
- [ ] T042 [P] Passer la ligne 011 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001, T002 et T003 sont indépendants.
- **Foundational (Phase 2)** : T004, puis T005.
- **US1 (P1)** dépend de la phase 2. Elle doit être sur `main` avant la spec 007 (FR-008).
- **US2 (P2)** et **US3 (P3)** ne dépendent que de la phase 1. Elles peuvent se faire avant, pendant ou après l'US1.
- **US4 (P4)** dépend de T013 : les références doivent être commitées avant le premier découpage.
- **Polish (Phase 7)** : après les stories retenues.

### Within Each User Story

- Écrire le test de la story d'abord, et le voir échouer : couverture, test unitaire, ou `check:lines` en échec sur les 9 fichiers.
- Construire tokens, core et react avant les captures.
- Les essais jetables (T012, T020, T037) ne sont jamais commités.

### Parallel Opportunities

- **Phase 1** : T001, T002 et T003.
- **US2 et US3** : fichiers différents. T014 et T021 (logique pure) en parallèle, T022 et T025 (doc) aussi.
- **US4** : T029 à T035 touchent chacun un composant. Les captures se relancent une fois après un lot, pas forcément après chaque fichier, tant qu'un écart reste attribuable.

---

## Parallel Example: User Story 2 et User Story 3

```bash
# Logique pure en parallèle :
Task: "T014 [US2] packages/core/test/sizes.test.ts"
Task: "T021 [US3] packages/core/test/editor-data.test.ts"
# Pendant ce temps, la doc :
Task: "T022 [US3] ApiReference des trois composants de la 004"
Task: "T025 [US3] Section autocomplétion de la page Installation"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : configuration Playwright, scripts, page de captures.
2. Phase 3 : US1. Arrêt pour valider : 10 passages stables, et un token changé visible composant par composant.
3. Livrable : une PR, à fusionner avant la spec 007.

### Incremental Delivery

Une seule branche, un commit par story, et une seule PR par défaut. Les références de l'US1 sont commitées avant le découpage de l'US4, ce qui prouve SC-006 dans l'historique de la branche.

Si la PR devient trop lourde à relire (environ 200 images), ouvrir l'US1 seule d'abord, puis US2 à US4 dans une seconde PR.

### Notes

- **Machine** :
  - une seule suite lourde à la fois, après vérification de `pgrep` ;
  - Vitest avec `--maxWorkers=2`, Playwright avec `--workers=2` ;
  - le conteneur Docker compte comme une suite lourde ;
  - serveurs Next lancés avec `NODE_OPTIONS=--max-old-space-size=2048`, et arrêtés après usage par leur numéro de processus.
- **Config locale** : `pw-3170.config.ts` reprend les projets de la config de base. Lancer les e2e avec `--project e2e`.
- **Tests** : ils attendent des états, pas des durées (principe V).
- **Navigateurs** : seul Chromium est testé, celui du conteneur pour les captures.
