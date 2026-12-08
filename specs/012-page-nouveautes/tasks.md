# Tasks: Page « Nouveautés »

**Input**: Design documents from `/specs/012-page-nouveautes/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/changeset-bilingue.md, contracts/page-nouveautes.md, quickstart.md

**Tests**: inclus pour la logique pure, avec `node:test`. Lire les journaux et le format des changesets, c'est de la logique pure (principe V), et SC-001 se mesure sur les journaux réels. La page n'a pas de test automatique : elle se vérifie à la main et avec axe (quickstart, SC-006).

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US3).

## Path Conventions

- Modules purs et vérification : `scripts/` à la racine, tests `scripts/*.test.mjs` lancés par `pnpm test:scripts`.
- Doc :
  - script `docs/scripts/changelog.mjs`, sortie `docs/generated/changelog.json` (ignorée par git) ;
  - composants `docs/components/changelog.tsx` (serveur) et `changelog-view.tsx` (client) ;
  - pages `docs/content/docs/nouveautes(.fr).mdx`.
- Changesets en attente : `.changeset/*.md` (12 fichiers). CI : `.github/workflows/{ci,pages}.yml`.

Règles pour toutes les tâches :
- Aucun paquet publié ne change : pas de changeset propre à cette spec.
- Aucune dépendance nouvelle.
- Textes de la page en français et en anglais.
- Chaque fichier sous 200 lignes.

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 [P] Ajouter à package.json (racine) les scripts `"test:scripts": "node --test scripts/*.test.mjs"` et `"check:changesets": "node scripts/check-changesets.mjs"`.
- [X] T002 [P] Dans .github/workflows/pages.yml, passer `actions/checkout@v4` à `with: { fetch-depth: 0 }`, pour que le build de la doc lise les dates des versions dans l'historique (R3).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose** : les deux modules purs dont la page et la CI ont besoin.

- [X] T003 [P] Créer scripts/changeset-text.test.mjs pour `splitLanguages(markdown)` → `{ fr?, en?, action: { fr?, en? } }` (data-model.md, « Texte d'un changement »). Cas à couvrir :
  - un texte sans marqueur donne `{ en: <tout le texte>, action: {} }` ;
  - `<!-- fr -->` puis `<!-- en -->` donnent les deux blocs, sans les marqueurs ni les lignes vides autour ;
  - une citation `> **À faire :** …` en fin de bloc français va dans `action.fr`, sans l'étiquette ; une citation `> **To do:** …` va dans `action.en` ;
  - une consigne sur plusieurs lignes de citation est gardée entière ;
  - code en ligne, listes et liens restent intacts.

  Le voir échouer.
- [X] T004 Créer scripts/changeset-text.mjs avec `splitLanguages` (ESM, sans dépendance) ; faire passer T003.
- [X] T005 [P] Créer scripts/changelog.test.mjs sur les journaux réels (packages/{core,react,tokens}/CHANGELOG.md, lus depuis le dépôt) et sur un journal construit. Attendus :
  - `parseChangelog` écarte « Updated dependencies » et ses sous-lignes `- @cristal-ui/…`, ainsi que « No changes in this release. » ; une entrée sur plusieurs lignes perd le décalage de deux espaces ;
  - `mergeChangelogs` donne 2 versions, 0.1.1 puis 0.1.0, avec 54 changements distincts au total (SC-001) ;
  - `fa28e2d` a `packages: ['core']` et `0b8113e` a `['core', 'react', 'tokens']` ;
  - 0.1.1 est de type `patch`, toutes ses entrées en `section: 'fix'` ; 0.1.0 est de type `minor`, avec 51 `feature` et 2 `fix` ;
  - sur le journal construit : une entrée de `Major Changes` donne `section: 'action'` et une version `major` ; une entrée `minor` avec une consigne `> **To do:**` donne `section: 'action'`.

  Le voir échouer.
- [X] T006 Créer scripts/changelog.mjs :
  - `parseChangelog(text)` → `[{ version, entries: [{ id, kind, markdown }] }]` ;
  - `mergeChangelogs({ core, react, tokens })` → versions de la plus récente à la plus ancienne, `{ version, type, changes: [{ id, packages, section, text, action }] }`, avec `splitLanguages` de T004 et les règles de data-model.md :
    - « `section` : `action` si `kind` vaut `major` ou si une consigne existe ; sinon `feature` pour `minor`, `fix` pour `patch` » ;
    - « `packages` : journaux qui contiennent ce hash, dans cet ordre » ;
    - « une version sans changement n'est pas listée ».

  Faire passer T005.

**Checkpoint** : `pnpm test:scripts` passe.

---

## Phase 3: User Story 1 - Lire les nouveautés de chaque version (Priority: P1) 🎯 MVP

**Goal** : une page « Nouveautés » / « What's new », construite à chaque build de la doc, avec chaque changement une fois, classé, dans la langue de la page quand il y existe.

**Independent Test** : quickstart.md, étapes 3 et 4 (toutes les versions).

### Implementation for User Story 1

- [X] T007 [US1] Créer docs/scripts/changelog.mjs :
  - lit les trois journaux et appelle `mergeChangelogs` ;
  - ajoute à chaque version sa `date` : `git log --first-parent -m -S'## <version>' --format=%cs -- packages/core/CHANGELOG.md`, dernière ligne. Sans résultat ou sans git, `date: null` et un avertissement `console.warn` qui nomme la version, sans échouer ;
  - construit `components` : pour chaque docs/content/docs/composants/*.mdx (sans `.fr`), chaque `<ApiReference tag="cr-…"` relie la balise au nom du fichier (`cr-toaster` → `alerte`) ;
  - écrit docs/generated/changelog.json (data-model.md, « Fichier généré »).

  Dans docs/package.json, lancer `node scripts/changelog.mjs` avant `next build` dans `build`, et avant `next dev` dans `dev`.
- [X] T008 [US1] Créer docs/components/changelog.tsx, composant serveur `Changelog({ lang })` :
  - lit docs/generated/changelog.json ;
  - pour chaque changement, prend `text[lang]`, sinon l'autre langue, rendue dans un conteneur `lang="en"` (ou `fr`) suivi de « (en anglais) » / « (in French) » (FR-007). Même règle pour `action` ;
  - relie à sa page la première mention de chaque balise de `components` (`cr-select` ou `` `cr-select` ``, entre deux limites de mot, pas précédée de `-`) : lien Markdown vers `/<lang>/docs/composants/<page>`, hors blocs de code (FR-008) ;
  - rend le Markdown avec `Markdown` de `fumadocs-core/content/md`, les liens par `Link` de `fumadocs-core/link` (chemin de base de GitHub Pages compris) ;
  - passe à `ChangelogView` les versions avec, pour chaque changement, `id`, `packages`, `section`, `version` et les nœuds rendus du texte et de la consigne ;
  - textes de la page (types, rubriques, mentions) en français et en anglais, dans ce fichier, selon contracts/page-nouveautes.md.
- [X] T009 [US1] Créer docs/components/changelog-view.tsx (`'use client'`), vue « Toutes les versions » de contracts/page-nouveautes.md :
  - un `h2` par version : numéro, `<time dateTime>` de la date si elle existe, type en `CrBadge` ;
  - les rubriques non vides en `h3`, dans l'ordre « À faire en mettant à jour », « Nouveautés », « Corrections » ;
  - une liste de changements : texte, consigne (rubrique « À faire »), paquets.

  Styles avec les classes et variables existantes de docs/app/global.css ; ce qui manque s'ajoute dans ce fichier CSS.
- [X] T010 [US1] Brancher la page :
  - dans docs/app/[lang]/docs/[[...slug]]/page.tsx, ajouter `Changelog: () => <Changelog lang={params.lang} />` aux composants passés à `getMDXComponents`, comme `ApiReference` ;
  - créer docs/content/docs/nouveautes.mdx (titre « What's new ») et nouveautes.fr.mdx (« Nouveautés »), avec une description et `<Changelog />` ;
  - ajouter `nouveautes` après `formulaires` dans docs/content/docs/meta.json et meta.fr.json.
- [X] T011 [US1] Construire la doc (`pnpm --filter docs build`) et dérouler quickstart.md, étapes 3 et 4, pour la vue « Toutes les versions », dans les deux langues :
  - 2 versions datées et 54 changements ;
  - aucune ligne de dépendance ;
  - mention « (en anglais) » sur la page française ;
  - lien `cr-accordion` vers sa page ;
  - code et listes rendus.

**Checkpoint** : US1 livrable ; la page se lit dans les deux langues.

---

## Phase 4: User Story 2 - Savoir quoi faire en mettant à jour (Priority: P2)

**Goal** : choisir sa version actuelle et voir d'un bloc ce qui change depuis, les actions en tête, dans une adresse partageable.

**Independent Test** : quickstart.md, étape 4 (choix de 0.1.0, rechargement de `?from=0.1.0`, `?from=9.9.9`).

### Implementation for User Story 2

- [X] T012 [US2] Dans docs/components/changelog-view.tsx, ajouter la vue « Depuis une version » de contracts/page-nouveautes.md. Si le fichier dépasse 199 lignes, extraire la vue groupée dans docs/components/changelog-since.tsx.
  - **Liste** : une `CrSelect` « Version utilisée aujourd'hui » / « Version you use today », avec « Toutes les versions » / « All versions » puis chaque version sauf la dernière.
  - **Adresse** : lue au montage (`?from=`) ; un choix l'écrit avec `history.replaceState`, et « Toutes les versions » retire le paramètre.
  - **Comparaison** : les versions se comparent nombre par nombre (« `0.10.0` > `0.9.0` »).
  - **Vue groupée** : une liste par rubrique, « À faire en mettant à jour » d'abord, avec les changements des versions strictement plus récentes, chacun avec sa version. Rubrique « À faire » vide : « Aucune action requise. » / « No action needed. » (FR-012).
  - **Version inconnue**, mal formée ou la dernière : toutes les versions, et le message « La version 9.9.9 n'existe pas : toutes les versions sont affichées. ».
  - **Annonce** : une zone `role="status"` toujours présente annonce « N changements depuis X, dont M à faire. » / « N changes since X, M needing action. » à chaque changement de vue (FR-013).
- [X] T013 [US2] Construire la doc et dérouler quickstart.md, étape 4, pour la vue « Depuis une version » :
  - choix au clavier, adresse mise à jour ;
  - rechargement qui garde le choix ;
  - « Aucune action requise. » ;
  - version inconnue ;
  - annonce lue (texte de la zone `status`).

**Checkpoint** : US2 livrable ; l'adresse `?from=0.1.0` se partage.

---

## Phase 5: User Story 3 - Des changesets dans les deux langues (Priority: P3)

**Goal** : un format bilingue écrit, vérifié en CI, et des changesets en attente déjà conformes.

**Independent Test** : quickstart.md, étape 2.

### Tests for User Story 3

- [X] T014 [US3] Compléter scripts/changeset-text.test.mjs pour `changesetProblems(file, content)`, avec les messages exacts de data-model.md (« Problème d'un changeset ») :
  - un fichier en français seul donne `<fichier> : texte anglais manquant (<!-- en -->).` ;
  - en anglais seul, le message du texte français ;
  - une consigne `**À faire :**` sans `**To do:**`, et l'inverse ;
  - un paquet `major` dans l'en-tête sans consigne ;
  - un fichier conforme ne donne rien.

  Le voir échouer.

### Implementation for User Story 3

- [X] T015 [US3] Ajouter `changesetProblems` à scripts/changeset-text.mjs (en-tête YAML lu ligne à ligne, `'@cristal-ui/x': major`) ; faire passer T014. Créer scripts/check-changesets.mjs :
  - lit chaque `.changeset/*.md` sauf `README.md` ;
  - affiche chaque problème sur sa ligne ;
  - `process.exitCode = 1` s'il y en a.
- [X] T016 [US3] Passer les 12 changesets en attente au format de contracts/changeset-bilingue.md :
  - **Marqueurs** : `<!-- fr -->` en première ligne du texte et `<!-- en -->` avant le texte anglais, dans les dix qui ont déjà les deux langues.
  - **Traduction** : texte anglais pour `apis-formulaire-uniformes.md` (paragraphe ES2022 compris) et `icones.md`.
  - **Consignes** dans les deux langues, après relecture de chaque fichier. Au moins :
    - `navigation-application.md` : les initiales de `cr-avatar` ne sont plus dans `textContent` ;
    - `apis-formulaire-uniformes.md` : un `error` posé par le code rend le formulaire invalide, et la cible passe à ES2022.

  Puis `pnpm check:changesets` : aucune sortie.
- [X] T017 [US3] Dans .github/workflows/ci.yml : `pnpm check:changesets` juste après `pnpm check:lines`, et `pnpm test:scripts` juste après `pnpm test`.
- [X] T018 [US3] Ajouter au README.md une section « Changesets » pour les contributeurs :
  - quand en écrire un ;
  - le format bilingue avec l'exemple de contracts/changeset-bilingue.md ;
  - la consigne d'action, obligatoire pour une version majeure ;
  - la commande `pnpm check:changesets` (FR-017).
- [X] T019 [US3] Dérouler quickstart.md, étape 2 : fichier temporaire `.changeset/essai.md` en français seul (échec et message), puis complété (succès), puis en `major` sans consigne (échec) ; le supprimer.

**Checkpoint** : US3 livrable ; la CI refuse un changeset dans une seule langue.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T020 Passer axe (WCAG 2.2 AA) sur la doc construite servie en local (quickstart.md, étape 5), avec un script jetable dans le scratchpad qui utilise `@axe-core/playwright` du playground (rien n'est ajouté au dépôt) :
  - `/fr/docs/nouveautes`, `/en/docs/nouveautes` et `/fr/docs/nouveautes?from=0.1.0` ;
  - en thème clair et en thème sombre.

  Attendu : aucune violation (SC-006).
- [X] T021 [P] Vérifier `pnpm check:lines`, `pnpm test:scripts`, `pnpm check:changesets`, `pnpm --filter docs build` ; relire le diff : aucun nom d'employeur ni mention d'outil.
- [X] T022 Dérouler quickstart.md de bout en bout, y compris l'étape 3 dans un clone superficiel (avertissement sans échec).
- [X] T023 [P] Passer la ligne 012 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **0.1.0 a deux corrections** : le core et React y ont une rubrique « Patch Changes ». La page montre donc 51 nouveautés et 2 corrections pour 0.1.0 ; le test et quickstart.md le disent.
- **Changesets en attente** : dix sur douze avaient déjà le français puis l'anglais, sans marqueur (constat fait au moment des tâches, research et plan corrigés). Seuls `apis-formulaire-uniformes.md` et `icones.md` ont été traduits.
- **Consignes ajoutées** :
  - `apis-formulaire-uniformes.md` : un `error` posé par le code bloque l'envoi ; cible ES2022 ;
  - `navigation-application.md` : initiales de `cr-avatar` hors de `textContent` ;
  - `icones-internes.md` : captures d'écran à régénérer.
- **Version suivante simulée** : `changeset version` lancé dans un worktree jetable donne une 0.2.0 de 12 changements, tous dans les deux langues, dont 3 sous « À faire ». Le format passe donc tel quel dans les journaux.
- **HTML brut dans les entrées** : « sets data-theme on <html> » perdait `<html>`, car le rendu Markdown écarte le HTML brut. Hors code, un `<` suivi d'un nom de balise est échappé.
- **La dernière version en `?from=`** : le message dit « 0.1.1 est la dernière version », plutôt que « n'existe pas » ; le contrat est complété.
- **Fichiers** :
  - les textes sont dans `docs/components/changelog-copy.ts` ;
  - un changement et ses rubriques sont dans `changelog-item.tsx`, partagés par les deux vues ;
  - pas de `changelog-since.tsx`.
- **Clone superficiel** : `git log -S` y attribuait le seul commit, donc la date du jour, aux deux versions. Le script détecte le clone superficiel (`git rev-parse --is-shallow-repository`) et laisse alors les dates vides, avec l'avertissement.
- **`test:scripts`** : `node --test scripts/*.test.mjs` au lieu d'un dossier, que Node 22 ne parcourt pas.
- **`pnpm check:lines`** ne couvre pas `scripts/` à la racine ; les nouveaux fichiers y font moins de 70 lignes.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 et T002 indépendants.
- **Foundational (Phase 2)** : T003 puis T004 ; T005 puis T006, qui dépend de T004. Bloque toutes les stories.
- **US1 (P1)** dépend de la phase 2 ; T007, puis T008 et T009, puis T010 et T011.
- **US2 (P2)** dépend de T009 (même vue client).
- **US3 (P3)** dépend de T004 seulement ; peut se faire avant ou pendant l'US1. T016 avant T017, pour que la CI ne casse pas.
- **Polish (Phase 6)** : après les stories retenues.

### Within Each User Story

- Écrire le test d'abord et le voir échouer (phase 2, T014).
- Construire la doc avant de vérifier la page ; les paquets doivent être construits une fois.

### Parallel Opportunities

- Phase 1 : T001 et T002.
- Phase 2 : T003 et T005.
- US3 entière en parallèle de l'US1, après T004.
- Phase 6 : T021 et T023.

---

## Parallel Example: User Story 3 pendant User Story 1

```bash
Task: "T014 [US3] scripts/changeset-text.test.mjs (changesetProblems)"
Task: "T007 [US1] docs/scripts/changelog.mjs"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : scripts et modules purs testés.
2. Phase 3 : US1. Arrêt pour valider : la page montre 0.1.1 et 0.1.0, datées, 54 changements, dans les deux langues.

### Incremental Delivery

Une seule branche, un commit par story, une PR. La PR annonce que tout nouveau changeset doit suivre le format bilingue dès la fusion.

### Notes

- Machine : une seule suite lourde à la fois (vérifier `pgrep` en ignorant les boucles d'attente) ; serveurs Node avec `NODE_OPTIONS=--max-old-space-size=2048`, arrêtés par leur numéro de processus.
- La doc se construit en local sans le mode compile du playground.
- `docs/AGENTS.md` ne se commite jamais.
