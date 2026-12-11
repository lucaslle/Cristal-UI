# Tasks: Composants d'affichage de données

**Input**: Design documents from `/specs/016-composants-donnees/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/composants-donnees.md, quickstart.md

**Tests**: inclus.
- La spec mesure ce qui doit l'être : l'évolution comprise sans couleur (SC-002), l'arbre au clavier seul (SC-003), aucun défilement horizontal à 375 px (SC-004) et zéro violation d'accessibilité (SC-005).
- Le principe V impose un test unitaire pour la logique pure.

**Organization** :
- une phase par user story, dans l'ordre de priorité de la spec ;
- chaque phase livre un composant entier (logique, composant, enveloppe, capture, seuil, changeset), vérifiable et retirable seul (SC-007).

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US4).

## Path Conventions

- **Composants** : `packages/core/src/components/cr-{stat,description-list,description-item,tree,tree-item,timeline,timeline-item}/`.
- **Utilitaires** : `packages/core/src/utils/{stat,tree,timeline,slot-items}.ts`, `messages-data-{en,fr}.ts`.
- **Tests** :
  - unitaires dans `packages/core/test/` (Vitest, `--maxWorkers=2`) ;
  - e2e dans `playground/next/tests/` (`-c pw-3170.config.ts --project=e2e --workers=2`) ;
  - captures : `sh scripts/visual.sh` depuis `playground/next`, avec `--update-snapshots=missing` pour les seules nouvelles images.
- **Playground** :
  - page `playground/next/app/donnees/`, une section par composant dans son propre fichier ;
  - captures dans `playground/next/app/captures/data.tsx`, ajouté à la fin de `page.tsx`.
- **Doc** : `docs/content/docs/composants/`, démos dans `docs/demos/` et `docs/demos/en/`.

Règles pour toutes les tâches :
- **Chaque composant nouveau** :
  - JSDoc en français (slots, zones, propriétés, événements) ;
  - `@AttachInternals` et `setStates` s'il a des états (spec 008) ;
  - variables publiques lues avec repli et documentées par `@prop` (spec 007) ;
  - tokens pour couleurs, tailles, espacements et durées ;
  - ajout à `packages/react/src/components.ts` ;
  - une page de doc avec `<ApiReference tag>`, que le générateur exige ;
  - aucun sélecteur `:scope` (rendu serveur, PR #70) : enfants lus par `el.children` ou `inSlot`.
- Rien ne bouge avec « réduire les animations ».
- Captures existantes sans régénération ; nouveaux cadres à la fin de la page des captures.
- Chaque fichier sous 200 lignes.
- Avant chaque push : `npx tsc --noEmit -p playground/next` (le mode compile ne contrôle pas les types).

---

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 [P] Créer les quatre changesets `minor` (`@cristal-ui/core`, `@cristal-ui/react`) au format bilingue : .changeset/chiffre-cle.md, liste-libelles-valeurs.md, arborescence.md, frise-chronologique.md.
- [x] T002 [P] Créer packages/core/src/utils/messages-data-en.ts et messages-data-fr.ts (research R11), étalés dans `en` et `fr` :
  - `notProvided`, `treeEmpty`, `timelineEmpty` ;
  - `changeUp(percent, period?)`, `changeDown(percent, period?)`, `changeSteady(period?)`.

  `Messages` reste `typeof en`. Build sans erreur.
- [x] T003 [P] Ajouter `iconArrowUp` et `iconArrowDown` à packages/core/src/icons/paths.ts, dans le style des flèches gauche et droite.

---

## Phase 2: Foundational (Blocking Prerequisites)

**⚠️ CRITICAL** : la page `/donnees` et `slotItems` servent à plusieurs histoires.

- [x] T004 Créer packages/core/src/utils/slot-items.ts : `slotItems(host, tag)` renvoie les enfants directs du nom de balise donné (`el.children`, sans `:scope`) et leur donne `slot="item-i"`, comme `cr-breadcrumb`.
- [x] T005 Créer playground/next/app/donnees/page.tsx, qui importe une section par composant. Chaque section est ajoutée par son histoire, avec des `data-testid` ; la page commence vide de sections.

---

## Phase 3: User Story 1 - Un chiffre clé lisible d'un coup d'œil (Priority: P1) 🎯 MVP

**Goal** : une carte de chiffre clé complète écrite avec un seul composant (SC-001), avec une évolution comprise sans la couleur (SC-002).

**Independent Test** : une rangée de 4 cartes (hausse favorable, hausse défavorable, stable, sans courbe), plus une carte en chargement et une en erreur.

- [x] T006 [P] [US1] Créer packages/core/test/stat.test.ts :
  - `changeTone(change, inverse)` : `up`/`good`, `up`/`bad` avec `inverse`, `down`/`bad`, `down`/`good` avec `inverse`, `steady`/`neutral` pour 0 ;
  - `changeText(change, period, locale)` :
    - « +12 % » et « en hausse de 12 % par rapport au mois dernier » en `fr-FR` ;
    - « +12% » et « up 12% compared to last month » en `en-US` ;
    - « −3,5 % » et « en baisse de 3,5 % » ;
    - « 0 % » et « stable » ;
    - période absente : la phrase s'arrête au pourcentage.
- [x] T007 [US1] Créer packages/core/src/utils/stat.ts (data-model.md) ; faire passer T006.
- [x] T008 [US1] Créer playground/next/app/donnees/stats.tsx :
  - **Rangée** `stats` de 4 cartes :
    - « Chiffre d'affaires » : 48230 €, +12 %, avec courbe ;
    - « Retours » : +12 %, `inverse` ;
    - « Paniers » : 0 % ;
    - « Visites » : sans `values`.
  - **Bouton** `stat-bump`, qui change la valeur de la première carte.
  - **Cartes d'état** : `stat-loading` (avec un bouton `stat-ready` qui la passe à prête) et `stat-error`.
  - **Carte anglaise** : `stat-en`, en `lang="en"`.
- [x] T009 [US1] Créer playground/next/tests/stat.spec.ts sur `/donnees` :
  - **Ordre** : libellé, valeur, évolution, courbe ; les valeurs des 4 cartes sont à la même hauteur (à 1 px près).
  - **Évolution** :
    - flèche et signe dans les 3 cartes qui en ont, couleurs succès et alerte opposées entre la 1ʳᵉ et la 2ᵉ ;
    - pas de flèche et couleur neutre pour 0 ;
    - pas de zone d'évolution sans `change`, pas de courbe sans `values`.
  - **Texte lu** : « Chiffre d'affaires », la valeur, « en hausse de 12 % par rapport au mois dernier », en français et en anglais (`stat-en`).
  - **Animation** : `stat-bump` anime la valeur ; avec `reducedMotion: 'reduce'`, aucune animation de mouvement.
  - **Chargement** : même hauteur de carte avant et après `stat-ready`, `aria-busy` pendant le chargement.
  - **Erreur** : le message remplace valeur, évolution et courbe.
  - **Valeur longue** : pas de débordement de la carte à 375 px.
  - **Avertissement** : sans `label`, un avertissement s'affiche en console.
- [x] T010 [US1] Créer packages/core/src/components/cr-stat/ (tsx, css), selon data-model.md et research R3, R9, R10 ; faire passer T009.
  - Couleurs de l'évolution calculées comme le texte des pastilles (`--cr-text-lightness-min/max`).
  - Zones (parts) `card`, `label`, `value`, `change`, `sparkline`.
- [x] T011 [US1] Ajouter `CrStat` à components.ts. Puis :
  - un cadre `cr-stat` (carte complète et carte `inverse`) dans playground/next/app/captures/data.tsx, ajouté à la fin de captures/page.tsx ;
  - `--update-snapshots=missing`, images relues ;
  - un seuil de poids (`sizes.mjs --update`).

**Checkpoint** : le chiffre clé est livrable seul.

---

## Phase 4: User Story 2 - Une liste libellés/valeurs (Priority: P2)

**Goal** : une fiche annoncée comme une liste de descriptions, en deux colonnes ou empilée selon son conteneur (FR-007 à FR-010).

**Independent Test** : une fiche de 6 paires, dont une valeur vide et une pastille, dans un conteneur de 1200 px puis de 375 px.

- [x] T012 [US2] Créer playground/next/app/donnees/descriptions.tsx :
  - **Fiche** `descriptions` de 6 paires dans un conteneur `descriptions-box` dont la largeur se règle par un bouton (1200 px ou 375 px) :
    - Client, Date, Statut (avec une `CrBadge`), Total ;
    - Note interne, vide ;
    - un libellé très long.
  - **Fiche anglaise** : `descriptions-en`.
- [x] T013 [US2] Créer playground/next/tests/description-list.spec.ts :
  - **Conteneur à 1200 px** : libellés en colonne, valeurs alignées ligne à ligne.
  - **Conteneur à 375 px** : chaque libellé au-dessus de sa valeur, `scrollWidth` égal à `clientWidth` (SC-004).
  - **Arbre d'accessibilité** : une liste de descriptions, 6 termes, chaque valeur après son libellé.
  - **Valeur vide** : tiret visible ; « non renseigné » et « not provided » lus.
  - **Pastille** : même aspect que hors de la liste (taille et couleur calculées).
  - **Libellé long** : il passe à la ligne sans pousser les valeurs hors du conteneur.
  - **Paire ajoutée par le code** : elle apparaît à sa place.
- [x] T014 [US2] Créer packages/core/src/components/cr-description-list/ et cr-description-item/, selon data-model.md et research R4, R12 ; faire passer T013.
- [x] T015 [US2] Ajouter `CrDescriptionList` et `CrDescriptionItem` à components.ts. Puis :
  - un cadre de capture, à la fin de data.tsx ;
  - les seuils de poids.
- [x] T016 [US2] Passer docs/demos/weather-card.tsx et docs/demos/en/weather-card.tsx à `CrDescriptionList` (SC-006), sans style en ligne pour la liste ; aspect vérifié dans la doc construite.

**Checkpoint** : la liste libellés/valeurs est livrable seule.

---

## Phase 5: User Story 3 - Une arborescence au clavier, avec sélection (Priority: P3)

**Goal** : le modèle APG « Tree View » complet, en sélection simple et multiple, rendu dès le serveur (FR-011 à FR-016, SC-003).

**Independent Test** : un arbre de 3 niveaux et 15 nœuds, avec une branche désactivée, en sélection simple puis multiple.

- [x] T017 [P] [US3] Créer packages/core/test/tree.test.ts, sur un arbre de 3 niveaux :
  - **`visibleNodes`** : niveaux, positions et tailles de fratrie.
  - **`treeKey`** :
    - flèches bas et haut, Début, Fin ;
    - flèche droite sur une branche fermée, ouverte, et sur une feuille ;
    - flèche gauche sur une branche ouverte, sur un enfant, et à la racine ;
    - lettres (deux lettres rapprochées forment une recherche) ;
    - `*`, Entrée, Espace ;
    - nœud désactivé atteint.
  - **`treeCheck` et `checkState`** :
    - une branche cochée coche ses descendants actifs, mais pas le désactivé ;
    - parent `mixed` puis `true` ;
    - décocher une feuille rend le parent `mixed`.
- [x] T018 [US3] Créer packages/core/src/utils/tree.ts (`readTree`, `visibleNodes`, `treeKey`, `treeCheck`, `checkState`) ; faire passer T017.
- [x] T019 [US3] Créer playground/next/app/donnees/trees.tsx :
  - **Arbre simple** `tree` « Catégories » de 15 nœuds sur 3 niveaux, « Informatique » ouverte, une branche désactivée.
  - **Champs** `tree-before` et `tree-after`, autour de l'arbre simple.
  - **Sorties** : `tree-value` (dernier `crChange`), plus le bouton `tree-set`, qui change `value` par le code.
  - **Arbre multiple** `tree-multiple`.
  - **Arbre vide** `tree-empty`.
  - **Gros arbre** `tree-large` : 500 nœuds générés, dont une branche de 100 enfants.
- [x] T020 [US3] Créer playground/next/tests/tree.spec.ts :
  - **Entrée et sortie** : Tab depuis `tree-before` arrive sur le premier nœud ; Tab encore va à `tree-after`. Avec une sélection, Tab arrive sur le nœud sélectionné.
  - **Touches** : chaque ligne du tableau des touches (contracts/composants-donnees.md).
  - **Clavier seul** : atteindre et sélectionner « Portables » (niveau 3), `tree-value` affiche sa valeur (SC-003).
  - **Annonces** :
    - `aria-level`, `aria-setsize`, `aria-posinset` et `aria-expanded` sur chaque nœud visible ;
    - un seul `aria-selected="true"`.
  - **Focus dans une branche refermée** : avec le focus sur un enfant, flèche gauche puis gauche ramène le focus sur la branche, qui se ferme.
  - **Désactivé** : atteint aux flèches, Entrée sans effet.
  - **Sélection par le code** : `tree-set` change la sélection sans changer `tree-value`.
  - **Arbre vide** : « Aucun élément ».
  - **Avertissement** : sans `label`, un avertissement s'affiche en console.
- [x] T021 [US3] Créer playground/next/tests/tree-select.spec.ts :
  - **Multiple** :
    - Espace sur « Ordinateurs » coche ses enfants actifs, pas le désactivé ;
    - « Informatique » passe à `aria-checked="mixed"` ;
    - `crChange` donne toutes les valeurs ;
    - décocher rend l'état d'avant.
  - **Clic** : sélectionne ou coche ; un clic sur le chevron ouvre sans sélectionner.
  - **500 nœuds** : ouvrir la branche de 100 enfants prend moins de 100 ms entre la touche et l'image suivante (mesure dans la page, `performance.now()`).
  - **Rendu serveur**, `test.use({ javaScriptEnabled: false })` comme dans segmented.spec.ts, sur une section rendue par `@cristal-ui/react/ssr` comme la page `/` : les nœuds des branches `expanded` sont dans le HTML.
- [x] T022 [US3] Créer packages/core/src/components/cr-tree/ (tsx, vue en tsx séparé si besoin, css) et cr-tree-item/ (données seules, `expanded` et `disabled` reflétés), selon data-model.md et research R5 à R7 ; faire passer T020 et T021.
- [x] T023 [US3] Ajouter `CrTree` et `CrTreeItem` à components.ts. Puis :
  - un cadre de capture (arbre multiple avec une branche `mixed`) ;
  - les seuils de poids.

**Checkpoint** : l'arborescence est livrable seule.

---

## Phase 6: User Story 4 - Une frise chronologique (Priority: P4)

**Goal** : un historique daté, annoncé comme une liste ordonnée, avec des états lisibles sans couleur (FR-017 à FR-019).

**Independent Test** : une frise de 5 événements avec dates, textes et états (dont un en erreur), en français et en anglais.

- [x] T024 [P] [US4] Créer packages/core/test/timeline.test.ts pour `formatEventDate(date, locale)` :
  - `2026-12-03` donne « 3 décembre 2026 » et « December 3, 2026 », y compris avec `TZ=America/New_York` (fixé par `process.env.TZ` avant le calcul, ou par `timeZone` en paramètre testable) ;
  - une date avec heure donne la date et l'heure ;
  - une chaîne illisible est rendue telle quelle.
- [x] T025 [US4] Créer packages/core/src/utils/timeline.ts ; faire passer T024.
- [x] T026 [US4] Créer playground/next/app/donnees/timelines.tsx :
  - **Frise** `timeline` de 5 événements :
    - commande passée, paiement accepté (`success`), expédiée (`info`) ;
    - livraison échouée (`danger`, avec texte) ;
    - un événement avec `dateText` « Hier ».
  - **Frise anglaise** : `timeline-en`.
  - **Frise vide** : `timeline-empty`.
- [x] T027 [US4] Créer playground/next/tests/timeline.spec.ts :
  - **Structure** : une liste ordonnée de 5 éléments, dans l'ordre écrit.
  - **Dates** :
    - `datetime` égal à la date fournie ; affichage en français et en anglais ;
    - pas de jour décalé avec `timezoneId: 'America/New_York'` ;
    - `dateText` affiché, `datetime` gardé.
  - **États** : icône et couleur pour l'erreur, « Erreur : » et « Error: » lus ; `neutral` sans préfixe.
  - **Frise vide** : « Aucun événement ».
  - **Texte avec un lien** : le lien garde son comportement.
- [x] T028 [US4] Créer packages/core/src/components/cr-timeline/ et cr-timeline-item/, selon data-model.md et research R4, R8 ; faire passer T027.
- [x] T029 [US4] Ajouter `CrTimeline` et `CrTimelineItem` à components.ts. Puis :
  - un cadre de capture ;
  - les seuils de poids.

**Checkpoint** : la frise est livrable seule.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [x] T030 Créer playground/next/tests/data-a11y.spec.ts : axe sans violation sur `/donnees` dans les deux thèmes (FR-022, SC-005), avec :
  - les cartes prêtes, en chargement et en erreur ;
  - la liste large et étroite ;
  - l'arbre simple avec un nœud focalisé, l'arbre multiple avec une branche `mixed` ;
  - la frise.
- [x] T031 [P] Doc : pages docs/content/docs/composants/chiffre-cle, liste-libelles-valeurs, arborescence et frise-chronologique (.mdx et .fr.mdx), dans les rubriques de meta.json et meta.fr.json (FR-020).
  - Démos dans docs/demos/ et docs/demos/en/, et `ApiReference` de chaque balise.
  - **Chiffre clé** : `inverse`, chargement, erreur, et la devise placée avant la valeur, non couverte.
  - **Liste** : le seuil de 30rem du conteneur.
  - **Arbre** : un tableau des touches, et la sélection multiple.
  - **Frise** : `date` et `dateText`.
- [x] T032 [P] Vérifier :
  - `pnpm check:lines`, `node packages/core/scripts/sizes.mjs`, `pnpm check:changesets` ;
  - `npx tsc --noEmit -p playground/next` ;
  - le diff : aucun nom d'employeur, aucune mention d'outil.
- [x] T033 Dérouler quickstart.md de bout en bout, une suite lourde à la fois :
  - Vitest ;
  - captures (images d'avant inchangées) ;
  - toute la suite e2e ;
  - build de la doc, pages vérifiées en français et en anglais.
- [x] T034 [P] Passer la ligne 016 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

## Écarts constatés pendant l'implémentation

- **Messages des composants de données** (R11) : lus par `tData(el)` (utils/i18n-data.ts) au lieu d'être étalés dans `en` et `fr`. Étalés, ils faisaient passer `cr-date-picker` 39 octets au-dessus de son seuil de poids, comme tout composant qui lit `t()`.
- **Ordre test puis code** : les tests de logique pure (T006, T017, T024) ont échoué avant leur module. Les tests e2e ont été écrits avec leur composant, puis passés.
- **Jeu d'icônes public** : `iconArrowUp` et `iconArrowDown` (T003) sont aussi exportées en React (`CrIconArrowUp`, `CrIconArrowDown`). La page Icônes passe de 40 à 42.
- **Cadres de capture** : dans playground/next/app/captures/data-display.tsx (`DataDisplay`) et non data.tsx, qui existait déjà pour le tableau.
  - Placés avant `<Tools />` : le menu contextuel ouvert reste en bas de page, et s'ouvre toujours vers le haut.
  - La page est en `flex-wrap` : tout cadre ajouté déplace les voisins visibles autour du menu. Ses deux références `cr-context-menu--ouvert` ont été régénérées, le menu lui-même inchangé.
  - `cr-description-item`, `cr-tree-item` et `cr-timeline-item` rejoignent `PARTS` (tests/visual/capture.ts) : dessinés dans le cadre de leur parent.
- **Liste en largeur étroite** : le bouton du playground bascule le conteneur entre 100 % et 375 px, au lieu de 1200 px et 375 px.
- **Carte météo** (T016) : les détails passent à la liste, empilés, libellés en couleur atténuée. Nouveau rendu non relu à l'œil dans la doc.
- **Arbre** :
  - une branche désactivée désactive tout ce qu'elle contient ;
  - entrée au Tab : le nœud sélectionné visible, sinon le dernier actif, sinon le premier ; dans l'arbre, l'arrêt suit le nœud actif ;
  - les lignes sont dessinées dans utils/tree-view.tsx (limite de 200 lignes).
- **tokens-shapes.spec.ts** : les `cr-tree-item` n'ont aucun style calculé (lus sans slot), leur valeur vide est ignorée.
- **Doc** : build passé (220 pages), pages non relues à l'œil en français et en anglais.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1** : aucune dépendance.
- **Phase 2** : après T002 (les textes servent à la liste, à l'arbre et à la frise).
- **US1 à US4** : après la phase 2. Elles sont indépendantes entre elles ; l'ordre de priorité sert au MVP.
- **Phase 7** : après les histoires livrées.

### Within Each User Story

- Écrire le test d'abord et le voir échouer. La page `/donnees` n'importe la section d'une histoire qu'avec elle, pour que le playground se construise à chaque étape.
- Construire core (deux fois pour un nouveau composant), react, puis le playground (mode compile en local, et `tsc --noEmit`), avant les e2e et les captures.
- Captures existantes sans régénération après chaque phase ; seules les nouvelles sont ajoutées, relues une à une.

### Parallel Opportunities

- Phase 1 : T001, T002 et T003.
- Tests unitaires : T006, T017 et T024 dès la phase 2.
- US1 à US4 : fichiers différents, sauf components.ts, size-limits.json, data.tsx et la page `/donnees`, modifiés en fin de phase.
- Phase 7 : T031 et T032.

---

## Parallel Example: logique pure des quatre histoires

```bash
Task: "T006 [US1] packages/core/test/stat.test.ts"
Task: "T017 [US3] packages/core/test/tree.test.ts"
Task: "T024 [US4] packages/core/test/timeline.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : changesets, textes, flèches, `slotItems`, page `/donnees`.
2. Phase 3 : US1. Arrêt pour valider : une rangée de 4 cartes alignées, l'évolution lue en phrase.

### Incremental Delivery

- Une seule branche, une PR, un changeset par composant (research R2).
- Un commit par histoire : chacune se retire en annulant son commit. Les fichiers partagés (components.ts, size-limits.json, components.d.ts généré, data.tsx, page `/donnees`) prennent dans chaque commit la part de son histoire.
