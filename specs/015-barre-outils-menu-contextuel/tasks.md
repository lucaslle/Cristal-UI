# Tasks: Barre d'outils et menu contextuel

**Input**: Design documents from `/specs/015-barre-outils-menu-contextuel/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/barre-outils-menu-contextuel.md, quickstart.md

**Tests**: inclus.
- La spec mesure les appuis sur Tab (SC-001), le comportement du menu pour chaque geste (SC-003), l'accessibilité (SC-004), les faux appuis longs (SC-005) et l'absence de régression du menu (SC-006).
- Le principe V impose un test unitaire pour la logique pure.

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US3).

## Path Conventions

- **Composants** : `packages/core/src/components/cr-{toolbar,context-menu}/`.
- **Utilitaires** : `packages/core/src/utils/{toolbar.ts,menu-keys.ts,menu-view.tsx}`.
- **Tests** :
  - unitaires dans `packages/core/test/` (Vitest, `--maxWorkers=2`) ;
  - e2e dans `playground/next/tests/` (`-c pw-3170.config.ts --project=e2e --workers=2`) ;
  - captures : `pnpm --filter playground-next visual`, avec `--update-snapshots=missing` pour les seules nouvelles images.
- **Playground** : page `playground/next/app/outils/page.tsx` ; captures dans `playground/next/app/captures/` (nouveau fichier `tools.tsx`, ajouté à la fin de `page.tsx`).
- **Doc** : `docs/content/docs/composants/`, démos dans `docs/demos/` et `docs/demos/en/`.

Règles pour toutes les tâches :
- **Chaque composant nouveau** :
  - JSDoc en français (slots, zones, propriétés, événements) ;
  - `@AttachInternals` et `setStates` s'il a des états (spec 008) ;
  - variables publiques lues avec repli et documentées par `@prop` (spec 007) ;
  - tokens pour couleurs, tailles, espacements et durées ;
  - ajout à `packages/react/src/components.ts` (`withAttributes`) ;
  - une page de doc avec `<ApiReference tag>`, que le générateur exige.
- Rien ne bouge avec « réduire les animations ».
- Captures existantes sans régénération. Une capture qui change parce que la page des captures s'allonge (spec 014) se vérifie à l'œil et se note dans les écarts.
- Chaque fichier sous 200 lignes.

---

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 [P] Créer .changeset/barre-outils-menu-contextuel.md, au format bilingue (README, section « Changesets ») : `minor` pour `@cristal-ui/core` et `@cristal-ui/react`, avec la barre d'outils et le menu contextuel.
- [x] T002 [P] Dans packages/core/src/utils/listbox.ts, donner à l'ancre de `placeBelowOrAbove` et de `followAnchor` le type `{ getBoundingClientRect(): DOMRect }`, et faire de même pour `anchor` dans `createPopup` et `flyTo` (utils/popup.ts). Ne rien changer d'autre. Build sans erreur.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose** : la logique pure et la page de démonstration.

- [x] T003 [P] Créer packages/core/test/toolbar.test.ts pour `toolbarMove(key, orientation, disabled, current)` (data-model.md) :
  - horizontal : flèche droite +1, flèche gauche -1, flèches haut et bas sans effet (`undefined`) ;
  - vertical : flèches bas et haut ;
  - bouclage aux deux bouts ; désactivés sautés ; Début et Fin vont au premier et au dernier actif ;
  - tout désactivé ou barre vide → `undefined` ; autre touche → `undefined`.

  Le voir échouer.
- [x] T004 Créer packages/core/src/utils/toolbar.ts (`toolbarMove`) ; faire passer T003.
- [x] T005 [P] Créer packages/core/test/menu-keys.test.ts pour `menuKey(key, modifiers, items, active, typed)` : les 7 lignes du tableau des touches de `cr-menu` :
  - flèches bas et haut, désactivés sautés ;
  - Début et Fin ;
  - Entrée et Espace → choix ;
  - Échap → fermer avec le focus ;
  - Tab → fermer sans le focus ;
  - une lettre, puis deux lettres tapées vite → action correspondante et nouvel état de recherche ;
  - une lettre avec Ctrl, Cmd ou Alt → `undefined`.

  Le voir échouer.
- [x] T006 Créer packages/core/src/utils/menu-keys.ts (`menuKey`, à partir de `keyMove`, `matchIndex` et `nextTyped`) ; faire passer T005.
- [x] T007 Créer playground/next/app/outils/page.tsx (sections sous 200 lignes chacune, fichiers séparés si besoin), avec des `data-testid` :
  - **barre « Mise en forme »** entre deux champs, avec 7 contrôles :
    - les bascules Gras, Italique et Souligné (désactivé) ;
    - un séparateur vertical ;
    - Aligner à gauche et Centrer ;
    - un menu « Insérer » ;
  - **une barre avec un contrôle segmenté** en dernier, une barre verticale, une barre dont tous les contrôles sont désactivés ;
  - **un bouton qui ajoute ou retire un contrôle** d'une barre, et une barre dans une colonne étroite ;
  - **une liste de 5 lignes focalisables** dans un `CrContextMenu` « Actions de la commande », avec :
    - 4 actions : Ouvrir, Dupliquer, Archiver (indisponible), Supprimer ;
    - un champ de saisie dans la zone ;
    - une zone imbriquée avec son propre menu ;
  - **un statut** qui affiche la dernière action et l'élément d'origine (`duplicate · ligne 3`), et le dernier clic sur une ligne ;
  - **une partie `lang="en"`**.

---

## Phase 3: User Story 1 - Une barre d'outils au clavier (Priority: P1) 🎯 MVP

**Goal** : `cr-toolbar`, un seul arrêt de Tab, flèches dans l'axe, retour au dernier contrôle.

**Independent Test** : quickstart.md, étape 2.

### Tests for User Story 1

- [x] T008 [US1] Créer playground/next/tests/toolbar.spec.ts sur `/outils` :
  - **rôle** : `toolbar`, nommée « Mise en forme », `aria-orientation="horizontal"` ;
  - **SC-001** : depuis le champ d'avant, Tab amène au premier contrôle, et un deuxième Tab au champ d'après ;
  - **flèches** : droite et gauche avec bouclage, Début et Fin ; le contrôle désactivé est sauté ; le séparateur n'est jamais focalisé ;
  - **retour** : sortie par Tab depuis le quatrième contrôle, retour par Maj+Tab sur ce même contrôle ;
  - **menu « Insérer »** : flèche bas l'ouvre ; flèche droite dans le menu ouvert reste dans le menu ; Échap le ferme et rend le focus au bouton du menu ;
  - **contrôle segmenté** : ses flèches changent son choix, sans quitter le contrôle ;
  - **barre verticale** : flèches bas et haut ;
  - **barre toute désactivée** : Tab la traverse sans s'y arrêter ;
  - **ajout et retrait** : un contrôle ajouté est parcouru ; si le dernier focalisé est retiré, le premier redevient l'arrêt de Tab ;
  - **à 320 px** : la barre passe à la ligne, même ordre aux flèches ;
  - **sans `label`** : un avertissement en console.

  Le voir échouer.

### Implementation for User Story 1

- [x] T009 [US1] Créer packages/core/src/components/cr-toolbar/ (tsx, css), selon data-model.md et research R3 et R4 :
  - `label` et `orientation` (reflété) ; `<Host role="toolbar" aria-label aria-orientation>` et un slot ;
  - contrôles : les éléments assignés au slot, sauf `cr-divider` et `[role="separator"]` ;
  - `tabindex="-1"` sur les contrôles autres que le courant, sans `tabindex` sur le courant ;
  - `focusin` met à jour le contrôle courant ; `slotchange` et un `MutationObserver` (`disabled`, `aria-disabled`) recalculent la liste ;
  - `keydown` sur l'hôte, avec `toolbarMove`, sauf si l'événement est déjà traité (`defaultPrevented`), s'il vient d'un champ de saisie ou s'il vient d'un `[popover]` du chemin ;
  - CSS :
    - `display: flex`, `flex-wrap: wrap`, `align-items: center` ;
    - une colonne en vertical, avec `align-items: flex-start` ;
    - `gap: var(--cr-toolbar-gap, var(--cr-spacing-xs))` ;
  - avertissement en console sans `label`.
- [x] T010 [US1] Ajouter `CrToolbar` à packages/react/src/components.ts. Puis :
  - build core (deux fois) et react, puis toolbar.spec.ts ;
  - le cadre « barre d'outils » dans playground/next/app/captures/tools.tsx et ses images (relire chaque image) ;
  - le seuil dans size-limits.json.
- [x] T011 [US1] Passer à `CrToolbar` les 4 barres écrites à la main (FR-016, SC-002) :
  - docs/demos/icon-button-toggle.tsx et docs/demos/en/icon-button-toggle.tsx ;
  - docs/components/home/hero-stage.tsx ;
  - playground/next/app/icon-button-demo.tsx, qui garde son `data-testid`.

  Attendu : `grep -rn 'role="toolbar"' docs playground --include=*.tsx` ne renvoie rien. Relancer `icon-button.spec.ts`, et les captures si la page d'accueil du playground en a.

**Checkpoint** : US1 livrable ; les barres de la doc tiennent ce que leur rôle promet.

---

## Phase 4: User Story 2 - Un menu contextuel à la souris et au clavier (Priority: P2)

**Goal** : `cr-context-menu`, le menu de Cristal ouvert au clic droit, à la touche Menu et à Maj+F10, partagé et non recopié.

**Independent Test** : quickstart.md, étape 3.

### Tests for User Story 2

- [x] T012 [US2] Avant toute modification, lancer `menu.spec.ts`, `tokens-motion.spec.ts`, `component-variables.spec.ts` et les captures du menu (`-g menu`) : ils passent, et servent de référence.
- [x] T013 [US2] Créer playground/next/tests/context-menu.spec.ts sur `/outils` :
  - **clic droit** sur la ligne 3 : menu `role="menu"` nommé « Actions de la commande », placé au pointeur (coin du panneau à moins de 8 px du point), focus sur « Ouvrir » ; le menu du navigateur est annulé (`defaultPrevented` lu par un écouteur de la page) ;
  - **touche Menu**, puis **Maj+F10** sur la ligne 2 focalisée : menu contre la ligne, un seul menu ouvert ;
  - **SC-003** : pour chacun des 3 gestes, les 7 lignes du tableau des touches, avec une fonction partagée :
    - flèches, désactivé sauté ;
    - Début et Fin ;
    - lettres ;
    - Entrée et Espace ;
    - Échap ;
    - Tab ;
  - **choix** : statut `duplicate · ligne 3`, focus revenu sur la ligne 3 ;
  - **Échap** : focus revenu ; **clic ailleurs** et **défilement de la page** : fermé, statut inchangé ;
  - **clic droit dans le champ** de la zone : aucun menu de Cristal, événement non annulé ;
  - **zones imbriquées** : seul le menu intérieur s'ouvre ;
  - **bords** : clic droit à 5 px du bord droit et du bas de la fenêtre, panneau entièrement visible ;
  - **`lang="en"`** : menu ouvert, mêmes touches ;
  - **zone sans élément focalisable** : un avertissement en console ;
  - **« réduire les animations »** : ouverture sans animation.

  Le voir échouer.

### Implementation for User Story 2

- [x] T014 [US2] Extraire de packages/core/src/components/cr-menu/cr-menu.tsx, sans changer son rendu ni son API :
  - `onMenuKeyDown` passe par `menuKey` (T006) ;
  - packages/core/src/utils/menu-view.tsx : `MenuPanel` (le `PopupPanel` `part="menu"`, la liste `role="menu"` nommée par `aria-labelledby` ou `aria-label`, les actions `role="menuitem"` avec `id`, `part="item"`, `tabindex="-1"`, `--i`, `aria-disabled`, `data-active`, survol et clic).

  `cr-menu` garde son bouton, son slot `trigger` et l'avatar. Relancer T012 : tout passe, aucune capture ne change.
- [x] T015 [US2] Créer packages/core/src/components/cr-context-menu/ (tsx ; styles de `cr-menu` et CSS de fenêtre partagés dans `styleUrls`, plus un CSS propre pour `:host` et `::slotted(option)`), selon data-model.md et research R5 à R7 :
  - **API** :
    - `label`, `animation` et `crSelect` (`{ value, origin }`) ;
    - état `open` (`setStates`) ;
    - actions lues par `:scope > option`, suivies par `watchOptions` ;
  - **ouverture** :
    - `contextmenu` (hors champ de saisie, s'il n'est pas déjà annulé) au point ;
    - `keydown` `ContextMenu` ou Maj+F10 contre l'élément d'origine ;
    - un `contextmenu` arrivé moins de 500 ms après une ouverture est seulement annulé ;
  - **élément d'origine** : tiré de `composedPath()` (R7) ;
  - **ancre** : un objet de `getBoundingClientRect()` (point ou élément) ; `createPopup` reçoit le panneau comme `host` ;
  - **fermeture** :
    - un écouteur `scroll` en capture sur la fenêtre, le temps de l'ouverture ;
    - après un choix ou Échap, le focus revient à `origin` ;
  - **avertissement** en console si la zone n'a aucun élément focalisable au premier rendu ;
  - **CSS** : `:host { display: block; -webkit-touch-callout: none }` et `::slotted(option) { display: none }`.
- [x] T016 [US2] Ajouter `CrContextMenu` à components.ts. Puis :
  - build, context-menu.spec.ts, et T012 de nouveau ;
  - le cadre « menu contextuel » dans captures/tools.tsx, et son ouverture par clic droit dans tests/visual/overlays.spec.ts, avec ses images ;
  - le seuil.

**Checkpoint** : US2 livrable ; un seul menu pour toute une liste, à la souris et au clavier.

---

## Phase 5: User Story 3 - Le menu contextuel au toucher (Priority: P3)

**Goal** : l'appui long d'une demi-seconde, annulé par un glissement.

**Independent Test** : quickstart.md, étape 4.

### Tests for User Story 3

- [x] T017 [US3] Ajouter à playground/next/tests/context-menu.spec.ts un `test.describe` en contexte tactile (`hasTouch: true`), avec les événements tactiles envoyés par CDP (`Input.dispatchTouchEvent`) :
  - **appui tenu 600 ms** sur la ligne 3 : le menu s'ouvre au doigt ; au relâchement, aucune ligne n'est activée (statut de clic inchangé), aucune sélection (`getSelection().toString()` vide), un seul menu ouvert ;
  - **appui de 200 ms** : la ligne est activée, aucun menu ;
  - **glissement** de 40 px pendant l'appui : aucun menu, 20 essais sur 20 (SC-005) ;
  - **les 7 lignes du tableau des touches** après une ouverture au doigt (SC-003, quatrième geste).

  Le voir échouer.

### Implementation for User Story 3

- [x] T018 [US3] Dans cr-context-menu, ajouter l'appui long (research R6) :
  - `pointerdown` d'un pointeur `touch` lance un minuteur de 500 ms ;
  - `pointermove` au-delà de 10 px, `pointerup` et `pointercancel` l'annulent ;
  - à l'échéance : ouverture au point, sélection vidée, le `click` suivant absorbé (écouteur en capture, une fois) ;
  - le `contextmenu` qui suit est seulement annulé.

  Si le fichier dépasse 199 lignes, sortir les gestes dans packages/core/src/utils/context-gestures.ts. Lancer context-menu.spec.ts.

**Checkpoint** : US3 livrable ; les quatre gestes ouvrent le même menu.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T019 Créer playground/next/tests/tools-a11y.spec.ts : axe sans violation sur `/outils` dans les deux thèmes (FR-017, SC-004) :
  - barres horizontale et verticale, au repos et avec un contrôle focalisé ;
  - menu contextuel fermé et ouvert.
- [x] T020 [P] Doc : pages docs/content/docs/composants/barre-d-outils et menu-contextuel (.mdx et .fr.mdx), dans les rubriques de meta.json et meta.fr.json (FR-015).
  - Démos dans docs/demos/ et docs/demos/en/, et `ApiReference` de chaque balise.
  - Un tableau des touches par page.
  - La page de la barre conseille de placer en dernier un contrôle qui utilise les flèches de l'axe.
  - La page du menu contextuel rappelle que ses actions doivent aussi être atteignables par un bouton ou un menu visible.
- [x] T021 [P] Vérifier `pnpm check:lines`, `node packages/core/scripts/sizes.mjs` et `pnpm check:changesets`. Relire le diff : aucun nom d'employeur, aucune mention d'outil.
- [x] T022 Dérouler quickstart.md de bout en bout, une suite lourde à la fois :
  - Vitest ;
  - captures (images d'avant inchangées, ou écart expliqué) ;
  - toute la suite e2e ;
  - build de la doc, pages vérifiées en français et en anglais.
- [x] T023 [P] Passer la ligne 015 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **Contrôles de la barre** : seuls les enfants interactifs comptent (`cr-*` sauf `cr-divider`, boutons, liens, champs, éléments avec `tabindex`). Le `span` « Favori » du playground reste dans la barre sans être un arrêt.
- **Focus d'un contrôle composé** : `delegatesFocus` donne le focus au premier élément focalisable, pas à l'arrêt interne (`tabindex="0"`). `focusControl` vise donc d'abord cet arrêt : dans la barre, le contrôle segmenté reprend son choix coché, pas « Jour ».
- **Import `Element` de Stencil** : il masquait le type DOM `Element` dans le composant. `isControl`, `isDisabled` et `isTyping` vivent donc dans `utils/toolbar.ts`.
- **`readOptions(host, selector)`** : le menu contextuel ne lit que ses propres `<option>` (`:scope > option`), pas celles d'une zone imbriquée.
- **Touches traitées** : le menu contextuel arrête leur propagation, pour qu'une zone englobante ne les reçoive pas.
- **Défilement** : l'écouteur qui ferme le menu au défilement est posé à l'image suivante. Un défilement déjà lancé à l'ouverture (l'élément amené à l'écran juste avant le clic) ne ferme pas le menu.
- **`contextmenu` en double** : un second `contextmenu` reçu moins de 500 ms après l'ouverture est ignoré seulement si le menu est encore ouvert ; sinon il rouvrait mal juste après une fermeture.
- **Appui long** :
  - codé (T018) avant ses tests (T017) ;
  - le relâchement est annulé (`preventDefault` sur `touchend`) au lieu d'absorber le clic suivant : ni clic, ni focus déplacé, et plus de minuterie d'une seconde ;
  - les tests tactiles sont dans `context-menu-touch.spec.ts`, et le parcours des 7 lignes du tableau des touches dans `context-menu-keys.ts`, partagé par les quatre gestes (limite de 200 lignes).
- **Recherche par lettres** : deux lettres tapées à moins de 500 ms forment une seule recherche, comme dans `cr-menu` ; le test attend entre « d » et « s ».
- **« Réduire les animations »** : le menu contextuel garde le simple fondu de `cr-menu`. Le test vérifie qu'il n'y a que `cr-fade-in`, pas l'absence d'animation.
- **`icon-button.spec.ts`** : la barre « Mise en forme » formant un seul arrêt, le test de l'infobulle passe de Gras à Italique par la flèche droite au lieu de Tab.
- **Accueil de la doc** : le bouton « J'aime » reste hors de la barre, aligné à droite comme avant.
- **Référence du menu (T012)** : lancée avant l'extraction sur l'ancien build. Après, `menu.spec.ts`, toute la suite e2e (815 tests) et toutes les captures passent ; aucune image existante ne change.
- **Revue visuelle de la doc** : les pages se construisent, mais n'ont pas été relues à l'écran.
- **Commits** : regroupés en trois, au lieu d'un par histoire.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 et T002 indépendants.
- **Foundational (Phase 2)** : T003 puis T004 ; T005 puis T006 ; T007 indépendant. Bloque toutes les stories.
- **US1 (P1)** dépend de T004 et T007.
- **US2 (P2)** dépend de T002, T006 et T007 ; T012 avant T014 ; indépendante de l'US1.
- **US3 (P3)** dépend de l'US2 (même composant).
- **Polish (Phase 6)** : après les stories retenues.

### Within Each User Story

- Écrire le test d'abord et le voir échouer. La page `/outils` importe les deux composants : le playground ne se construit qu'une fois leurs enveloppes présentes. Une enveloppe vide peut servir pour voir les tests échouer.
- Construire core (deux fois pour un nouveau composant), react, puis le playground (mode compile en local), avant les e2e et les captures.
- Captures existantes sans régénération après chaque phase ; seules les nouvelles sont ajoutées, relues une à une.

### Parallel Opportunities

- Phase 1 : T001 et T002.
- Phase 2 : T003, T005 et T007.
- US1 et l'extraction de l'US2 (T012 à T014) en parallèle : fichiers différents.
- Phase 6 : T020 et T021.

---

## Parallel Example: User Story 1 pendant l'extraction de l'US2

```bash
Task: "T009 [US1] packages/core/src/components/cr-toolbar/"
Task: "T014 [US2] utils/menu-view.tsx et cr-menu.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : changeset, ancre élargie, logique pure, page `/outils`.
2. Phase 3 : US1. Arrêt pour valider : la barre en 2 appuis sur Tab, et les 4 barres de la doc migrées.

### Incremental Delivery

- Une seule branche, une PR.
- Un commit par phase quand les fichiers le permettent. Les enveloppes React, les seuils, `components.d.ts` (généré) et le cadre des captures servent aux deux composants : comme en spec 014, ils peuvent regrouper US1 et US2 dans un même commit, ce qui se note dans les écarts.

### Notes

- **Machine** :
  - une seule suite lourde à la fois, conteneur des captures compris, après vérification de `pgrep` en ignorant les boucles d'attente ;
  - Vitest `--maxWorkers=2`, Playwright `--workers=2` ;
  - serveurs Next avec `NODE_OPTIONS=--max-old-space-size=2048`, arrêtés par leur numéro de processus.
- **Config locale** : `-c pw-3170.config.ts --project=e2e`.
- **Captures** : jamais `visual:update` sur toute la suite. Les nouvelles images s'écrivent avec `--update-snapshots=missing`, et une image d'avant ne se régénère que par `-g`, après explication.
- **Navigateurs** : seul Chromium est testé ; l'appui long ne l'est que par CDP.
- **Fichiers à ne jamais commiter** : `docs/AGENTS.md` et `playground/next/AGENTS.md`.
