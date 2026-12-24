# Tasks: Composants avancés

**Input**: Design documents from `/specs/017-composants-avances/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/composants-avances.md, quickstart.md

**Tests**: inclus.
- La spec mesure ce qui doit l'être : zéro violation d'accessibilité et un équivalent clavier à tout (SC-001), aucun défilement avec « réduire les animations » (SC-002), la barre et la couleur en moins de 10 s (SC-003, SC-004), le collage réduit aux formats permis (SC-005).
- Le principe V impose un test unitaire pour la logique pure.

**Organization** :
- une phase par user story, dans l'ordre de priorité de la spec ;
- chaque phase livre un composant entier (logique, composant, enveloppe, démo, doc, capture, seuil, changeset) dans un seul commit, qui peut partir seul dans sa PR (research R1, SC-007).

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US4).

## Path Conventions

- **Composants** : `packages/core/src/components/cr-{carousel,carousel-item,panel-group,panel,color-picker,rich-text}/`.
- **Utilitaires** : `packages/core/src/utils/{carousel,panels,color,rich-text,rich-text-clean}.ts`, vues `*-view.tsx`, textes `messages-advanced-{en,fr}.ts` et `i18n-advanced.ts`.
- **Tests** :
  - unitaires dans `packages/core/test/` (Vitest, `--maxWorkers=2`) ;
  - e2e dans `playground/next/tests/` (`-c pw-3170.config.ts --project=e2e --workers=2`) ;
  - captures : `sh scripts/visual.sh` depuis `playground/next`, avec `--update-snapshots=missing` pour les seules nouvelles images.
- **Playground** :
  - page `playground/next/app/avances/`, une section par composant dans son propre fichier, plus `serveur/` ;
  - captures dans `playground/next/app/captures/advanced.tsx` (`Advanced`), placé avant `<Tools />` dans captures/page.tsx (leçon de la spec 016 : le menu contextuel ouvert reste en bas).
- **Doc** : `docs/content/docs/composants/`, démos dans `docs/demos/` et `docs/demos/en/`.

Règles pour toutes les tâches :
- **Chaque composant nouveau** :
  - JSDoc en français (slots, zones, propriétés, événements) ;
  - `@AttachInternals` et `setStates` s'il a des états (spec 008) ;
  - variables publiques lues avec repli et documentées par `@prop` (spec 007) ;
  - tokens pour couleurs, tailles, espacements et durées ;
  - propriétés logiques, flèches gauche et droite par `logicalKey`, icônes directionnelles en `data-dir-icon` (constitution 1.1.0) ;
  - ajout à `packages/react/src/components.ts` ;
  - une page de doc avec `<ApiReference tag>`, que le générateur exige ;
  - aucun sélecteur `:scope` : enfants lus par `el.children` ou `slotItems`.
- Rien ne bouge avec « réduire les animations ».
- Captures existantes sans régénération ; les nouveaux cadres reçoivent aussi leur référence de droite à gauche (`tests/visual/rtl.spec.ts`).
- Seuils de poids ajoutés à la main dans `size-limits.json` ; `sizes.mjs` tourne sans `--update`.
- Chaque fichier sous 200 lignes.
- Avant chaque push : `npx tsc --noEmit -p playground/next` (le mode compile ne contrôle pas les types).

---

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 [P] Créer les quatre changesets `minor` (`@cristal-ui/core`, `@cristal-ui/react`) au format bilingue : .changeset/carrousel.md, panneaux-redimensionnables.md, selecteur-couleur.md, editeur-texte-riche.md. Celui de l'éditeur dit en premier que la valeur reste à nettoyer côté serveur.
- [x] T002 [P] Créer packages/core/src/utils/messages-advanced-en.ts, messages-advanced-fr.ts et i18n-advanced.ts (`tAdvanced(el)`, sur le modèle de `tData`, research R13) avec :
  - carrousel : `carousel`, `slide`, `slideOf(position, count)`, `previousSlide`, `nextSlide`, `goToSlide(n)`, `stopRotation`, `slides` ;
  - panneaux : rien (le nom vient du `label` du panneau) ;
  - couleur : `openColors`, `hue`, `colorArea`, `swatches`, `colorText(words, hex)`, `areaText(words, s, v, hex)`, `hueNames` (8 teintes), `light`, `dark`, `greyish`, `invalidColor`, `contrast(ratio)`, `passesAA`, `failsAA` ;
  - éditeur : `formatting`, `bold`, `italic`, `bulletList`, `numberedList`, `link`, `linkAddress`, `applyLink`, `removeLink`, `invalidLink`.

  Build sans erreur.
- [x] T003 [P] Ajouter `iconPause`, `iconPlay`, `iconBold`, `iconItalic`, `iconList`, `iconListOrdered` à packages/core/src/icons/paths.ts (24 × 24, trait 2, research R14). Elles sont aussi exportées en React (`CrIconPause`…) ; la page Icônes de la doc passe de 42 à 48 icônes. `icons.test.ts` passe.
- [x] T004 [P] Ajouter à `PauseToggle` (packages/core/src/utils/pause-toggle.tsx) une prop facultative `label`, qui remplace `pauseAnimation`. `cr-background` et `cr-weather` sont inchangés ; leurs captures aussi.

---

## Phase 2: Foundational (Blocking Prerequisites)

**⚠️ CRITICAL** : la page `/avances` sert aux quatre histoires ; T007 décide de l'architecture de l'éditeur (research R12).

- [x] T005 Créer playground/next/app/avances/page.tsx, qui importe une section par composant. Chaque section est ajoutée par son histoire, avec des `data-testid` ; la page commence vide de sections.
- [x] T006 Créer playground/next/app/avances/serveur/page.tsx, rendu par `@cristal-ui/react/ssr` comme `/donnees/serveur` ; vide au départ, chaque histoire y ajoute son composant.
- [x] T007 Vérifier dans le DOM simulé de Stencil (`packages/core/hydrate`, `renderToString` dans un script jetable du scratchpad) qu'un `<template>` analyse `innerHTML` et que ses nœuds se parcourent. Consigner le résultat dans « Écarts » ; s'il échoue, appliquer le repli de research R12 à T033 et T038.

---

## Phase 3: User Story 1 - Carrousel accessible (Priority: P1) 🎯 MVP

**Goal** : un carrousel au motif APG, sans défilement imposé, utilisable à la souris, au clavier et au toucher (FR-007 à FR-011, SC-002).

**Independent Test** : un carrousel de 5 photos et une bannière de 3 promotions en défilement automatique.

- [x] T008 [P] [US1] Créer packages/core/test/carousel.test.ts :
  - **`carouselStep`** : suivante et précédente au milieu ; reste au bord sans `loop` ; revient à 0 après la dernière avec `loop`, et à la dernière avant 0 ;
  - **`slideLabel`** : « Face, 2 sur 5 » avec titre, « 2 sur 5 » sans, et en anglais ;
  - **`canRun`** : faux sans `autoplay`, avec 1 diapositive, avec « réduire les animations », et pour chaque arrêt (`hover`, `hidden`, `focus`, `user`) ; vrai sinon.
- [x] T009 [US1] Créer packages/core/src/utils/carousel.ts (data-model.md) ; faire passer T008.
- [x] T010 [US1] Créer playground/next/app/avances/carousels.tsx :
  - **Photos** `carousel` : 5 diapositives avec titre et image, un lien dans la 2ᵉ, indicateurs ;
  - **Sortie** `carousel-index` (dernier `crChange`) et bouton `carousel-set` qui pose `index` à 3 par le code ;
  - **Bannière** `carousel-auto` : 3 promotions, `autoplay`, `interval` 3000, indicateurs ;
  - **Unique** `carousel-single` : une diapositive ;
  - **Hauteurs différentes** `carousel-heights` ;
  - **Anglais** `carousel-en` (`lang="en"`) et **droite à gauche** `carousel-rtl` (`dir="rtl"`).
- [x] T011 [US1] Créer playground/next/tests/carousel.spec.ts :
  - **Chargement** : diapositive 1 visible, `role="group"`, `aria-roledescription`, nom « Face, 1 sur 5 » ; « précédente » désactivée.
  - **Boutons** : « suivante » affiche la 2 (index lu dans `carousel-index`), région `aria-live="polite"` ; « suivante » désactivée sur la 5.
  - **Indicateurs** : un clic et Entrée affichent la diapositive, `aria-current="true"` passe dessus ; l'indicateur courant est plus large (forme mesurée).
  - **Focus** : Tab n'atteint pas le lien de la 2 tant que la 1 est affichée ; il l'atteint une fois la 2 affichée.
  - **Toucher** : avec `hasTouch`, un glissement horizontal passe à la voisine.
  - **Code** : `carousel-set` affiche la 4 sans changer `carousel-index`.
  - **Défilement automatique**, avec `page.clock` :
    - bouton pause premier arrêt de Tab, `aria-live="off"` ;
    - la diapositive change après 3000 ms, et revient à la 1 après la 3 ;
    - survol : pas de changement, reprise à la sortie ;
    - focus : arrêt, sans reprise après la sortie du focus ;
    - bouton pause : pas de changement après 2 intervalles, puis reprise au clic suivant ;
    - onglet masqué (`visibilitychange` simulé) : arrêt.
  - **« Réduire les animations »** (`reducedMotion: 'reduce'`) : aucun changement après 2 intervalles, et le passage par « suivante » est immédiat (SC-002).
  - **Unique** : ni boutons ni indicateurs.
  - **Hauteurs** : la hauteur du carrousel ne change pas d'une diapositive à l'autre.
  - **Langue et sens** : « Slide 1 of 3 » en anglais ; en droite à gauche, « suivante » montre la diapositive de gauche et les chevrons sont inversés.
  - **Avertissements** : sans `label`, et pour un enfant qui n'est pas un `cr-carousel-item`.
- [x] T012 [US1] Créer packages/core/src/components/cr-carousel/ (tsx, css) et cr-carousel-item/, plus utils/carousel-view.tsx si le fichier dépasse 200 lignes, selon data-model.md et research R2 à R4 ; faire passer T011.
  - Défileur `scroll-snap-type: x mandatory`, `scroll-snap-stop: always`, `scroll-behavior` coupé avec « réduire les animations ».
  - Position lue à `scrollend`, ou 100 ms après le dernier `scroll` là où il manque.
  - Zones `viewport`, `slide`, `controls`, `previous`, `next`, `indicators`, `indicator`, `pause`.
- [x] T013 [US1] Ajouter la diapositive 1 du carrousel à `/avances/serveur`, et créer playground/next/tests/advanced-ssr.spec.ts, `test.use({ javaScriptEnabled: false })` : la diapositive 1 est dans le HTML et visible, les autres hors de la vue.
- [x] T014 [US1] Ajouter `CrCarousel` et `CrCarouselItem` à components.ts. Puis :
  - un cadre `cr-carousel` (avec indicateurs) dans playground/next/app/captures/advanced.tsx, placé avant `<Tools />` ; `cr-carousel-item` dans `PARTS` (tests/visual/capture.ts) ;
  - `--update-snapshots=missing`, images relues, de gauche à droite et de droite à gauche ;
  - deux seuils de poids ;
  - la page docs/content/docs/composants/carrousel(.fr).mdx avec démos (FR-005), qui dit quand ne pas utiliser le défilement automatique.

**Checkpoint** : le carrousel est livrable seul ; commit « Composants avancés : carrousel (US1) ».

---

## Phase 4: User Story 2 - Panneaux redimensionnables (Priority: P2)

**Goal** : une zone partagée entre panneaux, réglable au pointeur et au clavier, dont les tailles se gardent sans saut (FR-012 à FR-016, SC-003).

**Independent Test** : deux panneaux côte à côte, le second coupé en deux verticalement, le journal repliable.

- [x] T015 [P] [US2] Créer packages/core/test/panels.test.ts :
  - **`initialSizes`** : tailles absentes réparties à parts égales ; total ramené à 100 ; `size` sous `min` ou au-dessus de `max` ramené dans les limites ; minimums dont la somme dépasse 100 réduits en proportion ;
  - **`resizeAt`** : la frontière bouge de `delta`, s'arrête à la limite du premier voisin atteinte, total toujours 100 ;
  - **`toggleAt`** : replié à 0, la place au voisin ; déplié à la taille d'avant, prise sur le voisin dans ses limites ;
  - **`panelKey`** : flèche +1 et −1, Maj ±10, Début et Fin aux limites, autre touche `undefined`.
- [x] T016 [US2] Créer packages/core/src/utils/panels.ts ; faire passer T015.
- [x] T017 [US2] Créer playground/next/app/avances/panels.tsx :
  - **Groupe** `panels` : « Liste » (35 %, `min` 20) et « Détail et journal », qui contient un groupe vertical « Détail » (`min` 30) et « Journal » (25 %, `collapsible`) ;
  - **Sortie** `panels-sizes` (dernier `crResize`, en JSON) ;
  - **Bouton** `panels-collapse`, qui bascule `collapsed` du journal ;
  - **Tailles enregistrées** : `panels-saved`, tailles hors limites données en props ;
  - **Droite à gauche** : `panels-rtl`.
- [x] T018 [US2] Créer playground/next/tests/panels.spec.ts :
  - **Pointeur** : glisser la barre de 100 px fait suivre les deux panneaux ; `panels-sizes` ne change qu'au relâchement, une seule fois ; le glissement s'arrête à `min`.
  - **Clavier** :
    - flèche droite +1 %, Maj +10 %, Début et Fin vers les limites ;
    - amener la barre à 60 % au clavier seul (SC-003) ;
    - `crResize` au relâchement de la touche.
  - **Annonces** : `role="separator"`, nom « Liste », `aria-valuenow/min/max`, `aria-controls` qui désigne un élément existant ; barre verticale avec `aria-orientation` inverse.
  - **Repli** : Entrée replie le journal et `panels-sizes` le dit ; Entrée encore le rend à sa taille d'avant ; `panels-collapse` fait de même.
  - **Imbrication** : déplacer la barre verticale ne change pas les tailles horizontales.
  - **Limites** : `panels-saved` s'affiche dans les limites.
  - **Zone de saisie** : la boîte de la barre au pointeur mesure au moins 24 × 24 px.
  - **Fenêtre étroite** (375 px) : aucun panneau ne chevauche son voisin.
  - **Droite à gauche** : la flèche gauche agrandit le premier panneau, le glissement vers la gauche aussi.
  - **Avertissement** : un groupe de moins de deux panneaux.
- [x] T019 [US2] Créer packages/core/src/components/cr-panel-group/ (tsx, css) et cr-panel/ (`collapsed` reflété), selon data-model.md et research R5, R6 ; faire passer T018.
  - Pendant le glissement, `flex-basis` écrit directement sur les enveloppes, sans rendu Stencil ; l'état est mis à jour à la fin du geste.
  - Zones `panel` et `separator`.
- [x] T020 [US2] Ajouter `panels-saved` à `/avances/serveur` et un test à advanced-ssr.spec.ts : largeurs identiques, à 1 px près, JavaScript coupé et après chargement.
- [x] T021 [US2] Ajouter `CrPanelGroup` et `CrPanel` à components.ts. Puis :
  - un cadre de capture (groupe imbriqué) dans advanced.tsx ; `cr-panel` dans `PARTS` ;
  - deux seuils de poids ;
  - la page docs/content/docs/composants/panneaux-redimensionnables(.fr).mdx : garder les tailles avec `crResize` et `localStorage`, et le minimum en pixels sur le contenu (research R5).

**Checkpoint** : les panneaux sont livrables seuls ; commit « Composants avancés : panneaux redimensionnables (US2) ».

---

## Phase 5: User Story 3 - Sélecteur de couleur (Priority: P3)

**Goal** : un champ de couleur utilisable au clavier, avec une valeur texte et un contraste lu en texte (FR-017 à FR-020, SC-004).

**Independent Test** : un formulaire avec un sélecteur, une palette de 6 couleurs et un contraste avec le blanc.

- [x] T022 [P] [US3] Créer packages/core/test/color.test.ts :
  - **`parseHex`** : `#0F766E`, `0f766e` donnent `#0f766e` ; `#0f7` donne `#00ff77` ; `#0f766e80`, `teal`, `#xyz`, `''` donnent `undefined` ;
  - **`hexToHsv` et `hsvToHex`** : aller-retour sur 1000 couleurs tirées avec une graine fixe, à une unité près par canal ;
  - **`contrastRatio`** : noir et blanc 21 ; `#767676` sur blanc 4,54 ; `#0f766e` sur blanc 5,47 ; à 0,01 près, dans les deux ordres ;
  - **`colorWords`** : rouge, cyan foncé, gris, en français et en anglais ;
  - **`areaKey`** : flèches ±1, Maj ±10, bornes 0 et 100, Début et Fin.
- [x] T023 [US3] Créer packages/core/src/utils/color.ts ; faire passer T022.
- [x] T024 [US3] Créer playground/next/app/avances/colors.tsx :
  - **Formulaire** `color-form` : sélecteur « Couleur principale » `name="primary"`, `value="#0f766e"`, 6 couleurs en palette, `contrast-with="#ffffff"`, `required`, bouton d'envoi, sortie `color-data` (le `FormData` envoyé) ;
  - **Sorties** `color-input` et `color-change` (derniers événements) ; bouton `color-set` qui pose `#1d4ed8` par le code ;
  - **Référence invalide** `color-bad-ref` ; **lecture seule** `color-readonly`, **désactivé** `color-disabled`, **taille** `color-small` ;
  - **Anglais** `color-en`.
- [x] T025 [US3] Créer playground/next/tests/color-picker.spec.ts :
  - **Ouverture** : le bouton ouvre le panneau : zone, teinte, palette, champ texte avec la valeur ; Échap le ferme et rend le focus au bouton.
  - **Zone** : flèches → `aria-valuetext` en mots, saturation, luminosité et hexadécimal ; `color-input` suit, `color-change` au relâchement.
  - **Teinte** : le curseur natif change la teinte, `aria-valuetext` en mots.
  - **Palette** : un clic et Entrée choisissent la couleur, `aria-pressed` sur la courante.
  - **Champ texte** : `#0F766E`, `0f766e`, `#0f7` donnent la bonne valeur et l'aperçu suit ; saisie connue en moins de 10 s (SC-004).
  - **Saisie invalide** : message en français, et en anglais sur `color-en` ; valeur précédente gardée.
  - **Contraste** : « 5,5:1 » et « conforme AA » ; `#99f6e4` donne « 1,3:1 » et « non conforme AA » ; la région polite n'est mise à jour qu'après la pause (`page.clock`) ; rien sur `color-bad-ref`.
  - **Formulaire** : `color-data` contient `primary=#0f766e` ; vide et `required` bloque l'envoi ; `form.reset()` rend la valeur de départ.
  - **Code** : `color-set` change l'aperçu sans `crInput` ni `crChange`.
  - **Réglages communs** : `readonly` atteignable sans modification, `disabled` hors du Tab, `size` à la hauteur d'un bouton `s`.
- [x] T026 [US3] Créer packages/core/src/components/cr-color-picker/ (tsx, css, color-picker-panel.css) et utils/color-view.tsx, selon data-model.md et research R7, R8 ; faire passer T025.
  - Reprend `fieldProps`, `FieldHeader`, `setFieldValidity` et `createPopup`, comme cr-date-picker.
  - La zone se suit au pointeur par `followPointer` ; sa position s'écrit en variables CSS pendant le geste.
  - Zones `label`, `control`, `button`, `panel`, `area`, `hue`, `swatch`, `contrast`, `hint`, `error`.
- [x] T027 [US3] Nommer la zone de nuances dans scripts/check-rtl.mjs (et dans `KEEP_INSIDE` de rtl-mirror.spec.ts si le test l'exige), avec sa raison : un dégradé de couleur, pas une mise en page. `pnpm check:rtl` passe.
- [x] T028 [US3] Ajouter `CrColorPicker` à components.ts. Puis :
  - deux cadres de capture (fermé avec contraste, panneau ouvert) dans advanced.tsx ;
  - un seuil de poids ;
  - la page docs/content/docs/composants/selecteur-couleur(.fr).mdx, avec la palette et le contraste.

**Checkpoint** : le sélecteur de couleur est livrable seul ; commit « Composants avancés : sélecteur de couleur (US3) ».

---

## Phase 6: User Story 4 - Éditeur de texte riche au périmètre strict (Priority: P4)

**Goal** : un champ de texte mis en forme, limité à six formats, dont la valeur ne contient jamais autre chose (FR-021 à FR-026, SC-005).

**Independent Test** : un formulaire avec un éditeur : chaque format à la souris et au clavier, un collage mis en forme ailleurs, la valeur envoyée.

- [x] T029 [P] [US4] Créer packages/core/test/rich-text.test.ts :
  - **`safeHref`** : `https://exemple.fr`, `http://…`, `mailto:a@b.fr`, `tel:+33…`, `/produits`, `#avis`, `../a` acceptés ; `javascript:alert(1)`, ` JavaScript:…`, `java\tscript:…`, `data:text/html…`, `vbscript:…`, `file:…` refusés ;
  - **`isEmptyHtml`** : `''`, `<p></p>`, `<p> </p><p><br></p>`, `<p>&nbsp;</p>` vides ; `<p>a</p>` non vide.
- [x] T030 [US4] Créer packages/core/src/utils/rich-text.ts (`safeHref`, `isEmptyHtml`) ; faire passer T029.
- [x] T031 [US4] Créer playground/next/tests/fixtures/paste/ : copies figées d'un collage Word, Google Docs et page web (titres, couleurs, tableaux, images, styles en ligne), plus un fichier d'attaques connues (`<img onerror>`, `<svg onload>`, `<a href="javascript:">`, `<script>`, `<style>`, `<iframe>`, commentaires conditionnels, attributs `on*`).
- [x] T032 [US4] Créer playground/next/tests/rich-text-clean.spec.ts, qui passe chaque fichier de T031 à `cleanHtml` dans la page :
  - la sortie ne contient que `p`, `br`, `strong`, `em`, `ul`, `ol`, `li` et `a` avec seulement `href` (SC-005) ;
  - le texte des titres et des cellules est gardé ; celui des scripts et des styles ne l'est pas ;
  - aucun script n'est exécuté (un drapeau global reste à faux) ;
  - `b` et `i` deviennent `strong` et `em`, `div` devient `p`.
- [x] T033 [US4] Créer packages/core/src/utils/rich-text-clean.ts (`cleanHtml`, research R10), exposé à la page de test par le composant ; faire passer T032.
- [x] T034 [US4] Créer playground/next/app/avances/rich-texts.tsx :
  - **Formulaire** `rich-form` : éditeur « Description du produit » `name="description"` avec une valeur initiale (paragraphe, gras, liste, lien), `required`, envoi, sortie `rich-data` ;
  - **Sorties** `rich-input` et `rich-change` ;
  - **Valeur sale** `rich-dirty` : `<h2>Titre</h2><img src=x onerror="window.hacked=1"><script>window.hacked=1</script><p>Texte</p>` ;
  - **Anglais** `rich-en`, **lecture seule** `rich-readonly`, **désactivé** `rich-disabled`.
- [x] T035 [US4] Créer playground/next/tests/rich-text.spec.ts :
  - **Gras et italique** : par bouton et par Ctrl+B, Ctrl+I ; `aria-pressed="true"` quand le curseur est dans le texte, `false` en dehors.
  - **Listes** : boutons et Ctrl+Maj+8, Ctrl+Maj+7 ; Entrée crée un élément, Entrée sur un élément vide sort de la liste.
  - **Liens** :
    - Ctrl+K ouvre le formulaire, `https://exemple.fr` crée le lien ;
    - curseur dans le lien : le formulaire est prérempli, l'adresse se modifie, « Retirer le lien » le retire ;
    - `javascript:alert(1)` est refusé avec un message en français, puis en anglais sur `rich-en`.
  - **Barre d'outils** : un seul arrêt de Tab, flèches entre les boutons, `role="toolbar"` nommé.
  - **Collage** : le fichier Word de T031 collé par `ClipboardEvent` donne une valeur réduite aux formats permis ; Ctrl+Z l'annule.
  - **Annuler** : Ctrl+Z et Ctrl+Maj+Z après un format.
  - **Valeur sale** : texte « Titre » gardé, pas d'image, `window.hacked` indéfini.
  - **Formulaire** : `rich-data` contient le HTML nettoyé ; `<p> </p>` et `required` bloque l'envoi ; `form.reset()` rend la valeur de départ.
  - **Champ** : `role="textbox"`, `aria-multiline="true"`, nommé par le libellé, décrit par l'aide et l'erreur.
- [x] T036 [US4] Créer packages/core/src/components/cr-rich-text/ (tsx, css) et utils/rich-text-view.tsx (barre, formulaire de lien), selon data-model.md et research R9 à R11 ; faire passer T035.
  - Tous les appels à `execCommand` passent par un seul `format(command, value?)`.
  - Zones `label`, `toolbar`, `control`, `link-form`, `hint`, `error`.
- [x] T037 [US4] Essayer l'éditeur à la main dans Firefox, et dans Safari si une machine est disponible. Consigner le résultat dans « Écarts » ; en cas d'échec, appliquer le repli du plan (zone dans le DOM léger). Fait par la spec 018 : l'éditeur est testé automatiquement dans Firefox et dans WebKit, le moteur de Safari ; Safari sur macOS et iOS n'a pas été essayé.
- [x] T038 [US4] Ajouter `rich-dirty` à `/avances/serveur` et un test à advanced-ssr.spec.ts : « Texte » et « Titre » visibles JavaScript coupé, aucune image ni script dans le HTML.
- [x] T039 [US4] Ajouter `CrRichText` à components.ts. Puis :
  - un cadre de capture (contenu formaté, formulaire de lien ouvert) dans advanced.tsx ;
  - un seuil de poids ;
  - la page docs/content/docs/composants/editeur-texte-riche(.fr).mdx, qui commence par le nettoyage côté serveur, puis la liste des formats et des raccourcis.

**Checkpoint** : l'éditeur est livrable seul ; commit « Composants avancés : éditeur de texte riche (US4) ».

---

## Phase 7: Polish & Cross-Cutting Concerns

- [x] T040 Créer playground/next/tests/advanced-a11y.spec.ts : axe sans violation sur `/avances` dans les deux thèmes et les deux langues (SC-001), avec le carrousel automatique, les panneaux, le panneau de couleur ouvert et le formulaire de lien ouvert, chacun limité à son hôte comme rtl-a11y.spec.ts.
- [x] T041 [P] Rubriques : les quatre pages dans docs/content/docs/composants/meta.json et meta.fr.json, à côté des composants voisins (carrousel près de l'image, panneaux près de la grille, les deux champs avec les formulaires).
- [x] T042 [P] Vérifier :
  - `pnpm check:lines`, `pnpm check:rtl`, `node packages/core/scripts/sizes.mjs`, `pnpm check:changesets`, `pnpm -s test:scripts` ;
  - `npx tsc --noEmit -p playground/next` ;
  - le diff : aucun nom d'employeur, aucune mention d'outil.
- [x] T043 Dérouler quickstart.md de bout en bout, une suite lourde à la fois :
  - Vitest ;
  - captures (images d'avant inchangées) ;
  - toute la suite e2e ;
  - build de la doc, pages vérifiées en français et en anglais.
- [x] T044 [P] Passer la ligne 017 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **Phase 1.** Les textes, icônes et changesets partagés sont arrivés avec l'histoire qui s'en sert, dans son commit, pas en phase 1. `iconPause` et `iconPlay` n'ont pas été ajoutés : `PauseToggle` dessine déjà son icône. T007 a confirmé que le DOM simulé lit `<template>.innerHTML`.
- **Carrousel.**
  - `canRun` ne prend pas « réduire les animations » : un carrousel sous cette préférence démarre arrêté (`stopped = 'user'`).
  - La zone du bouton pause s'appelle `toggle`, comme dans `PauseToggle`.
  - La fenêtre des diapositives est un arrêt de Tab (`role="group"` nommé « Diapositives »), que les flèches font défiler : axe demande qu'une zone qui défile soit atteignable au clavier. L'ordre de Tab est : pause, diapositive, précédente, indicateurs, suivante.
  - Le glissement au toucher est testé par un défilement programmé jusqu'à la diapositive voisine ; la molette horizontale de Playwright ne se fixe pas sur une diapositive.
  - Les avertissements en console (enfant ignoré) ne sont pas testés.
- **Panneaux.**
  - Le rendu serveur perd les attributs `slot` posés par le parent sur ses enfants, et construit les enfants un par un. Les tailles passent donc par une feuille de style dans le shadow DOM (`::slotted(cr-panel:nth-of-type(n))`), et les barres sont posées en absolu. Sans slots nommés, `aria-controls` ne peut pas viser un panneau du DOM léger : il est retiré.
  - `toggleAt` prend l'index du voisin qui reçoit la place.
  - Les tailles changent pendant le glissement ; seul `crResize` attend le relâchement.
- **Sélecteur de couleur.**
  - Le panneau, non modal, se ferme une fois le focus arrivé ailleurs : le fermer pendant `focusout` ramenait le focus au bouton aperçu. Un test vérifie que Tab sort du panneau vers le champ suivant.
  - Fermé, le panneau garde le `display: none` du navigateur : la grille ne s'applique qu'à `:popover-open`.
  - La teinte, la saturation et la luminosité restent décimales : arrondies, l'aller-retour perdait jusqu'à 2 unités par canal.
  - `colorWords` dit « clair » pour une couleur peu saturée et lumineuse, « grisé » pour une couleur peu saturée.
- **Éditeur.**
  - Le corpus de collages est dans `playground/next/tests/paste/`, pas `tests/fixtures/paste/` : `tests/fixtures.ts` existe déjà.
  - `cleanHtml` se teste en donnant chaque collage comme `value` à un éditeur de la page : pas de méthode publique ajoutée.
  - `cleanHtml` fait aussi : titres, citations et lignes de tableau en paragraphes ; espace entre cellules ; gras et italique lus dans les styles (Google Docs) ; un format qui contient des blocs s'efface ; paragraphes vides retirés.
  - La barre utilise des boutons natifs dans `cr-toolbar` : `cr-icon-button` en bascule inverse lui-même `pressed`, qui ne suivait plus l'état du texte.
  - React redonne `value` à chaque rendu, parfois en retard sur la frappe : l'éditeur ignore une valeur qu'il a lui-même émise, et ne réécrit le texte que s'il diffère.
  - `selectionchange` arrive après la frappe : la sélection gardée n'est rendue que si le focus est ailleurs.
  - Un lien dans le texte prend 4 px de marge verticale invisible : axe demande une cible de 24 px.
  - **T037 non fait** : aucun Firefox ni Safari sur la machine. À essayer à la main avant la fusion.
- **Rendu serveur.** `@stencil/react-output-target` 1.7.0 écrivait les props en attributs sans échapper les guillemets : une valeur contenant `"` sortait de son attribut, et pouvait ajouter un `on…` à l'élément. Passé en 1.9.0, qui les échappe. Le rendu met maintenant `c-id` après `class` : la regex de `number.spec.ts` l'accepte.
- **Poids.** Le seuil total passe de 272 900 à 303 700 octets. Seuils ajoutés : `cr-carousel` 24 000, `cr-carousel-item` 12 100, `cr-panel-group` 15 500, `cr-panel` 12 200, `cr-color-picker` 32 100, `cr-rich-text` 32 000.
- **Captures.** Chaque nouveau cadre décale ceux qui suivent : les références du menu contextuel ouvert et de la barre d'outils ont été régénérées (décalage d'un sous-pixel, rien d'autre) ; le panneau de couleur ouvert s'ouvre désormais sous son champ. La police des captures n'a pas de gras : `strong` y reste maigre.

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1** : aucune dépendance.
- **Phase 2** : après T002. T007 avant T033.
- **US1 à US4** : après la phase 2. Elles sont indépendantes entre elles ; l'ordre de priorité sert au MVP.
- **Phase 7** : après les histoires livrées.

### Within Each User Story

- Écrire le test d'abord et le voir échouer. La page `/avances` n'importe la section d'une histoire qu'avec elle, pour que le playground se construise à chaque étape.
- Construire core (deux fois pour un nouveau composant), react, puis le playground (mode compile en local, et `tsc --noEmit`), avant les e2e et les captures.
- Captures existantes sans régénération après chaque phase ; seules les nouvelles sont ajoutées, relues une à une.

### Parallel Opportunities

- Phase 1 : T001 à T004.
- Tests unitaires : T008, T015, T022 et T029 dès la phase 2.
- US1 à US4 : fichiers différents, sauf components.ts, size-limits.json, advanced.tsx, `PARTS`, la page `/avances` et sa page serveur, modifiés en fin de phase.
- Phase 7 : T041 et T042.

---

## Parallel Example: logique pure des quatre histoires

```bash
Task: "T008 [US1] packages/core/test/carousel.test.ts"
Task: "T015 [US2] packages/core/test/panels.test.ts"
Task: "T022 [US3] packages/core/test/color.test.ts"
Task: "T029 [US4] packages/core/test/rich-text.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phases 1 et 2 : changesets, textes, icônes, `PauseToggle`, pages `/avances`, vérification du DOM simulé.
2. Phase 3 : US1. Arrêt pour valider : le carrousel au clavier, au toucher, et sans défilement avec « réduire les animations ».

### Incremental Delivery

- Une branche et une PR par défaut, un changeset par composant (research R1).
- Un commit par histoire, qui contient aussi sa doc, sa capture et son seuil : chacune se retire en annulant son commit, ou part seule dans sa propre PR. Les fichiers partagés prennent dans chaque commit la part de son histoire.
