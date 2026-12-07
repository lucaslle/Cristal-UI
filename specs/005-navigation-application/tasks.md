# Tasks: Navigation d'application

**Input**: Design documents from `/specs/005-navigation-application/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/cadre-application.md, quickstart.md

**Tests**: inclus. La spec mesure le clavier (SC-002), l'accessibilité (SC-003, FR-023), la largeur mobile (SC-004) et l'absence de saut au chargement (SC-005) ; le principe V impose un test unitaire pour la logique pure.

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US5).

## Path Conventions

- Composants : `packages/core/src/components/cr-{sidebar,sidebar-group,topbar,skip-link}/` ; ajout dans `components/cr-menu/`.
- Logique pure : `packages/core/src/utils/sidebar.ts` ; textes : `utils/messages-{fr,en}.ts`.
- Tests : unitaires dans `packages/core/test/` (Vitest, `--maxWorkers=2`) ; e2e dans `playground/next/tests/` (`--project=e2e`, `--workers=2`) ; captures `pnpm --filter playground-next visual`.
- Playground : `playground/next/app/cadre/` ; captures sur `playground/next/app/captures/`.
- Doc : `docs/content/docs/composants/` et `docs/content/docs/cadre-application(.fr).mdx`, démos dans `docs/demos/` et `docs/demos/en/`.

Règles pour toutes les tâches :
- Chaque élément nouveau : doc JSDoc (slots, zones, propriétés, événements en français), `@AttachInternals` et `setStates` pour ses états (spec 008), variables publiques lues avec repli et documentées par `@prop` (spec 007), tokens pour couleurs, espacements, couches et durées.
- Rien ne bouge avec « réduire les animations ».
- Captures existantes sans régénération ; chaque fichier sous 200 lignes.

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 [P] Créer .changeset/navigation-application.md : `minor` pour `@cristal-ui/core` et `@cristal-ui/react` (quatre composants, slot `trigger` de `cr-menu`), en français puis en anglais.
- [X] T002 [P] Ajouter à packages/core/src/utils/messages-fr.ts et messages-en.ts : `sidebarLabel` (Navigation principale, Main navigation), `sidebarCollapse` (Replier la navigation, Collapse navigation), `sidebarExpand` (Déplier la navigation, Expand navigation), `menu` (Menu, Menu), `skipToContent` (Aller au contenu, Skip to content).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose** : la logique pure et la page de démonstration.

- [X] T003 [P] Créer packages/core/test/sidebar.test.ts pour utils/sidebar.ts : `firstCurrent(links)` garde le premier lien `aria-current="page"` et rend les suivants (à nettoyer) ; `initialOf(label)` donne la première lettre en majuscule, en ignorant espaces et ponctuation (« 3 commandes » → « 3 ») ; `narrowRule(breakpoint)` produit la règle `@media (max-width: …)` qui masque la barre, à `breakpoint - 0.02` px. Le voir échouer.
- [X] T004 Créer packages/core/src/utils/sidebar.ts (`firstCurrent`, `initialOf`, `narrowRule`) ; faire passer T003.
- [X] T005 Créer la page playground/next/app/cadre/page.tsx et ses sections (sous 200 lignes chacune), selon contracts/cadre-application.md : lien d'évitement ; barre du haut « Cristal Commerce » avec deux boutons-icônes, la bascule de thème et le compte de Mia Laurent (Profil, Paramètres, Se déconnecter) ; barre latérale `id="nav"` de 5 rubriques (Tableau de bord, Commandes avec En cours, Expédiées et Retours, Catalogue, Clients, Réglages sans icône) ; `main` avec un titre, un lien et un tableau. Un paramètre d'adresse choisit la page courante (`?page=expediees`), un autre l'état replié (`?replie=1`) ; un statut affiche le dernier `crCollapse` et le dernier `crSelect`. Avant l'US1, la page affiche les éléments non définis sans erreur.

---

## Phase 3: User Story 1 - Naviguer entre les rubriques (Priority: P1) 🎯 MVP

**Goal** : une barre latérale de rubriques et de groupes, page courante annoncée, parcours au clavier.

**Independent Test** : quickstart.md, scénarios « Rubriques et page courante », « Sous-rubrique courante », « Groupe au clavier » et « Tab ».

### Tests for User Story 1

- [X] T006 [US1] Créer playground/next/tests/sidebar.spec.ts sur `/cadre` : un bloc `navigation` nommé « Navigation principale » ; « Tableau de bord » a `aria-current="page"` et se distingue autrement que par la couleur (fond ou barre de bord mesurés) ; deux liens marqués : seul le premier le reste, avertissement en console ; avec `?page=expediees`, le groupe « Commandes » est `aria-expanded="true"` dans le HTML serveur (requête sans JavaScript) et aucun `layout-shift` n'est mesuré au chargement ; Entrée puis Espace sur « Commandes » ferment et rouvrent le groupe ; Tab passe par chaque rubrique et en-tête visibles dans l'ordre, focus visible ; un lien garde son `href` (Ctrl+clic ouvre un onglet : nouvelle page dans le contexte). Le voir échouer.

### Implementation for User Story 1

- [X] T007 [US1] Créer packages/core/src/components/cr-sidebar-group/ (tsx et css) : `label`, `open` reflété et modifiable, slot `icon`, slot par défaut ; un `<button part="header" aria-expanded aria-controls>` avec icône, libellé et chevron du jeu (tourné à l'ouverture), puis une région `part="items"` ; ouvert dans `componentWillLoad` s'il contient `a[aria-current="page"]` ; états `open`.
- [X] T008 [US1] Créer packages/core/src/components/cr-sidebar/ (tsx, css, `cr-sidebar-vars.css` pour les `@prop`) : `label` (défaut `t(el).sidebarLabel`), `<nav part="nav" aria-label>` avec un slot ; style des liens (`::slotted(a)`, `::slotted(a[aria-current='page'])` avec fond et barre au bord de début, focus visible) ; liens des groupes stylés dans `cr-sidebar-group` ; `firstCurrent` au chargement et à chaque changement des enfants (`MutationObserver`), avec retrait et avertissement ; défilement propre à la barre (`overflow-y: auto`, hauteur du conteneur) ; variables `--cr-sidebar-width` (240 px) et `--cr-sidebar-background`. Le `<dialog>` des US3 et US5 n'existe pas encore.
- [X] T009 [US1] Build, sidebar.spec.ts, captures existantes sans régénération ; ajouter `cr-sidebar` et `cr-sidebar-group` à la page des captures (playground/next/app/captures/, section navigation) et leurs images (relire, puis `-g` sur ces seules captures) ; seuils dans size-limits.json.

**Checkpoint** : US1 livrable ; une barre latérale complète au-dessus du seuil.

---

## Phase 4: User Story 2 - Sauter la navigation (Priority: P2)

**Goal** : « Aller au contenu » au premier Tab, contenu atteint en 2 appuis.

**Independent Test** : quickstart.md, scénario « Lien d'évitement ».

### Tests for User Story 2

- [X] T010 [P] [US2] Créer playground/next/tests/skip-link.spec.ts sur `/cadre` : lien invisible au chargement (taille visible nulle ou hors écran) ; premier Tab : focalisé, visible, au-dessus de la barre du haut, contraste ≥ 4,5:1 ; Entrée : le focus est sur `main`, le Tab suivant atteint le premier élément focalisable du contenu (SC-002) ; « Skip to content » avec `lang="en"`, et un `label` remplace le texte ; une `target` absente : rien ne bouge, avertissement en console. Le voir échouer.

### Implementation for User Story 2

- [X] T011 [US2] Créer packages/core/src/components/cr-skip-link/ (tsx et css) : `target`, `label` ; `<a part="link" href>` masqué visuellement, fixé en haut au bord de début au focus (`--cr-z-toast`, couleurs du bouton principal) ; au clic : cible par `target` ou premier `main`, `tabindex="-1"` si besoin, `focus()` et défilement ; cible absente : avertissement.
- [X] T012 [US2] Build, skip-link.spec.ts ; capture du lien focalisé ajoutée (relue, `-g`) ; seuil dans size-limits.json.

**Checkpoint** : US2 livrable.

---

## Phase 5: User Story 3 - La barre latérale sur mobile (Priority: P3)

**Goal** : sous le seuil, la barre devient un panneau ouvert par « Menu ».

**Independent Test** : quickstart.md, scénario « 375 px ».

### Tests for User Story 3

- [X] T013 [US3] Créer playground/next/tests/sidebar-mobile.spec.ts : à 375 px, la barre n'occupe aucune place (dès le HTML serveur) et le bouton « Menu » a `aria-expanded="false"` ; il ouvre un panneau modal (page inerte, `aria-expanded="true"`), Tab reste dans le panneau, Échap le ferme et rend le focus au bouton ; un lien du panneau le ferme ; panneau ouvert puis fenêtre à 1024 px : panneau fermé, barre en place, page non inerte et défilable ; aucun défilement horizontal à 375 px et toutes les rubriques atteignables (SC-004). Le voir échouer.

### Implementation for User Story 3

- [X] T014 [US3] cr-sidebar : envelopper le `<nav>` dans un `<dialog part="panel">` ; `breakpoint` (768), `open` reflété et modifiable, `toggle()`, `crClose` ; `<style>{narrowRule(breakpoint)}</style>` dans le rendu ; au-dessus du seuil, dialog ouvert non modal ; en dessous, `syncDialog` et `releaseScroll` d'`utils/overlay.tsx`, aspect de `global/overlay.css` au bord de début ; clic sur un lien, Échap ou clic à côté : fermeture ; `matchMedia` : au passage du seuil, fermeture et retour en place ; états `panel` et `open`. Extraire dans utils/ ce qui dépasse 200 lignes.
- [X] T015 [US3] Créer packages/core/src/components/cr-topbar/ minimal : hôte `role="banner"`, `sidebar` (id) et `menuLabel` ; bouton « Menu » (`part="menu"`, icône `iconMenu`) avant le titre, visible sous le seuil de la barre visée (règle `narrowRule` inversée), qui appelle `toggle()` et suit l'attribut `open` de la barre (`MutationObserver`) pour `aria-expanded` et `aria-controls` ; slot par défaut pour le titre.
- [X] T016 [US3] Build, sidebar-mobile.spec.ts, sidebar.spec.ts, et les suites du drawer et des fenêtres (la gestion du défilement est partagée).

**Checkpoint** : US3 livrable.

---

## Phase 6: User Story 4 - Une barre du haut commune (Priority: P4)

**Goal** : titre, actions, zone utilisateur avec avatar et menu de compte.

**Independent Test** : quickstart.md, scénario « Barre du haut ».

### Tests for User Story 4

- [X] T017 [US4] Créer playground/next/tests/topbar.spec.ts : une bannière ; titre au début, actions puis compte à la fin, centres alignés à 1 px près ; la barre reste en haut quand la page défile ; le bouton du compte est annoncé « Compte de Mia Laurent », ouvre un menu (même clavier que `menu.spec.ts` : flèches, Entrée, Échap) et « Se déconnecter » émet `crSelect` avec `deconnexion` ; à 375 px, nom masqué, avatar visible, titre tronqué sans chevaucher les actions. Le voir échouer.

### Implementation for User Story 4

- [X] T018 [P] [US4] cr-menu : slot `trigger` dans le bouton, qui remplace le libellé visible (le chevron reste) ; `cr-avatar` dans le bouton masqué aux lecteurs d'écran (le bouton a déjà son nom) ; `@container cr-topbar (width < 480px)` : seuls les `cr-avatar` du slot restent visibles. Vérifier que `menu.spec.ts` passe sans modification.
- [X] T019 [US4] cr-topbar complète : slots `actions` et `user` ; en-tête interne `part="bar"` en flex, `container: cr-topbar / inline-size` ; `position: sticky; top: 0` et couche au-dessus du contenu ; titre `part="title"` tronqué ; variables `--cr-topbar-height` et `--cr-topbar-background` (`@prop`).
- [X] T020 [US4] Build, topbar.spec.ts, menu.spec.ts ; capture de `cr-topbar` (relue, `-g`) ; seuil dans size-limits.json ; si la requête de conteneur ne traverse pas les shadow roots, appliquer le repli de plan.md (Risques).

**Checkpoint** : US4 livrable.

---

## Phase 7: User Story 5 - Replier la barre latérale en icônes (Priority: P5)

**Goal** : une colonne d'icônes, à la demande, mémorisable par l'application.

**Independent Test** : quickstart.md, scénario « Repli ».

### Tests for User Story 5

- [X] T021 [US5] Créer playground/next/tests/sidebar-collapse.spec.ts : « Replier la navigation » réduit la barre à `--cr-sidebar-collapsed-width` et élargit `main` d'autant ; le bouton annonce son état ; le survol puis le focus d'une rubrique montrent son libellé en infobulle, et son nom accessible est inchangé ; « Réglages », sans icône, montre « R » ; Entrée sur « Commandes » ouvre ses sous-rubriques en panneau flottant, Échap le ferme et rend le focus à l'en-tête ; chaque changement émet `crCollapse` (statut de la page) ; `?replie=1` : barre repliée dès le HTML serveur, aucun `layout-shift` ; à 375 px, `collapsed` est sans effet. Le voir échouer.

### Implementation for User Story 5

- [X] T022 [US5] cr-sidebar : `collapsed` reflété et modifiable, bouton `part="collapse"` en bas (nom `sidebarCollapse` ou `sidebarExpand`, `aria-expanded`), `crCollapse` ; repliée : largeur `--cr-sidebar-collapsed-width` (56 px), liens `white-space: nowrap; overflow: hidden` ; `data-initial` posé sur les liens sans icône (`initialOf`), affiché par `::slotted(a[data-initial])::before` (sinon le repli de plan.md) ; infobulle unique `part="tooltip"` (`aria-hidden`, `createPopup`), au survol et au focus des liens, Échap la masque ; état `collapsed` ; sans effet sous le seuil ; transition de largeur coupée avec « réduire les animations ».
- [X] T023 [US5] cr-sidebar-group en barre repliée (attribut posé par la barre ou `closest('cr-sidebar[collapsed]')`) : en-tête réduit à l'icône, avec le libellé en infobulle ; l'activer ouvre la région en panneau flottant (`createPopup`) ; Échap, clic dehors ou choix d'un lien le ferment et rendent le focus à l'en-tête.
- [X] T024 [US5] Build, sidebar-collapse.spec.ts, sidebar.spec.ts, sidebar-mobile.spec.ts ; capture de la barre repliée (relue, `-g`).

**Checkpoint** : toutes les stories livrées.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T025 [P] Créer playground/next/tests/frame-a11y.spec.ts : axe sur `/cadre` sans violation, déplié, replié, panneau ouvert à 375 px et menu de compte ouvert, dans les deux thèmes (SC-003, FR-023).
- [X] T026 [P] Doc : pages docs/content/docs/composants/barre-laterale, barre-du-haut et lien-d-evitement (.fr.mdx et .mdx, rubrique « Navigation et progression » de meta.json et meta.fr.json), avec démos (docs/demos/ et en/) et `ApiReference` ; page docs/content/docs/cadre-application(.fr).mdx avec l'exemple complet de contracts/cadre-application.md, la grille, la mémorisation du repli (cookie lu au rendu serveur) et la page courante avec `Link` de Next.js ; section « Déclencheur personnalisé » sur la page du menu.
- [X] T027 [P] Vérifier `pnpm check:lines`, `pnpm --filter @cristal-ui/core sizes`, et relire le diff : aucun nom d'employeur ni mention d'outil.
- [X] T028 Dérouler quickstart.md de bout en bout, une suite lourde à la fois : Vitest, captures (194 images d'avant inchangées), toute la suite e2e ; build de la doc, pages vérifiées en français et en anglais.
- [X] T029 [P] Passer la ligne 005 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **Rendu serveur** : les enveloppes React n'écrivent côté serveur que les balises et leurs attributs, sans shadow DOM ; les composants se dessinent au chargement. « Dès le rendu serveur » (plan, SC-005) devient « dès le premier rendu du composant » : groupe courant ouvert et barre sans largeur à 375 px sont vérifiés au moment où le composant reçoit la classe `hydrated` (`tests/first-render.ts`), sans changement ensuite. Le saut de mise en page au chargement d'un composant existe sur toutes les pages (0,45 sur `/densite`), il n'est pas propre à cette spec.
- **Ordre** : la page `/cadre` utilisant le lien d'évitement et la barre du haut, l'US2, le panneau de l'US3 et une première barre du haut ont été écrits avant le premier build ; chaque story garde son fichier de test. US1 à US3 sont dans un même commit (cr-sidebar porte les deux).
- **Règles écrites dans le rendu** : une feuille de composant (adoptée) passe après un élément `<style>` du shadow DOM dans la cascade ; les règles du seuil et du repli sont donc plus spécifiques (`:host(cr-sidebar)`, `.bar .menu`). Elles sont dans `cr-sidebar/sidebar-rules.ts`.
- **Dialog** : l'événement `close` arrive après coup ; celui du passage du mode « barre » au mode modal est ignoré quand le dialog est déjà rouvert. Le dialog n'est annoncé comme fenêtre qu'en panneau (`role="presentation"` sinon). Un bouton Fermer est ajouté dans le panneau, pour qui ne peut ni appuyer sur Échap ni toucher à côté.
- **Focus dans le panneau** : Chromium ne fait pas boucler la tabulation dans un dialog modal natif ; après le dernier élément, elle sort vers le navigateur, comme pour `cr-drawer`. Le test vérifie qu'elle n'atteint jamais la page derrière.
- **Infobulle et panneau flottant** : l'API Popover native (couche supérieure, jamais rognée par la barre qui défile), placés à côté de la rubrique ; `createPopup` place sous l'ancre. Échap masque l'infobulle sur toute la page (WCAG 1.4.13), même quand le focus est ailleurs. L'initiale d'une rubrique sans icône passe bien par `::slotted(a)::before` dans Chromium.
- **Barre du haut** : elle publie sa hauteur dans `--cr-topbar-offset` sur la racine (ResizeObserver), lue par la barre latérale pour se placer dessous ; `--cr-topbar-height` reste sa hauteur minimale réglable.
- **Groupes repliés** : replier la barre ferme les groupes ; la déplier rouvre celui de la page courante.
- **Zone utilisateur (WCAG 2.5.3)** : axe signalait `label-content-name-mismatch` sur le bouton du compte, à cause des initiales de l'avatar comptées comme texte visible. `cr-avatar` dessine désormais ses initiales en contenu généré (`::before`) : même rendu (captures identiques), même nom (`role="img"`, `aria-label`). `avatar.spec.ts` lit les initiales dessinées au lieu du texte. `cr-menu` masque aussi l'avatar du slot `trigger` aux lecteurs d'écran.
- **Suite complète** : 706 tests e2e sur 708 au premier passage. Les deux échecs (`tokens-shapes.spec.ts`, clair et sombre) venaient du libellé de secours de `cr-menu`, présent dans le shadow DOM mais non affiché quand le slot `trigger` est rempli (style calculé vide). `cr-menu` rend désormais soit le slot, soit le libellé ; ce fichier, le menu, la barre du haut et l'audit repassent (35 sur 35).
- **CI de la PR** : deux tests de la spec 002 (`fields-reset.spec.ts`, `cr-search` et `cr-otp`) lisaient la valeur du formulaire tout de suite, alors qu'elle suit le rendu du champ ; sous la charge d'une suite plus longue, ils ont échoué. Ces lectures attendent désormais la valeur (`expect.poll`), comme le contrôle après reset : 195 sur 195 en cinq passages.
- **`extraCurrents`** au lieu de `firstCurrent` (T003) : la fonction rend directement les liens à nettoyer.
- **Doc** : les pages existent dès le premier build (le générateur d'autocomplétion exige une page avec `ApiReference` par composant), complétées en fin de spec. La page du fil d'Ariane disait ses séparateurs dessinés en CSS ; corrigé (chevrons du jeu depuis la spec 013).
- **Captures** : les captures ouvertes de la palette, de la modale, du panneau et des notifications ont été régénérées : derrière leur fond assombri apparaissent désormais les nouveaux cadres de la page des captures ; les fenêtres elles-mêmes ne changent pas.
- **Seuils de poids** : ajoutés en fin de spec, une fois le repli écrit, plutôt qu'à chaque story.
- **Build local du playground** : en mode compile (`next build --experimental-build-mode=compile`), comme pour la spec 013.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 et T002 indépendants.
- **Foundational (Phase 2)** : T003 puis T004 ; T005 indépendant. Bloque toutes les stories.
- **US1 (P1)** dépend de la phase 2.
- **US2 (P2)** dépend de T002 et T005 seulement ; peut se faire avant ou pendant l'US1.
- **US3 (P3)** dépend de l'US1 (le `<dialog>` enveloppe la barre).
- **US4 (P4)** dépend de T015 (barre du haut minimale) ; T018 (cr-menu) indépendant.
- **US5 (P5)** dépend de l'US1 et de T014 (règle du seuil).
- **Polish (Phase 8)** : après les stories retenues.

### Within Each User Story

- Écrire le test d'abord et le voir échouer.
- Construire core et react, puis le playground (mode compile en local si besoin), avant les e2e et les captures.
- Captures existantes sans régénération après chaque phase ; seules les nouvelles captures sont ajoutées, relues une à une.

### Parallel Opportunities

- Phase 1 : T001 et T002.
- Phase 2 : T003 et T005.
- US2 entière en parallèle de l'US1.
- US4 : T018 pendant T017.
- Phase 8 : T025, T026 et T027.

---

## Parallel Example: User Story 2 pendant User Story 1

```bash
Task: "T010 [US2] playground/next/tests/skip-link.spec.ts"
Task: "T007 [US1] packages/core/src/components/cr-sidebar-group/"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : textes, logique pure, page `/cadre`.
2. Phase 3 : US1. Arrêt pour valider : rubriques, page courante annoncée, groupes, clavier, sans saut au chargement.

### Incremental Delivery

Une seule branche, un commit par story, une PR.

### Notes

- Machine : une seule suite lourde à la fois, conteneur des captures compris, après vérification de `pgrep` en ignorant les boucles d'attente ; Vitest `--maxWorkers=2`, Playwright `--workers=2` ; serveurs Next avec `NODE_OPTIONS=--max-old-space-size=2048`, arrêtés par leur numéro de processus.
- Config locale : `-c pw-3170.config.ts --project=e2e`.
- Captures : jamais `visual:update` sur toute la suite ; `-g` sur les seules nouvelles captures.
- Navigateurs : seul Chromium est testé.
