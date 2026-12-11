# Implementation Plan: Composants avancés

**Branch**: `017-composants-avances` | **Date**: 2026-12-11 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/017-composants-avances/spec.md`

## Summary

Quatre composants indépendants, chacun dans son commit et son changeset :

- **`cr-carousel` et `cr-carousel-item`** :
  - un défileur natif à accroche, donc le glissement au toucher et le rendu serveur sont gratuits ;
  - le motif APG « Carousel » à boutons ;
  - un défilement automatique désactivé par défaut. Quand l'application l'active, il a un bouton pause, s'arrête au survol, au focus et onglet masqué, et ne démarre jamais avec « réduire les animations ».
- **`cr-panel-group` et `cr-panel`** :
  - des tailles en pourcentage posées dès le rendu ;
  - une barre au motif APG « Window Splitter » : pointeur, clavier, Entrée pour replier ;
  - `crResize` à la fin du geste pour que l'application garde les tailles.
- **`cr-color-picker`** :
  - un champ de formulaire comme `cr-date-picker` : saisie hexadécimale et panneau avec zone de nuances, teinte et palette ;
  - un contraste WCAG facultatif, affiché et annoncé.
- **`cr-rich-text`** :
  - un champ de formulaire sur `contenteditable` et `execCommand`, sans dépendance ;
  - une barre `cr-toolbar` ;
  - un nettoyage par liste blanche à l'entrée, au collage et à la sortie.

## Technical Context

**Language/Version**: TypeScript 5, TSX, CSS, Stencil 4.45.2.

**Primary Dependencies** :
- **Composant existant** : `cr-toolbar` (barre de l'éditeur).
- **Utilitaires existants** :
  - `utils/pause-toggle.tsx` (carrousel), `utils/drawer-move.ts` (`followPointer`), `utils/slot-items.ts` ;
  - `utils/field-props.ts`, `utils/field.tsx`, `utils/validation.ts`, `utils/popup.ts` (deux champs) ;
  - `utils/dir.ts` (`logicalKey`, `isRtl`), `utils/i18n.ts`, `icons/paths.ts`.

Aucune dépendance nouvelle (R9).

**Storage**: aucun. Garder les tailles des panneaux revient à l'application.

**Testing** :
- **Vitest** : `carousel.test.ts`, `panels.test.ts`, `color.test.ts`, `rich-text.test.ts`.
- **Playwright e2e**, page `/avances` :
  - `carousel.spec.ts`, `panels.spec.ts`, `color-picker.spec.ts`, `rich-text.spec.ts` ;
  - `rich-text-clean.spec.ts` : le corpus de collages et d'attaques (R10) ;
  - `advanced-a11y.spec.ts` (axe, deux thèmes, deux langues) ;
  - `advanced-ssr.spec.ts` (JavaScript coupé, page `/avances/serveur`).
- **Captures** (spec 011) : un cadre par composant, de gauche à droite et de droite à gauche.
- **Poids** : un seuil par balise.

**Target Platform**: navigateurs à jour (Chromium testé), rendu serveur des balises, React et Next.js.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals** :
- le glissement d'une barre suit le pointeur à chaque image : une écriture de style par mouvement, aucun rendu Stencil pendant le geste ;
- la mise à jour de l'aperçu de couleur pendant un glissement suit la même règle.

**Constraints** :
- les composants existants sont inchangés, sauf `PauseToggle`, qui reçoit un libellé facultatif ;
- version mineure ;
- fichiers de moins de 200 lignes : les vues vont dans `utils/*-view.tsx` ;
- doc en français et en anglais ;
- droite à gauche dès le départ (constitution 1.1.0) ;
- aucun `:scope` dans le code lu au rendu serveur.

**Scale/Scope** :
- 6 balises ;
- 4 utilitaires purs, `rich-text-clean.ts`, 2 fichiers de textes, 6 icônes ;
- 7 fichiers e2e, 4 fichiers Vitest ;
- 4 pages de doc × 2 langues ;
- 4 changesets.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Motifs APG « Carousel », « Window Splitter », « Toolbar » ; slider et curseur natif pour la couleur. `label` obligatoire partout. Contraste calculé, conformité dite en texte ; indicateur courant marqué autrement que par la couleur. Défilement automatique : voir « Complexity Tracking ». | Conforme avec justification |
| II. Web Components d'abord | Six composants Stencil et leurs enveloppes React. Les deux champs sont associés au formulaire (valeur, validation, réinitialisation). Rendu serveur vérifié JavaScript coupé. | Conforme |
| III. Petit et lisible | Aucune dépendance : défilement natif, `execCommand`, `<template>` pour analyser le HTML. Réutilisation de `followPointer`, `PauseToggle`, `createPopup`, `cr-toolbar`, `fieldProps`. Calculs en fonctions pures. | Conforme |
| IV. Personnalisable par les tokens | Couleurs, espacements, rayons et tailles en tokens. Variables propres et `part` documentés. Deux thèmes. | Conforme |
| V. Testé à chaque niveau | Vitest, e2e, axe, captures, poids, rendu serveur. Le défilement automatique est testé avec l'horloge de Playwright, sans attente réelle. | Conforme |
| VI. Bilingue | Textes intégrés en français et en anglais (R13). Doc et démos dans les deux langues. | Conforme |
| VII. Publication maîtrisée | Un changeset `minor` par composant (core, react), au format bilingue. | Conforme |
| Droite à gauche | Propriétés logiques, `logicalKey` sur les flèches des barres, chevrons en `data-dir-icon`, delta du pointeur inversé. Une exception nommée : la zone de nuances (R7). | Conforme |

**Re-check après Phase 1** : seul `PauseToggle` change, par une prop facultative ; `cr-background` et `cr-weather` gardent le même rendu. Toujours conforme, avec la justification ci-dessous.

## Project Structure

### Documentation (this feature)

```text
specs/017-composants-avances/
├── plan.md               # Ce fichier
├── research.md           # Décisions R1 à R14
├── data-model.md         # API des six balises et logique pure
├── quickstart.md         # Guide de validation
├── contracts/
│   └── composants-avances.md   # Usage, garanties, touches, accessibilité
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/src/
├── components/cr-carousel/                       # NOUVEAU
├── components/cr-carousel-item/                  # NOUVEAU (contenu seul)
├── components/cr-panel-group/                    # NOUVEAU
├── components/cr-panel/                          # NOUVEAU (contenu seul)
├── components/cr-color-picker/                   # NOUVEAU (tsx, css, panel css)
├── components/cr-rich-text/                      # NOUVEAU (tsx, css)
├── utils/carousel.ts, carousel-view.tsx          # NOUVEAU
├── utils/panels.ts                               # NOUVEAU
├── utils/color.ts, color-view.tsx                # NOUVEAU
├── utils/rich-text.ts, rich-text-clean.ts, rich-text-view.tsx   # NOUVEAU
├── utils/messages-advanced-{en,fr}.ts, i18n-advanced.ts         # NOUVEAU
├── utils/pause-toggle.tsx                        # libellé facultatif
└── icons/paths.ts                                # 6 icônes
packages/core/test/{carousel,panels,color,rich-text}.test.ts     # NOUVEAU
packages/core/size-limits.json                    # 6 seuils
packages/core/scripts/check-rtl.mjs               # exception : zone de nuances
packages/react/src/components.ts                  # 6 enveloppes

playground/next/
├── app/avances/…                                 # NOUVEAU, une section par composant, plus serveur/
├── app/captures/advanced.tsx                     # NOUVEAU, à la fin de la page
└── tests/{carousel,panels,color-picker,rich-text,rich-text-clean,advanced-a11y,advanced-ssr}.spec.ts   # NOUVEAU

docs/content/docs/composants/{carrousel,panneaux-redimensionnables,selecteur-couleur,editeur-texte-riche}(.fr).mdx   # NOUVEAU
docs/demos/… et docs/demos/en/…                   # démos nouvelles
.changeset/{carrousel,panneaux-redimensionnables,selecteur-couleur,editeur-texte-riche}.md
```

**Structure Decision** :
- Monorepo existant, sans nouveau paquet.
- Chaque composant suit la structure des autres. La logique pure va dans `utils/`, testée en Vitest, comme `tree.ts` (spec 016).

## Ordre de réalisation

1. **Socle** :
   - textes, icônes, `PauseToggle` avec libellé ;
   - page `/avances` et sa page serveur ;
   - le test de `cleanHtml` dans le DOM simulé du rendu serveur (R12), avant tout le reste de l'US4, parce qu'il décide de l'architecture de l'éditeur.
2. **US1** (P1) : `cr-carousel` ; un commit.
3. **US2** (P2) : `cr-panel-group` ; un commit.
4. **US3** (P3) : `cr-color-picker` ; un commit.
5. **US4** (P4) : `cr-rich-text` :
   - le nettoyage et son corpus d'abord ;
   - puis les formats, puis les liens, puis le collage ;
   - un commit.
6. **Finitions** : doc, captures, poids, axe, droite à gauche, puis toute la suite.

Chaque commit d'US contient son composant, ses tests, sa démo, sa page de doc, son seuil et son changeset : il peut partir dans sa propre PR (R1).

## Risques

- **Éditeur dans un shadow DOM** :
  - `execCommand` et la sélection s'y comportent bien dans Chromium, moins sûrement dans Firefox et Safari ;
  - repli prévu : la zone `contenteditable` passe dans le DOM léger de l'hôte, rangée dans un slot. Le reste ne change pas.
  - Le rapport de la PR dira quels navigateurs ont été essayés à la main.
- **`execCommand` obsolète** : présent partout, sans remplaçant. Le risque est accepté. Tous les appels passent par un seul utilitaire (`format(command)`), qu'un remplaçant changerait seul.
- **Nettoyage au rendu serveur** : vérifié au socle (R12). Sans `<template>` utilisable, le serveur affiche le texte seul, et le HTML nettoyé arrive au chargement.
- **Collage** : les formats de Word et de Google Docs changent. Le corpus de test est une copie figée ; un nouveau cas trouvé s'y ajoute.
- **Défilement natif** :
  - `scrollend` manque dans certaines versions de Safari ; là où il manque, un délai de 100 ms après le dernier `scroll` le remplace ;
  - l'accroche demande `scroll-snap-stop: always` pour ne pas sauter deux diapositives d'un geste vif.
- **Horloge des tests** : le défilement automatique se teste avec `page.clock`, pour ne dépendre d'aucune durée réelle (principe V).
- **Build local complet du playground** : il plante à la génération statique (constaté aux specs 015 et 010). On reste en mode compile, avec `tsc` en plus.

## Complexity Tracking

| Violation | Pourquoi c'est nécessaire | Alternative plus simple écartée parce que |
|---|---|---|
| Principe I : « les animations ne partent jamais au chargement ». Le carrousel avec `autoplay` défile dès l'affichage. | FR-009 et le scénario 5 de l'US1 : la bannière de promotions tourne seule. C'est l'application qui le demande, `autoplay` est faux par défaut. Le défilement a un bouton pause en premier, s'arrête au survol et au focus, et ne part jamais avec « réduire les animations » (WCAG 2.2.2). | Attendre une première action avant de démarrer contredit le scénario 5 ; refuser l'option renvoie les applications vers des carrousels moins accessibles. |
