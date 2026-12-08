# Tasks: Composants de texte et de structure

**Input**: Design documents from `/specs/014-composants-texte-structure/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/composants-texte.md, quickstart.md

**Tests**: inclus. La spec mesure l'accessibilité (FR-018, SC-004), le signalement du nouvel onglet (SC-001), les 36 combinaisons de titre (SC-003) et l'absence de régression de l'accordéon (SC-006). Le principe V impose un test unitaire pour la logique pure.

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US4).

## Path Conventions

- Composants : `packages/core/src/components/cr-{link,heading,text,collapsible,divider}/` ; utilitaires `packages/core/src/utils/{heading.ts,collapse.ts,collapse-view.tsx}` ; textes `utils/messages-{fr,en}.ts`.
- Tokens : `packages/tokens/src/font.json`.
- Tests :
  - unitaires dans `packages/core/test/` (Vitest, `--maxWorkers=2`) ;
  - e2e dans `playground/next/tests/` (`-c pw-3170.config.ts --project=e2e --workers=2`) ;
  - captures : `pnpm --filter playground-next visual`, `-g` sur les seules nouvelles.
- Playground : `playground/next/app/texte/page.tsx` ; captures dans `playground/next/app/captures/` (nouveau fichier `text.tsx`, ajouté à la fin de `page.tsx`).
- Doc : `docs/content/docs/composants/`, démos dans `docs/demos/` et `docs/demos/en/`.

Règles pour toutes les tâches :
- **Chaque composant nouveau** :
  - JSDoc en français (slots, zones, propriétés, événements) ;
  - `@AttachInternals` et `setStates` s'il a des états (spec 008) ;
  - variables publiques lues avec repli et documentées par `@prop` (spec 007) ;
  - tokens pour couleurs, tailles, espacements et durées ;
  - ajout à `packages/react/src/components.ts` (`withAttributes`), et une page de doc avec `<ApiReference tag>`, que le générateur exige.
- Rien ne bouge avec « réduire les animations ».
- Captures existantes sans régénération ; chaque fichier sous 200 lignes.

---

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 [P] Créer .changeset/composants-texte-structure.md au format bilingue (README, section « Changesets ») : `minor` pour `@cristal-ui/tokens`, `@cristal-ui/core` et `@cristal-ui/react` ; cinq composants et six tailles de titre.
- [x] T002 [P] Ajouter à packages/tokens/src/font.json les tailles de titre de data-model.md : `font.size.heading-1` 32px, `heading-2` 24px, `heading-3` `{font.size.xl}`, `heading-4` 18px, `heading-5` `{font.size.l}`, `heading-6` `{font.size.m}`. Construire les tokens et vérifier `--cr-font-size-heading-1` à `-6` dans build/tokens.css, sans changement des autres variables.
- [x] T003 [P] Ajouter `newTab` à packages/core/src/utils/messages-fr.ts (« (s'ouvre dans un nouvel onglet) ») et messages-en.ts (« (opens in a new tab) »).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose** : la logique pure du titre et la page de démonstration.

- [x] T004 [P] Créer packages/core/test/heading.test.ts pour utils/heading.ts :
  - `headingLevel(value)` : « Entier de 1 à 6 ; toute autre valeur vaut 2 » (0, 7, 2.5, `NaN`, `undefined`, « 3 ») ;
  - `headingSize(level, size)` : « absent ou inconnu → la taille du niveau » ; les 36 combinaisons de niveau et de taille valides gardent leur taille (SC-003).

  Le voir échouer.
- [x] T005 Créer packages/core/src/utils/heading.ts (`headingLevel`, `headingSize`) ; faire passer T004.
- [x] T006 Créer playground/next/app/texte/page.tsx (sections sous 200 lignes chacune), avec des `data-testid` :
  - un paragraphe avec un lien interne et un lien externe, un lien `target="_blank"` sans `external`, un lien sans `href`, un lien coupé sur deux lignes dans une colonne étroite ;
  - une partie `lang="en"` avec un lien externe ;
  - un titre de niveau 1, des titres de niveau 2 et 3 de tailles différentes de leur niveau, un paragraphe normal et un paragraphe `muted` ;
  - un titre de niveau 2 « Commande », suivi d'un bloc « Options avancées » (`headingLevel={3}`), d'un bloc ouvert au chargement, d'un bloc désactivé et d'un bloc dans un `CrAccordion` d'une section ;
  - une carte coupée par un séparateur horizontal, une ligne de boutons coupée par un séparateur vertical, et un séparateur vertical dans un conteneur sans hauteur ;
  - un statut qui affiche le dernier `crToggle`.

  Avant les composants, la page affiche les éléments non définis sans erreur.

---

## Phase 3: User Story 1 - Un lien dans le texte, externe signalé (Priority: P1) 🎯 MVP

**Goal** : `cr-link`, vrai lien à la taille du texte, nouvel onglet signalé à l'œil et au lecteur d'écran.

**Independent Test** : quickstart.md, étape 2.

### Tests for User Story 1

- [x] T007 [US1] Créer playground/next/tests/link.spec.ts sur `/texte` :
  - **dans la phrase** : rôle `link` ; `font-size` et `line-height` calculés égaux à ceux du paragraphe ; `text-decoration-line` `underline` ; le survol change le soulignement ;
  - **lien externe** : nom accessible terminé par « (s'ouvre dans un nouvel onglet) » ; « (opens in a new tab) » dans la partie `lang="en"` ; `target="_blank"` et `rel="noopener noreferrer"` ; une icône `part="icon"` ; le clic ouvre une nouvelle page dans le contexte ;
  - **`target="_blank"` sans `external`** : même nom et même icône ;
  - **à 320 px de large**, le haut de l'icône est sur la ligne du dernier mot (rectangles comparés) ;
  - **lien coupé**, au focus clavier : `outline-style` non nul et `box-decoration-break: clone` ;
  - **sans `href`** : aucun rôle `link`, absent de la tabulation ;
  - **lien sans texte ni `label`** : un avertissement en console ;
  - **Ctrl+clic** sur le lien interne ouvre une nouvelle page.

  Le voir échouer.

### Implementation for User Story 1

- [x] T008 [US1] Créer packages/core/src/components/cr-link/ (tsx, css), selon data-model.md et research R2 et R3 :
  - `href`, `target`, `external`, `label` ; `shadow: { delegatesFocus: true }` ; `<a part="link">` avec un slot ;
  - un nouvel onglet (`external` ou `target === '_blank'`) ajoute `rel="noopener noreferrer"`, U+2060 puis l'icône `iconExternalLink` (`part="icon"`, `aria-hidden`), et un `<span class="visually-hidden">` avec `t(el).newTab` ;
  - avec `label` : `aria-label` = `label` suivi de `newTab` s'il y a un nouvel onglet ;
  - avertissement en console si ni texte ni `label` ;
  - CSS :
    - hôte `display: inline` ; `font: inherit` ;
    - couleur `var(--cr-link-color, var(--cr-color-primary-text))`, soulignement à `0.15em`, survol `--cr-link-hover-color` et soulignement de 2 px ;
    - focus `outline` avec `box-decoration-break: clone` ;
    - icône de `0.9em`, alignée sur le texte.
- [x] T009 [US1] Ajouter `CrLink` à packages/react/src/components.ts ; build core (deux fois) et react, puis link.spec.ts ; ajouter le cadre du lien à playground/next/app/captures/text.tsx (lien interne et externe dans un paragraphe, au focus) et ses images (relire, puis `-g`) ; seuil dans size-limits.json.

**Checkpoint** : US1 livrable ; un lien de texte complet.

---

## Phase 4: User Story 2 - Titres et paragraphes (Priority: P2)

**Goal** : un titre dont le niveau et la taille se règlent séparément, un paragraphe en trois tailles et deux tons.

**Independent Test** : quickstart.md, étape 3.

### Tests for User Story 2

- [x] T010 [US2] Créer playground/next/tests/heading-text.spec.ts sur `/texte` :
  - le plan des titres lu par `page.accessibility` ou `getByRole('heading', { level })` donne les niveaux attendus ;
  - le titre de niveau 2 réglé en taille 5 fait 16 px ;
  - un niveau 3 sans taille fait 20 px ;
  - `level="9"` donne un niveau 2 ;
  - le paragraphe a la police, la taille (14 px) et l'interlignage (1,5) du thème ;
  - `muted` a la couleur `--cr-color-text-muted` ;
  - un paragraphe long dans une colonne étroite ne déborde pas (`scrollWidth <= clientWidth`) ;
  - le texte est dans le DOM léger (`textContent` de l'hôte).

  Le voir échouer.

### Implementation for User Story 2

- [x] T011 [P] [US2] Créer packages/core/src/components/cr-heading/ (tsx, css) :
  - `level` et `size` passés par `headingLevel` et `headingSize` ;
  - rend `<h{n} part="heading">` avec un slot ;
  - taille `var(--cr-font-size-heading-<size>)`, graisse `--cr-font-weight-bold`, hauteur de ligne `--cr-line-height-tight`, couleur `--cr-color-text` ;
  - marge `0 0 var(--cr-spacing-sm)` ; hôte `display: block` ; `overflow-wrap: anywhere`.
- [x] T012 [P] [US2] Créer packages/core/src/components/cr-text/ (tsx, css) :
  - `size` (`s`, `m`, `l` ; `m` par défaut) et `muted` (reflété) ;
  - rend `<p part="text">` avec un slot ; interlignage `--cr-line-height-normal` ;
  - marge basse `--cr-spacing-lg`, aucune pour `:host(:last-child)` ; `overflow-wrap: anywhere`.
- [x] T013 [US2] Ajouter `CrHeading` et `CrText` à components.ts ; build, heading-text.spec.ts ; cadres « titres » (niveaux 1 à 3, une taille différente de son niveau) et « textes » (trois tailles, `muted`) dans captures/text.tsx et leurs images ; seuils.

**Checkpoint** : US2 livrable ; titres et paragraphes sans style écrit à la main.

---

## Phase 5: User Story 3 - Un bloc repliable seul (Priority: P3)

**Goal** : `cr-collapsible`, avec le comportement de la section d'accordéon, partagé et non recopié.

**Independent Test** : quickstart.md, étape 4.

### Tests for User Story 3

- [x] T014 [US3] Avant toute modification, lancer `accordion.spec.ts` et les captures de l'accordéon (`-g accordion`) : ils passent, et servent de référence.
- [x] T015 [US3] Créer playground/next/tests/collapsible.spec.ts sur `/texte` :
  - l'en-tête « Options avancées » est un titre de niveau 3 qui contient un bouton `aria-expanded="false"` ;
  - le contenu est caché (`hidden`) et hors de la tabulation ;
  - le clic, Entrée et Espace l'ouvrent : `aria-expanded="true"`, contenu visible, statut `crToggle: true` ; puis le referment ;
  - le bloc `open` est ouvert à son premier rendu (`tests/first-render.ts`) et sans animation (`getAnimations()` vide) ;
  - le bloc `disabled` a un bouton désactivé et ne s'ouvre pas ;
  - dans l'accordéon, ouvrir le bloc ne ferme pas la section ouverte ;
  - avec `reducedMotion: 'reduce'`, aucune animation à l'ouverture.

  Le voir échouer.

### Implementation for User Story 3

- [x] T016 [US3] Extraire de packages/core/src/components/cr-accordion-item/cr-accordion-item.tsx, sans changer son rendu ni son API :
  - packages/core/src/utils/collapse.ts : `slide(panel, open, onEnd)`, l'animation de hauteur et d'opacité (300 ms, `EASE`), avec `overflow` rétabli à la fin ou à l'annulation, rien avec `reducedMotion()` ;
  - packages/core/src/utils/collapse-view.tsx : `CollapseItem` (en-tête `role="heading"` `aria-level`, bouton `#header` `part="header"` `aria-expanded` `aria-controls`, contenu avant le libellé, libellé, slot `meta`, chevron facultatif ; panneau `#panel` `part="panel"` `role="region"` `hidden`, `.content` et slot par défaut).

  `cr-accordion-item` les utilise, avec son numéro et ses variantes. Relancer T014 : tout passe, aucune capture ne change.
- [x] T017 [US3] Créer packages/core/src/components/cr-collapsible/ (tsx, et un CSS propre seulement si besoin) :
  - `styleUrls` avec `../cr-accordion-item/cr-accordion-item.css` ;
  - `label`, `open` (modifiable, reflété), `disabled` (reflété), `headingLevel` (3 par défaut, passé par `headingLevel`), `crToggle` ;
  - état `open` (`setStates`) ;
  - `CollapseItem` et `slide` de T016 ;
  - JSDoc avec slot `meta` et zones `header` et `panel`.
- [x] T018 [US3] Ajouter `CrCollapsible` à components.ts ; build, collapsible.spec.ts et accordion.spec.ts ; cadres « bloc fermé » et « bloc ouvert » dans captures/text.tsx (le bloc ouvert dans overlays.spec.ts si l'ouverture doit être déclenchée) et leurs images ; seuil.

**Checkpoint** : US3 livrable ; « Options avancées » en une balise (SC-005).

---

## Phase 6: User Story 4 - Séparer deux zones (Priority: P4)

**Goal** : `cr-divider`, horizontal ou vertical, annoncé.

**Independent Test** : quickstart.md, étape 5.

### Tests for User Story 4

- [x] T019 [P] [US4] Créer playground/next/tests/divider.spec.ts sur `/texte` :
  - rôle `separator` ; le vertical a `aria-orientation="vertical"` ;
  - l'horizontal a la largeur de la carte et des marges de 16 px ;
  - le vertical a la hauteur de la ligne de boutons ;
  - le vertical sans hauteur de conteneur fait au moins une hauteur de ligne de texte ;
  - Tab ne s'arrête jamais sur un séparateur.

  Le voir échouer.

### Implementation for User Story 4

- [x] T020 [P] [US4] Créer packages/core/src/components/cr-divider/ (tsx, css) :
  - `orientation` (`horizontal` par défaut, reflété) ; `<Host role="separator" aria-orientation>` ;
  - horizontal : `border-top: 1px solid var(--cr-divider-color, var(--cr-color-border))`, marges `var(--cr-divider-spacing, var(--cr-spacing-lg))` ;
  - vertical : `align-self: stretch`, `min-height: 1lh`, bord gauche, marges en ligne `var(--cr-divider-spacing, var(--cr-spacing-sm))`.
- [x] T021 [US4] Ajouter `CrDivider` à components.ts ; build, divider.spec.ts ; cadre « séparateurs » dans captures/text.tsx et ses images ; seuil.

**Checkpoint** : US4 livrable ; la barre d'outils de la spec 015 peut s'en servir.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [x] T022 Créer playground/next/tests/text-a11y.spec.ts : axe sans violation sur `/texte` dans les deux thèmes (FR-018, SC-004) :
  - lien au repos, au focus et externe ;
  - titres et paragraphes ;
  - bloc fermé, ouvert et désactivé ;
  - séparateurs.
- [x] T023 [P] Doc : pages docs/content/docs/composants/lien, titres-et-textes, bloc-repliable et separateur (.mdx et .fr.mdx, rubriques de meta.json et meta.fr.json).
  - Démos dans docs/demos/ et docs/demos/en/, et `ApiReference` de chaque balise.
  - La page du lien dit quand préférer `cr-button` avec `href`, et de garder `Link` de Next.js pour les liens internes sans rechargement.
  - La page du bloc dit quand préférer l'accordéon (FR-016).
- [x] T024 Migrer les démos de docs/demos/ et docs/demos/en/ (FR-017, SC-002) :
  - **`<p>` → `CrText`**, `muted` à la place d'une couleur atténuée, dans : background-gallery, date-picker-basic, file-upload-basic, number-steps, radio-group-basic, rating-basic, skip-link-basic, theme-toggle-profile, slider-basic, card-basic, accordion-panels, otp-basic, dialog-confirm, background-colors, hover-card-basic, segmented-tabs, stepper-timeline, input-error-animation, kbd-basic, number-format, otp-animations, pagination-basic, segmented-basic, weather-card, quantity-product, sparkline-basic, time-picker-basic, quantity-form, date-range-basic, switch-basic, topbar-basic, table-stock.
  - **`<h…>` → `CrHeading`** (même niveau, taille si besoin) dans : background-gallery, app-frame, card-basic, input-error-animation, otp-animations, quantity-product, weather-card.
  - **Liens de texte → `CrLink`** dans hover-card-basic et tooltip-basic. La barre latérale, le cadre d'application et le fil d'Ariane gardent leurs `<a>`.
  - **`fontSize` en ligne** retiré de : icons-gallery, background-gallery, number-steps, grid-layout-basic, number-format, grid-layout-variants, loading-loader, weather-card. Le texte passe par `CrText size` ou `CrHeading size` ; le chargeur, dessiné en `em`, prend la taille d'un `CrText size="l"` autour.

  Attendu : `grep -l fontSize docs/demos` ne renvoie rien. Relire chaque page concernée sur la doc construite.
- [x] T025 [P] Vérifier `pnpm check:lines`, `node packages/core/scripts/sizes.mjs`, `pnpm check:changesets`, et relire le diff : aucun nom d'employeur ni mention d'outil.
- [x] T026 Dérouler quickstart.md de bout en bout, une suite lourde à la fois :
  - Vitest ;
  - captures (images d'avant inchangées) ;
  - toute la suite e2e ;
  - build de la doc, pages vérifiées en français et en anglais.
- [ ] T027 [P] Passer la ligne 014 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **Tests d'abord (T004, T007, T010, T015, T019)** : les tests sont écrits avant ou avec les composants, mais ils n'ont pas été lancés avant les composants pour les voir échouer. La page `/texte` importe les cinq composants, et le playground ne se construit qu'une fois qu'ils existent tous.
- **Référence de l'accordéon (T014)** : `accordion.spec.ts` n'a pas été lancé avant l'extraction, puisque la CI de `main` était verte. Il est lancé après, avec `a11y.spec.ts` et toutes les captures existantes : tout passe et aucune image ne change.
- **`cr-accordion` modifié en une ligne** :
  - le problème : son écouteur `crToggle` prenait l'événement de tout enfant direct, si bien qu'un `cr-collapsible` placé dedans refermait la section ouverte ;
  - la correction : l'écouteur ne retient plus que ses `cr-accordion-item`, ce qui ne change rien pour les sections.
- **Chevron et « réduire les animations »** : la rotation du chevron (une transition CSS de `cr-accordion-item.css`, partagée) tournait même avec « réduire les animations ». Elle est coupée dans ce cas, pour le bloc comme pour la section d'accordéon. Aucune capture ne change.
- **Icône collée au dernier mot** : dans Chromium, U+2060 seul ne suffit pas, et l'icône passait à la ligne. Le gluon et l'icône sont donc dans un `span` en `white-space: nowrap`.
- **Lien sans `href`** : dans Chromium, `a.tabIndex` vaut 0 même sans `href`. Le test vérifie donc que Tab saute le lien.
- **Axe** : `text-a11y.spec.ts` exclut le lien vide de la page. C'est une erreur voulue, vérifiée par l'avertissement en console.
- **Captures** :
  - la page des captures est statique, donc le cadre du lien n'est pas pris au focus ; le focus est vérifié par `link.spec.ts` et par axe ;
  - le bloc ouvert est un cadre avec `open`, sans passer par `overlays.spec.ts` ;
  - les nouvelles images sont écrites avec `--update-snapshots=missing`, pour que les anciennes restent comparées.
- **Captures ouvertes de la plage de dates et de l'heure** : les nouveaux cadres allongent la page des captures. Le cadre peut alors être centré et la liste s'ouvre en dessous au lieu d'au-dessus. Le composant ne change pas, et ces quatre images seules sont régénérées (`-g`).
- **Démos (T024)** :
  - un nombre mis en avant (température, nombre de pas, indicateurs de la grille) n'est pas un titre (RGAA 9.1). Il passe en `<strong>` dans un `CrText size="l"`, donc en 16 px au lieu de 26 à 64 px ;
  - quelques marges passent de 4 ou 8 px aux 16 px de `CrText` ;
  - le chargeur prend la taille d'un `CrText size="l"` (16 px au lieu de 24 px) ;
  - les pages de la doc construite n'ont pas été relues à l'œil : seuls le build de la doc et `tsc` sont passés.
- **Commits** : trois commits au lieu d'un par story (fondations, composants, doc). Plusieurs fichiers servent aux cinq composants à la fois : `components.d.ts` (généré), les enveloppes React, les seuils de poids, le cadre des captures et la page `/texte`.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001, T002 et T003 indépendants.
- **Foundational (Phase 2)** : T004 puis T005 ; T006 indépendant. Bloque toutes les stories.
- **US1 (P1)** dépend de T003 et T006.
- **US2 (P2)** dépend de T002, T005 et T006 ; indépendante de l'US1.
- **US3 (P3)** dépend de T005 (niveau de titre) et T006 ; T014 avant T016.
- **US4 (P4)** dépend de T006 seulement.
- **Polish (Phase 7)** : après les stories retenues. T024 après l'US1 et l'US2 (les démos utilisent `CrText`, `CrHeading` et `CrLink`).

### Within Each User Story

- Écrire le test d'abord et le voir échouer.
- Construire core (deux fois pour un nouveau composant), react, puis le playground (mode compile en local), avant les e2e et les captures.
- Captures existantes sans régénération après chaque phase ; seules les nouvelles sont ajoutées, relues une à une.

### Parallel Opportunities

- Phase 1 : T001, T002 et T003.
- Phase 2 : T004 et T006.
- US2 : T011 et T012.
- US4 entière en parallèle de l'US2 ou de l'US3.
- Phase 7 : T023 et T025.

---

## Parallel Example: User Story 4 pendant User Story 2

```bash
Task: "T019 [US4] playground/next/tests/divider.spec.ts"
Task: "T011 [US2] packages/core/src/components/cr-heading/"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : tokens, texte, logique du titre, page `/texte`.
2. Phase 3 : US1. Arrêt pour valider : un lien dans la phrase, nouvel onglet vu et annoncé.

### Incremental Delivery

Une seule branche, un commit par story, une PR.

### Notes

- Machine : une seule suite lourde à la fois, conteneur des captures compris, après vérification de `pgrep` en ignorant les boucles d'attente ; Vitest `--maxWorkers=2`, Playwright `--workers=2` ; serveurs Next avec `NODE_OPTIONS=--max-old-space-size=2048`, arrêtés par leur numéro de processus.
- Config locale : `-c pw-3170.config.ts --project=e2e`.
- Captures : jamais `visual:update` sur toute la suite ; `-g` sur les seules nouvelles captures.
- Navigateurs : seul Chromium est testé.
- `docs/AGENTS.md` et `playground/next/AGENTS.md` ne se commitent jamais.
