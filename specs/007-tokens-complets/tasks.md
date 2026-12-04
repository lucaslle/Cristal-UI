# Tasks: Tokens complets et variables CSS documentées

**Input**: Design documents from `/specs/007-tokens-complets/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/tokens-et-variables.md, quickstart.md

**Tests**: inclus. La spec exige un rendu identique (SC-001), que les captures de la spec 011 vérifient, et des preuves mesurables que tokens et variables sont suivis (SC-003 à SC-006).

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US5).

## Path Conventions

- **Tokens** : `packages/tokens/src/*.json`, `packages/tokens/dark/color.json`.
- **Styles** : `packages/core/src/global/*.css` et `packages/core/src/components/*/*.css`. Animations pilotées par le code dans `packages/core/src/utils/` et `components/*/*.tsx`.
- **Tests** :
  - unitaires : `packages/core/test/` (Vitest, `--maxWorkers=2`) ;
  - e2e : `playground/next/tests/` (`--project=e2e`, `--workers=2`) ;
  - captures : `pnpm --filter playground-next visual`, **jamais** `visual:update` dans cette spec.
- **Doc** :
  - `docs/content/docs/theme(.fr).mdx` ;
  - `docs/components/api-reference.tsx` ;
  - `docs/components/token-table.tsx`.

Règles pour toutes les tâches :
- **Égalité stricte** : une valeur n'est remplacée par un token que si elle lui est égale. Aucune valeur voisine n'est arrondie.
- **Captures après chaque lot** : `visual` sans régénération. Une image différente arrête le lot, et on cherche la valeur changée.
- **Noms** : aucun token ni variable existant n'est renommé ni retiré.
- **Variables publiques** : jamais définies par le composant, seulement lues avec un repli. Les variantes passent par une variable privée `--_…` (research R7).
- **Lignes** : chaque fichier reste sous 200 lignes (`pnpm check:lines`).

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 [P] Créer .changeset/tokens-complets.md : `minor` pour `@cristal-ui/tokens` et `@cristal-ui/core`, en français puis en anglais. Il annonce :
  - les familles de tokens ajoutées ;
  - les variables des 27 composants ;
  - la section « Variables CSS » de la doc.
- [X] T002 [P] Ajouter les 19 tokens de data-model.md :
  - `packages/tokens/src/size.json` : rayons `s` et `pill`, ombres `s` et `l`, `z.tooltip` et `z.toast` ;
  - `src/font.json` : `size.xs`, `size.xl`, `line-height.*` ;
  - `src/color.json` : `warning` ;
  - `src/motion.json`, nouveau : `duration.*`, `ease.*` ;
  - `dark/color.json` : `shadow.s`, `shadow.l`, `color.warning`.

  Construire, puis vérifier dans `build/tokens.css` et `build/tokens-dark.css` les noms exacts (`--cr-radius-pill`, `--cr-z-toast`, `--cr-duration-fast`, `--cr-ease-standard`, `--cr-line-height-normal`…) et les valeurs, que les tokens existants ne changent pas (diff du fichier construit), et que les captures passent sans régénération.
- [X] T003 [P] Créer la page playground/next/app/tokens/page.tsx (et une section client à côté si elle dépasse 200 lignes). Elle contient :
  - **un en-tête collant** `data-testid="sticky-header"` à `z-index: 1500` ;
  - **une infobulle et un bouton** qui affiche une notification ;
  - **un conteneur** `data-testid="tuned"` avec un exemplaire de chacun des 27 composants de FR-012, sans réglage dans la page ;
  - **les mêmes composants hors du conteneur**, `data-testid="plain"`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose** : la page « Thème » présente les nouveaux tokens. Elle ne dépend d'aucune story et sert à toutes.

- [X] T004 Dans docs/content/docs/theme.fr.mdx et theme.mdx, avant « Aller plus loin : toutes les variables », ajouter une section par famille (FR-015) :
  - rayons ;
  - ombres ;
  - empilement, avec l'ordre expliqué : couche supérieure du navigateur, puis notifications, puis infobulle ;
  - animations : durées, courbes et la préférence « réduire les animations » ;
  - typographie : tailles et hauteurs de ligne ;
  - avertissement.

  Pour chacune, `TokenTable` en thème clair et sombre, et un exemple de réglage. Vérifier que `TokenTable` filtre bien chaque préfixe (`--cr-radius`, `--cr-shadow`, `--cr-z`, `--cr-duration`, `--cr-ease`, `--cr-font-size`, `--cr-line-height`, `--cr-color-warning`).

---

## Phase 3: User Story 1 - Appliquer une forme et une profondeur de marque (Priority: P1) 🎯 MVP

**Goal** : tous les coins arrondis et toutes les ombres portées neutres suivent les tokens de rayon et d'ombre.

**Independent Test** : quickstart.md, scénarios « Rendu par défaut », « Rayons à 0 », « Rayon pilule changé » et « Ombres changées ».

### Tests for User Story 1

- [X] T005 [US1] Créer playground/next/tests/tokens.spec.ts, partie formes, sur `/captures`, dans les deux thèmes :
  - **Rayons à 0** : poser `--cr-radius-s|m|l|pill: 0` sur `:root`, puis parcourir tous les éléments des composants, shadow DOM compris. Le test échoue en nommant chaque élément dont `border-radius` n'est pas nul, sauf `50%` et les détails listés dans data-model.md (liste écrite dans le test).
  - **Pilule changée** : `--cr-radius-pill: 7px`. Pastilles, étiquettes, contrôle segmenté, interrupteur et curseur ont 7px.
  - **Ombres** : poser `--cr-shadow-s|m|l` à des valeurs repérables. Chaque ombre portée neutre des composants a l'une d'elles. Les exceptions du data-model sont listées dans le test.

  Le voir échouer.

### Implementation for User Story 1

- [X] T006 [P] [US1] Remplacer `999px` par `var(--cr-radius-pill)` dans les 17 fichiers CSS suivants :
  - global/pause-toggle.css ;
  - cr-badge, cr-tag-input, cr-table, cr-skeleton, cr-slider, cr-switch, cr-quantity et cr-progress ;
  - cr-segmented.css et segmented-clip.css ;
  - cr-search.css et search-placeholder.css ;
  - theme-toggle-switch.css et cr-theme-toggle.css ;
  - cr-grid-item-resize.css et card-digits.css.

  Faire de même dans les deux fichiers TypeScript qui l'écrivent : utils/segmented-segments.ts et utils/box.ts.
- [X] T007 [P] [US1] Remplacer les deux `border-radius: 4px` par `var(--cr-radius-s)`. Vérifier qu'aucun `6px` ni `12px` de rayon ne reste en dur ; sinon, `--cr-radius-m` ou `-l`.
- [X] T008 [US1] Ombres :
  - `--cr-shadow-s` dans cr-grid-item.css et dans la première couche de l'ombre de cr-table.css. La seconde couche, colorée par la couleur principale, reste ;
  - `--cr-shadow-l` dans cr-drawer.css (tiroir flottant) ;
  - relire les ombres en plusieurs lignes (cr-grid-item-variants.css, cr-weather.css, card-visual.css, field-error-motion.css, theme-toggle-switch.css) et passer au token toute couche égale à un token.
- [X] T009 [US1] Build, `visual` sans régénération (194 images identiques), puis tokens.spec.ts (formes) et toute la suite e2e. `grep -rn 999px packages/core/src` ne renvoie rien (SC-002).

**Checkpoint** : US1 livrable. Une marque change ses coins et ses ombres en trois lignes, et le rendu par défaut est identique.

---

## Phase 4: User Story 2 - Régler un composant par ses variables documentées (Priority: P2)

**Goal** : chaque variable réglable existante est documentée et apparaît dans la référence d'API. Aucune variable interne n'y figure.

**Independent Test** : quickstart.md, scénario « Variables documentées », et une page de composant dans les deux langues.

### Tests for User Story 2

- [X] T010 [P] [US2] Créer packages/core/test/css-variables.test.ts. Il lit `docs/generated/components.json` et compare les `styles` (`annotation: 'prop'`) à deux listes écrites dans le test : réglables et internes, celles de data-model.md, complétées par les variables de l'US3.
  - Chaque réglable est documentée sur au moins un composant, avec une description qui contient « défaut ».
  - Aucune interne n'apparaît.

  Le test saute proprement si le build n'a pas eu lieu (le fichier est produit par Stencil). Le voir échouer.

### Implementation for User Story 2

- [X] T011 [US2] Lire l'usage de `--cr-slider-thumb` et `--cr-alert-accent`, puis les classer réglable ou interne. Mettre à jour data-model.md.
- [X] T012 [US2] Ajouter un commentaire `@prop --nom: rôle (défaut : valeur).` en tête du fichier CSS qui lit chaque variable réglable existante :
  - bouton ;
  - `--cr-icon-size` ;
  - graphique ;
  - tiroir ;
  - tableau ;
  - fond animé ;
  - bascule de thème ;
  - météo ;
  - et les deux variables classées en T011.

  `--cr-field-height` l'a déjà. Un commentaire d'un fichier partagé (`global/…`) est repris par chaque composant qui l'inclut.
- [X] T013 [US2] Dans docs/components/api-reference.tsx, ajouter la section « Variables CSS » / « CSS variables » après les zones stylables : un tableau nom et description, lu dans `component.styles`, absent quand la liste est vide. Intitulés traduits, comme les autres sections (FR-010).
- [X] T014 [US2] Build de core puis de la doc. Vérifier dans le HTML produit la section sur les pages Bouton, Tableau et Tiroir, en français et en anglais, puis lancer T010.

**Checkpoint** : US2 livrable sans changement de rendu. Les réglages existants deviennent trouvables.

---

## Phase 5: User Story 3 - Fond, bordure, rayon, marge intérieure et hauteur sur les composants courants (Priority: P3)

**Goal** : 27 composants exposent fond, bordure, rayon et marge intérieure (et hauteur pour les contrôles), réglables depuis un conteneur.

**Independent Test** : quickstart.md, scénarios « Variables sur un conteneur » et « Variable de composant et token ».

### Tests for User Story 3

- [X] T015 [US3] Créer playground/next/tests/component-variables.spec.ts sur `/tokens`. Poser sur `data-testid="tuned"` :
  - `--cr-field-background|border|radius|padding` ;
  - `--cr-button-*` ;
  - `--cr-card-*`, `--cr-dialog-*`, `--cr-drawer-*`, `--cr-alert-*`, `--cr-badge-*`, `--cr-tooltip-*` ;
  - `--cr-popup-*` ;
  - `--cr-table-*`.

  Vérifier par `getComputedStyle` sur la zone `control`, ou la zone principale, de chacun des 27 composants que la valeur suit dans le conteneur et pas en dehors (`plain`). Ajouter deux cas :
  - `--cr-button-radius` et `--cr-radius-m` réglés ensemble : la variable du bouton l'emporte ;
  - `cr-button { --cr-button-background: … }` posé sur l'élément marche comme avant (FR-002).

  Le voir échouer.

### Implementation for User Story 3

- [X] T016 [US3] Les 16 champs.
  - **Champs à boîte** (texte, zone de texte, liste, recherche, date, code, étiquettes, carte bancaire, dépôt, quantité) : dans global/field.css, le fond, la bordure, le rayon et la marge intérieure de la zone `control` lisent `var(--cr-field-background, …)`, `--cr-field-border`, `--cr-field-radius` et `--cr-field-padding`, avec la valeur actuelle en repli. Ajouter les `@prop`.
  - **Autres champs** (case, interrupteur, boutons radio, contrôle segmenté, curseur, notation) : la même variable s'applique à leur zone `control`, quand la propriété y a un sens. Par exemple pas de marge intérieure sur une case. Ce qui ne s'applique pas est écrit dans le `@prop`.
- [X] T017 [US3] Bouton et bouton-icône (cr-button.css, cr-icon-button.css) :
  - passer au modèle en deux couches. Les variantes et les tailles posent `--_background`, `--_height`… ; les variables publiques sont lues avec ce repli ;
  - ajouter `--cr-button-radius` et `--cr-button-padding` ;
  - mettre à jour les `@prop` de T012.
- [X] T018 [P] [US3] Carte, modale, tiroir : `--cr-card-*`, `--cr-dialog-*`, `--cr-drawer-*` (`background`, `border`, `radius`, `padding`), avec `@prop`. La marge intérieure de la modale ne déplace pas le bouton de fermeture par rapport au bord.
- [X] T019 [P] [US3] Alerte, pastille, infobulle : `--cr-alert-*`, `--cr-badge-*`, `--cr-tooltip-*`, avec `@prop`. L'infobulle est dans global/tooltip.css, partagé avec les composants qui l'affichent.
- [X] T020 [P] [US3] Panneaux de menu et de fenêtre contextuelle (global/popup.css) : `--cr-popup-*`. Tableau : `--cr-table-background`, `-border`, `-radius`. Avec `@prop`.
- [X] T021 [US3] Compléter les listes de T010 avec les nouvelles variables. Build, `visual` sans régénération, component-variables.spec.ts, T010, et toute la suite e2e. Vérifier le poids (`sizes`) : un seuil dépassé est relevé à la main, dans la PR, et noté dans les écarts.

**Checkpoint** : US3 livrable. Un écran règle ses champs, cartes et modales sans sélecteur interne.

---

## Phase 6: User Story 4 - Des animations au rythme de la marque (Priority: P4)

**Goal** : les transitions standard suivent les tokens de durée et de courbe. Les animations de signature gardent leur rythme, et les animations réduites restent coupées.

**Independent Test** : quickstart.md, scénarios « Durées doublées » et « Animations réduites ».

### Tests for User Story 4

- [X] T022 [US4] Dans playground/next/tests/tokens.spec.ts, partie animations :
  - doubler `--cr-duration-fast|medium|slow` et lire `transition-duration` (ou la durée de l'animation d'ouverture) sur un bouton survolé, un champ, le menu ouvert, la liste déroulante ouverte et le tiroir ouvert : le double de la valeur par défaut (SC-006) ;
  - avec `reducedMotion: 'reduce'` et les mêmes tokens doublés, aucune transition sur ces éléments (FR-016) ;
  - le nombre animé garde sa durée.

  Le voir échouer.

### Implementation for User Story 4

- [X] T023 [US4] Dans les `transition` et les animations d'ouverture et de fermeture des composants standard, remplacer **les seules valeurs égales** :
  - `0.15s`, `0.2s`, `0.3s` ;
  - `cubic-bezier(0.2, 0.8, 0.2, 1)`, `ease-in`, `ease-out`, `cubic-bezier(0.3, 1.5, 0.5, 1)`.

  Composants standard : bouton, bouton-icône, champs (global/field*.css), case, interrupteur, boutons radio, contrôle segmenté, curseur, menu et panneaux (global/popup*.css), liste, date, fenêtre contextuelle, carte au survol, infobulle, modale, tiroir, palette, accordéon, alerte, notifications, onglets, pagination, fil d'Ariane, tableau.

  Ne pas toucher : nombre animé, météo, fond animé, bascule de thème, erreurs animées, quantité, code, étapes en forme, grille déplaçable. Travailler par lots de quelques composants, captures après chaque lot.
- [X] T024 [US4] Animations pilotées par le code (utils/popup.ts, utils/overlay.tsx, utils/accordion.ts, utils/alert.tsx, cr-select.tsx…) : une durée ou une courbe égale à un token est lue depuis le token, par `getComputedStyle(host).getPropertyValue('--cr-duration-…')`, convertie en millisecondes, avec la valeur actuelle en repli. Une durée de délai (minuterie, annonce) n'est pas une animation et ne change pas. Ajouter un test unitaire de la conversion (`0.2s` → 200, `150ms` → 150).
- [X] T025 [US4] Build, `visual` sans régénération, tokens.spec.ts (animations) et toute la suite e2e.

**Checkpoint** : US4 livrable. Doubler trois tokens ralentit les transitions standard.

---

## Phase 7: User Story 5 - Superposer infobulles et notifications sans conflit (Priority: P5), typographie et avertissement

**Goal** : l'infobulle et les notifications suivent leurs tokens d'empilement. Les tailles de police, les hauteurs de ligne et la couleur d'avertissement passent aux tokens.

**Independent Test** : quickstart.md, scénarios « Empilement » et « Avertissement ».

### Tests for User Story 5

- [X] T026 [US5] Dans tokens.spec.ts, partie empilement, sur `/tokens` :
  - avec les valeurs par défaut, `getComputedStyle` de l'infobulle et de la zone des notifications donne 10 et 1000 ;
  - avec `--cr-z-tooltip: 1600` et `--cr-z-toast: 2000`, ils donnent ces valeurs, et l'infobulle passe devant l'en-tête collant (`elementFromPoint` au centre de l'infobulle).

  Le voir échouer.

### Implementation for User Story 5

- [X] T027 [P] [US5] `z-index: var(--cr-z-tooltip)` dans global/tooltip.css, et `var(--cr-z-toast)` dans la zone des notifications (cr-toaster).
- [X] T028 [P] Typographie (FR-007, FR-009) :
  - tailles en pixels égales à un token : `11px` (cr-icon-button), `12px` (shapes-gauge.css), `14px` (field-error.css), `16px` (search-no-results.css, cr-empty-state.css, cr-otp.css) ;
  - hauteurs de ligne `1.3`, `1.5` et `1.6` ;
  - à relire aussi : cr-segmented.css, global/tooltip.css, cr-slider.css, card-digits.css, cr-code-block.css, cr-hover-card.css, search-placeholder.css, cr-kbd.css.

  `line-height: 1` et les valeurs en `cqw` restent.
- [X] T029 [P] Avertissement (FR-008) : `var(--cr-color-warning)` sans valeur de secours dans cr-input.css, cr-table.css et cr-alert.css.
- [X] T030 [US5] Build, `visual` sans régénération, tokens.spec.ts (empilement) et toute la suite e2e. `grep -rn 'color-warning, #'` ne renvoie rien.

**Checkpoint** : toutes les stories livrées.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T031 [P] Vérifier `pnpm check:lines` et `pnpm --filter @cristal-ui/core sizes`, et relire le diff : aucun nom d'employeur ni mention d'outil dans le code, la doc ou les commits.
- [X] T032 Dérouler quickstart.md de bout en bout, une suite lourde à la fois (vérifier `pgrep`, en ignorant les boucles d'attente). Ensuite :
  - relire dans le navigateur, en français et en anglais, la page « Thème » et la section « Variables CSS » des pages Bouton, Carte, Modale, Tableau et Champ texte ;
  - arrêter le serveur.
- [X] T033 [P] Passer la ligne 007 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **Trois fichiers e2e au lieu de `tokens.spec.ts`** : `tokens-shapes.spec.ts` (rayons, ombres), `tokens-motion.spec.ts` (durées) et `tokens-layers.spec.ts` (empilement), pour rester sous 200 lignes chacun.
- **Variables de champ sur les 9 champs à boîte** : texte, zone de texte, liste, date, carte bancaire, recherche, étiquettes, code et dépôt de fichiers.
  - Les 7 contrôles à choix (case, interrupteur, boutons radio, contrôle segmenté, curseur, notation, quantité) n'ont pas de boîte où fond, bordure ou marge aient un sens commun. Ce sont des indicateurs dans la couleur principale, et le contrôle segmenté a 4 variantes qui dessinent leur rail différemment.
  - SC-005 est donc atteint pour 20 composants sur 27 : les 9 champs à boîte, le bouton, le bouton-icône, la carte, la modale, le tiroir, le menu, la fenêtre contextuelle, l'infobulle, l'alerte, la pastille et le tableau.
- **Pas de variable de bordure** sur la modale, le tiroir, l'infobulle et la pastille : ils n'ont pas de bordure, et en ajouter une décalerait la mise en page.
- **Marge intérieure** : seulement où une marge existe.
  - La modale et le tiroir : sur le contenu et les boutons. Le titre et la croix ne bougent pas (US3, scénario 3).
  - Les panneaux : seulement la fenêtre contextuelle. Les menus et listes gardent la marge de leurs options.
  - Ni le bouton-icône (carré), ni les cases du code, ni la zone de dépôt, ni le champ de carte bancaire (place de l'icône).
- **Modèle en deux couches étendu à toutes les variables documentées définies sur l'hôte** (bouton, alerte, tableau, tiroir, curseur, bascule de thème), pour que chacune se règle aussi depuis un conteneur. `--cr-slider-thumb` et `--cr-alert-accent` sont classées réglables (T011).
- **`.error-frame`** (global/field-error.css) lit aussi `--cr-field-radius` : il reposait le rayon de la liste déroulante après field.css.
- **Documentation dans des fichiers à part** (`global/field-box.css`, `cr-alert-vars.css`, `cr-drawer-vars.css`), qui ne contiennent que des commentaires `@prop`. Le premier sert aux 9 champs à boîte sans toucher à cr-field ni à cr-fieldset. Les deux autres ramènent cr-alert.css et cr-drawer.css sous 200 lignes. Le commit de l'US3 a été corrigé avant d'être poussé, car il passait la limite.
- **Exceptions de rayon et d'ombre**, écrites dans le test avec leur raison :
  - le point du bouton radio (rayon calculé en pixels, rond par nature) ;
  - le dessin de la carte bancaire ;
  - l'ombre de poignée de la bascule de thème ;
  - le halo de l'étape active.
  - Les anneaux (`0 0 0 2px`) et les ombres intérieures ne sont pas des ombres portées.
  - Les secondes couches d'ombre des cartes de la grille et du tableau gardent leur valeur : seule la première couche, égale à `--cr-shadow-s`, suit le token.
- **Animations** : 67 déclarations passent aux tokens, dans les composants standard. Les délais, les valeurs voisines (0.25 s, 0.35 s, ressorts proches), les styles d'animation des menus (`fade`, `anchor-pop`…), le chargeur et les animations signature gardent leurs valeurs. Côté code, seule la notification (sortie, retour après glissement) suivait des valeurs égales aux tokens. Elle les lit par `utils/motion.ts`.
- **Typographie** : la hauteur de ligne 1.3 du dessin de la carte bancaire reste.
- **Thème sombre** : `--cr-shadow-s`, `--cr-shadow-l` et `--cr-color-warning` gardent la valeur du thème clair, celle d'aujourd'hui (research R2, R6).
- **Poids** : le seuil de la feuille de tokens passe de 1,3 à 1,6 ko (19 tokens ajoutés). Les composants restent dans leurs seuils.
- **Ordre des tests** :
  - Le test des formes a été lancé avant les remplacements. Il a servi d'inventaire, puis il est passé.
  - Les tests des variables, des durées et de l'empilement ont été écrits après le code.
- **T032** : les pages « Thème », Bouton, Carte, Modale, Tableau et Champ texte ont été vérifiées dans le HTML produit par le build de la doc, en français et en anglais (sections « Variables CSS », familles de tokens), mais pas relues à l'écran.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001, T002 et T003 sont indépendants. T002 précède tout remplacement.
- **Foundational (Phase 2)** : T004 après T002.
- **US1 (P1)** dépend de T002.
- **US2 (P2)** ne dépend que de la phase 1 (documentation sans changement de rendu).
- **US3 (P3)** dépend de T003 (page `/tokens`) et de T013 (section de la doc). T017 (bouton) après T012 (ses `@prop`).
- **US4 (P4)** dépend de T002. Elle touche les mêmes fichiers que US1 et US3, donc elle se fait après elles pour éviter les conflits.
- **US5 et typographie** dépendent de T002.
- **Polish (Phase 8)** : après les stories retenues.

### Within Each User Story

- Écrire le test d'abord, et le voir échouer.
- Remplacer par lots, avec les captures sans régénération après chaque lot.
- Construire tokens, core et react avant les captures et les e2e.

### Parallel Opportunities

- **Phase 1** : T001, T002 et T003.
- **US1** : T006 et T007 (fichiers différents), puis T008.
- **US3** : T018, T019 et T020 (familles différentes) après T016 et T017.
- **Phase 7** : T027, T028 et T029.

---

## Parallel Example: User Story 3

```bash
# Après les champs et le bouton (modèle en deux couches établi) :
Task: "T018 [US3] carte, modale, tiroir"
Task: "T019 [US3] alerte, pastille, infobulle"
Task: "T020 [US3] panneaux (popup.css) et tableau"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 : tokens, page `/tokens`, changeset.
2. Phase 2 : page « Thème ».
3. Phase 3 : US1. Arrêt pour valider : captures identiques, et des coins et ombres de marque en trois lignes.

### Incremental Delivery

Une seule branche, un commit par story. Si la PR devient lourde (environ 60 fichiers CSS), trois PR :
1. tokens, doc « Thème », US1 ;
2. US2 et US3 ;
3. US4, US5, typographie et avertissement.

Chaque PR garde les captures sans régénération.

### Notes

- **Machine** :
  - une seule suite lourde à la fois, le conteneur des captures compris, après vérification de `pgrep` en ignorant les boucles d'attente ;
  - Vitest avec `--maxWorkers=2`, Playwright avec `--workers=2` ;
  - serveurs Next lancés avec `NODE_OPTIONS=--max-old-space-size=2048`, et arrêtés après usage par leur numéro de processus.
- **Config locale** : lancer les e2e avec `-c pw-3170.config.ts --project=e2e`.
- **Tests** : ils attendent des états, pas des durées (principe V). Les durées doublées se lisent dans le style calculé, sans attendre la fin d'une transition.
- **Navigateurs** : seul Chromium est testé.
