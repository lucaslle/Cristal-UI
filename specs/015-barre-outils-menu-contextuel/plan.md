# Implementation Plan: Barre d'outils et menu contextuel

**Branch**: `015-barre-outils-menu-contextuel` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/015-barre-outils-menu-contextuel/spec.md`

## Summary

Deux composants :

- **`cr-toolbar`** : une barre d'outils qui forme un seul arrêt de Tab sur les contrôles écrits par l'application.
  - Un `tabindex` mobile est posé sur ses enfants directs.
  - Les flèches de l'axe déplacent le focus, avec bouclage ; Début et Fin vont aux extrémités ; les contrôles désactivés sont sautés.
  - En revenant dans la barre, on retrouve le dernier contrôle focalisé.
  - Un contrôle qui traite déjà une flèche la garde.
- **`cr-context-menu`** : une zone qui ouvre le menu de Cristal au clic droit, à la touche Menu, à Maj+F10 et à l'appui long.
  - Le signal `crSelect` donne la valeur choisie et l'élément d'origine, qui reprend le focus.
  - Le clavier et la liste du menu sont extraits de `cr-menu` dans deux utilitaires, pour être partagés et non recopiés.

Les 4 barres écrites à la main dans le dépôt passent à `cr-toolbar`.

## Technical Context

**Language/Version**: TypeScript 5, TSX, CSS, Stencil 4.45.2.

**Primary Dependencies** :
- `utils/popup.ts` (`createPopup`), `utils/popup-view.tsx` (`PopupPanel`) ;
- `utils/listbox.ts` (`readOptions`, `watchOptions`, `keyMove`, `edgeIndex`, `matchIndex`, `placeBelowOrAbove`, `followAnchor`) ;
- `utils/selection.ts` (`nextTyped`) et `utils/states.ts` ;
- `cr-menu.css` et les CSS de fenêtre partagés ;
- `cr-divider` (spec 014).

Aucune dépendance nouvelle.

**Storage**: aucun.

**Testing** :
- **Vitest** : `utils/toolbar.ts` et `utils/menu-keys.ts`.
- **Playwright e2e**, page `/outils` :
  - `toolbar.spec.ts`, `context-menu.spec.ts` et `tools-a11y.spec.ts` (axe, deux thèmes) ;
  - l'appui long en contexte tactile, par CDP ;
  - `menu.spec.ts` inchangé.
- **Captures** (spec 011) : un cadre de barre, et le menu contextuel ouvert.
- **Poids** : un seuil par composant.

**Target Platform**: navigateurs à jour (Chromium testé), rendu serveur des balises, React et Next.js.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: aucun calcul au-delà d'un parcours des enfants directs à chaque changement.

**Constraints** :
- comportement de `cr-menu` et ses tests inchangés (SC-006) ;
- version mineure ;
- fichiers de moins de 200 lignes ;
- doc en français et en anglais.

**Scale/Scope** :
- 2 composants, 3 utilitaires (`toolbar.ts`, `menu-keys.ts`, `menu-view.tsx`) ;
- 3 fichiers e2e, 2 fichiers Vitest ;
- 2 pages de doc × 2 langues ;
- 4 barres migrées.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Modèles APG « Toolbar » et « Menu ». Barre nommée et orientée. Menu contextuel au clavier (Menu, Maj+F10), focus rendu à l'élément d'origine. Menu du navigateur gardé dans les champs. La doc rappelle de rendre les actions atteignables autrement. Axe, deux thèmes. | Conforme |
| II. Web Components d'abord | Deux composants Stencil et leurs enveloppes React. Contrôles et zone dans le DOM léger, rendus par le serveur. | Conforme |
| III. Petit et lisible | Le menu contextuel partage le clavier et la liste de `cr-menu`. Le placement et la fermeture viennent de `createPopup`. Pas de dépendance. | Conforme |
| IV. Personnalisable par les tokens | Écart de la barre en token et en variable ; le menu garde les variables de `cr-menu`. | Conforme |
| V. Testé à chaque niveau | Vitest, e2e (souris, clavier, toucher), axe, captures, poids. Les tests du menu restent inchangés. | Conforme |
| VI. Bilingue | Doc et démos dans les deux langues. Aucun texte intégré nouveau : les noms viennent de `label`. | Conforme |
| VII. Publication maîtrisée | Changeset `minor` (core, react), au format bilingue. | Conforme |

**Re-check après Phase 1** : l'extraction ne change ni l'API ni le rendu de `cr-menu`. `menu.spec.ts`, les captures du menu ouvert et `tokens-motion.spec.ts` sont lancés avant et après. Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/015-barre-outils-menu-contextuel/
├── plan.md               # Ce fichier
├── research.md           # Décisions R1 à R10
├── data-model.md         # API des deux composants et du menu partagé
├── quickstart.md         # Guide de validation
├── contracts/
│   └── barre-outils-menu-contextuel.md   # Usage, garanties, touches, accessibilité
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/src/
├── components/cr-toolbar/                   # NOUVEAU
├── components/cr-context-menu/              # NOUVEAU (styles : ceux de cr-menu)
├── components/cr-menu/cr-menu.tsx           # passe par menu-keys.ts et menu-view.tsx
├── utils/toolbar.ts                         # NOUVEAU : toolbarMove
├── utils/menu-keys.ts                       # NOUVEAU : menuKey
├── utils/menu-view.tsx                      # NOUVEAU : MenuPanel
└── utils/listbox.ts                         # type de l'ancre élargi à getBoundingClientRect
packages/core/test/{toolbar,menu-keys}.test.ts   # NOUVEAU
packages/core/size-limits.json               # 2 seuils
packages/react/src/components.ts             # 2 enveloppes

playground/next/
├── app/outils/page.tsx                      # NOUVEAU
├── app/icon-button-demo.tsx                 # barre → CrToolbar
├── app/captures/…                           # cadre de barre, à la fin
└── tests/{toolbar,context-menu,tools-a11y}.spec.ts   # NOUVEAU ; visual/overlays.spec.ts : menu contextuel ouvert

docs/content/docs/composants/{barre-d-outils,menu-contextuel}(.fr).mdx   # NOUVEAU
docs/demos/… et docs/demos/en/…              # démos nouvelles ; icon-button-toggle → CrToolbar
docs/components/home/hero-stage.tsx          # barre → CrToolbar
.changeset/barre-outils-menu-contextuel.md
```

**Structure Decision**: monorepo existant, sans nouveau paquet. Chaque composant suit la structure des autres. Le comportement partagé avec `cr-menu` va dans `utils/`, comme `collapse.ts` (spec 014).

## Ordre de réalisation

1. **Utilitaires purs et leurs tests** : `toolbarMove`, `menuKey`.
2. **US1** (P1) : `cr-toolbar`, puis les 4 barres migrées.
3. **US2** (P2) : `menu.spec.ts` et les captures du menu lancés d'abord, puis l'extraction de `menu-keys.ts` et `menu-view.tsx` (garde-fou relancé), puis `cr-context-menu` à la souris et au clavier.
4. **US3** (P3) : l'appui long.
5. **Doc, captures, poids, axe**, puis toute la suite.

## Risques

- **`tabindex` négatif sur un hôte en `delegatesFocus`** : la règle de HTML sort tout le shadow DOM de la tabulation, mais elle est à vérifier contrôle par contrôle (`cr-button`, `cr-icon-button`, `cr-menu`, `cr-select`). Le premier test de `toolbar.spec.ts` compte les appuis sur Tab pour traverser la barre (SC-001).
- **Infobulle du bouton-icône** : elle s'affiche au focus, donc à chaque flèche dans la barre. C'est le comportement voulu (le nom de l'outil), à vérifier dans la capture et avec axe.
- **Touche Menu et `contextmenu`** : selon le système, Chromium envoie `contextmenu` au `keydown` ou au `keyup` de la touche Menu. La fenêtre de 500 ms couvre les deux, et le test vérifie qu'un seul menu s'ouvre.
- **Appui long** : Playwright n'a pas d'appui long. Les événements tactiles passent par CDP, et le geste réel sur tablette n'est pas vérifié. Firefox et Safari ne sont pas testés.
- **Extraction dans `cr-menu`** : le bouton, les déclencheurs personnalisés (`slot="trigger"`) et l'avatar restent dans `cr-menu` ; seuls le clavier du panneau et la liste sont extraits.
- **Build local du playground** : mode compile, comme pour les specs précédentes.

## Complexity Tracking

Aucune violation de la constitution à justifier.
