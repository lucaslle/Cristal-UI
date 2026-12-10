# Implementation Plan: Lecture de droite à gauche

**Branch**: `010-lecture-droite-gauche` | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/010-lecture-droite-gauche/spec.md`

## Summary

Les composants de Cristal suivent le sens de lecture de leur conteneur, sans réglage :

- **Mise en page** : tous les styles passent aux propriétés logiques. Les mouvements horizontaux prennent un signe posé par `:host(:dir(rtl))`.
- **Clavier** : un utilitaire `logicalKey` échange les flèches gauche et droite à l'entrée des composants où elles disent « précédent / suivant ». Celles qui déplacent un objet à l'écran gardent leur sens.
- **Icônes** : les icônes directionnelles sont retournées par une règle de style partagée.
- **Panneaux** : le placement commun s'aligne sur le bord droit de l'ancre ; l'infobulle passe en `inline-start` / `inline-end`.
- **Nombres et saisies** : chiffres et dates isolés, saisies de chiffres gardées de gauche à droite.

Le contrôle `check:rtl` et une vérification géométrique du miroir rendent la règle mesurable, et la gardent pour les composants à venir.

## Technical Context

**Language/Version**: TypeScript 5, TSX, CSS, Stencil 4.45.2.

**Primary Dependencies** :
- **Plateforme** : propriétés logiques CSS, `:dir()`, `:host(:dir())`, `unicode-bidi: isolate`. Vérifiés dans Chromium 158 à travers des shadow DOM imbriqués (research R1).
- **Existant réutilisé** :
  - `placeBelowOrAbove` (`utils/listbox.ts`), le placement de tous les panneaux ;
  - `global/tooltip.css` ;
  - les fonctions de clavier pures (`keyMove`, `toolbarMove`, `treeKey`, celles du calendrier, du tableau, de la grille) ;
  - `scripts/check-lines.mjs`, le modèle de `check-rtl.mjs`.

Aucune dépendance nouvelle.

**Storage**: aucun.

**Testing** :
- **Vitest** : `utils/dir.ts`, avec un `getComputedStyle` simulé (Vitest tourne sans DOM). Le placement des panneaux se vérifie en e2e.
- **Playwright e2e** :
  - `rtl-mirror.spec.ts`, la géométrie de chaque cadre de `/captures`, en gauche à droite puis avec `?dir=rtl` (R10) ;
  - `rtl-keys.spec.ts`, et au besoin un second fichier pour rester sous 200 lignes : un test par composant du tableau des touches (SC-003) ;
  - `rtl-panels.spec.ts` : listes, menus, menu contextuel, infobulles, près des deux bords ;
  - `rtl-motion.spec.ts` : onglets, mois du calendrier, notification, tiroir, par leur point de départ ;
  - `rtl-numbers.spec.ts` : nombre animé, pourcentage négatif, montant, code, carte, date ;
  - `rtl-a11y.spec.ts` : axe en droite à gauche, deux thèmes ;
  - le rendu serveur de `/captures?dir=rtl`, JavaScript coupé : le miroir est là au premier affichage.
- **Captures** : les références existantes, inchangées (SC-005), et une référence `--rtl` par cadre, thème clair.
- **Poids** : seuils existants. Seul `cr-date-picker` est proche du sien (R13).

**Target Platform**: navigateurs à jour (Chromium testé), rendu serveur des balises, React et Next.js.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: aucun coût mesurable. Le style fait le miroir ; le code lit le sens une fois par touche ou par placement.

**Constraints** :
- gauche à droite identique au pixel près, aucun test existant modifié (FR-002, SC-005) ;
- aucune API publique nouvelle ; version mineure ;
- fichiers de moins de 200 lignes ;
- doc en français et en anglais ;
- aucun sélecteur `:scope` dans le code lu au rendu serveur.

**Scale/Scope** :
- 104 déclarations physiques dans 41 fichiers de style, et 21 fichiers de mouvement ;
- 12 gestionnaires de flèches ;
- 6 emplacements d'icônes directionnelles, dont la flèche de retour de la recherche ;
- 1 placement de panneau et 1 style d'infobulle ;
- 3 calculs au pointeur (colonne, grille, tiroir).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Flèches échangées selon les motifs APG. Ordre du DOM inchangé pour les lecteurs d'écran. Nombres et codes lisibles dans l'ordre. Axe en droite à gauche, deux thèmes. | Conforme |
| II. Web Components d'abord | Tout se fait dans les composants Stencil, par le style hérité. Rien côté React, juste dès le rendu serveur. | Conforme |
| III. Petit et lisible | Propriétés logiques à la place des physiques, sans code en plus. Un utilitaire de deux fonctions, une règle d'icône, un script de contrôle. | Conforme |
| IV. Personnalisable par les tokens | Aucun token ni variable publique nouvelle ; `--_dir` reste interne. | Conforme |
| V. Testé à chaque niveau | Vitest, e2e par composant, géométrie du miroir, captures, axe, rendu serveur, contrôle des styles. | Conforme |
| VI. Bilingue | Doc et démos dans les deux langues ; aucun texte intégré nouveau. | Conforme |
| VII. Publication maîtrisée | Un changeset `minor` pour `@cristal-ui/core`, au format bilingue. | Conforme |

**Amendement** : la règle « styles en propriétés logiques, flèches logiques échangées, icônes directionnelles retournées » entre dans les contraintes techniques de la constitution (version 1.1.0, FR-019).

**Re-check après Phase 1** : aucune API ne change. Le rendu de gauche à droite est gardé par les captures existantes. Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/010-lecture-droite-gauche/
├── plan.md               # Ce fichier
├── research.md           # Décisions R1 à R13, état des lieux recompté
├── data-model.md         # Sens, utilitaire, touches, icônes, panneaux, exceptions
├── quickstart.md         # Guide de validation
├── contracts/
│   └── lecture-droite-gauche.md   # Garanties pour une application
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/src/
├── utils/dir.ts                      # NOUVEAU : isRtl, logicalKey
├── global/dir-icon.css               # NOUVEAU : retournement des icônes directionnelles
├── global/*.css                      # propriétés logiques (field, field-error, popup, tooltip)
├── components/*/*.css                # propriétés logiques, signe --_dir des mouvements
├── components/cr-{segmented,radio-group,rating,accordion,input}/  # logicalKey
├── components/cr-{pagination,breadcrumb,sidebar,tree}/…, utils/calendar-view.tsx  # data-dir-icon
├── components/cr-number/cr-number.css           # chiffres de gauche à droite
├── components/cr-{otp,card-input,quantity,date-picker,…}/  # saisies de gauche à droite
├── components/cr-drawer/cr-drawer.tsx            # coin de redimensionnement, shortcut retiré
└── utils/{listbox,table-pointer,table-keys,toolbar,tree,date,grid-keys,grid-drag}.ts   # sens au placement, au pointeur, aux appelants des touches
packages/core/test/dir.test.ts        # NOUVEAU

scripts/check-rtl.mjs                 # NOUVEAU : pnpm check:rtl, en CI
.specify/memory/constitution.md       # règle de droite à gauche, 1.1.0

playground/next/
├── app/captures/page.tsx             # ?dir=rtl lu par le serveur
└── tests/rtl-*.spec.ts, tests/visual/rtl.spec.ts   # NOUVEAUX

docs/content/docs/lecture-droite-gauche(.fr).mdx    # NOUVEAU, dans meta(.fr).json après « densite »
docs/demos/(en/)rtl-*.tsx                           # NOUVEAU
.changeset/lecture-droite-gauche.md                 # minor, core
```

**Structure Decision** :
- les fichiers de style sont repris un à un, sans renommage ;
- la logique de clavier reste en gauche à droite, et seul l'appelant traduit la touche ;
- aucune page de playground nouvelle : `?dir=rtl` sur `/captures`, et `dir` posé par les tests ailleurs.

## Ordre de réalisation

1. **Outils** : `check-rtl.mjs` (il liste les 104 déclarations) ; `?dir=rtl` sur `/captures` ; `rtl-mirror.spec.ts`, qui échoue sur la plupart des cadres.
2. **US1, mise en page** : propriétés logiques et signe `--_dir`, composant par composant, jusqu'à zéro au contrôle et au miroir. Les captures existantes doivent rester identiques à chaque étape.
3. **US2, clavier** : `utils/dir.ts` et son test, puis un test e2e et l'appel à `logicalKey` par composant ; grille, colonne et tiroir au pointeur.
4. **US3, icônes** : `dir-icon.css` et `data-dir-icon`.
5. **US4, panneaux** : `placeBelowOrAbove`, puis l'infobulle.
6. **US5, nombres et saisies** : isolation, saisies de gauche à droite.
7. **Fin** : axe, références `--rtl`, doc, constitution, changeset, poids.

## Risques

- **Différence en gauche à droite** : une propriété logique mal choisie, par exemple `inset-inline` à la place de `left` sur un élément centré par `translate`. La suite de captures existante, lancée sans mise à jour après chaque lot de fichiers, la révèle.
- **Faux écarts du miroir** : le texte de droite à gauche peut changer l'ordre d'une ponctuation, pas la largeur d'un élément. Seules les boîtes d'éléments sont comparées, jamais les nœuds de texte.
- **Poids de `cr-date-picker`** : 103 octets de marge. `logicalKey` est importée seule ; au besoin, le seuil est relevé dans la PR avec sa mesure (R13).
- **Navigateurs** : seul Chromium est testé. `:dir()` est pris en charge par Firefox et Safari 16.4 et plus ; la doc le signale.
- **Taille du chantier** : 41 fichiers de style. Le contrôle `check:rtl` donne la liste à vider ; les histoires restent livrables dans l'ordre, la mise en page d'abord.

## Complexity Tracking

Aucune violation de la constitution à justifier.
