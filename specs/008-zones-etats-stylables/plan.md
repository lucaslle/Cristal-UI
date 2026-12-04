# Implementation Plan: Zones et états stylables

**Branch**: `008-zones-etats-stylables` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/008-zones-etats-stylables/spec.md`

## Summary

Rendre stylables depuis la page les états des composants et les parties qui manquent, sans rien changer au rendu par défaut.

- **États** : par les états personnalisés du navigateur (`ElementInternals.states`, ciblés par `:state(nom)`).
  - **Les 16 champs** : `invalid`, `user-invalid`, `required`, `disabled`, `readonly` et `empty`, calculés en un seul point, là où chaque champ met déjà à jour sa validité.
  - **Choix binaires** : `checked`, `indeterminate`.
  - **Les 9 composants à panneau** : `open`.
  - **Boutons** : `disabled`, `loading`, `pressed`.
  - **Glisser** : `drag-over`, `dragging`.
- **Zones nouvelles** : 10 sur le tableau (dont `selected` pour la sélection), 3 sur la grille déplaçable, 3 sur le nombre animé, 4 sur les étapes de traitement.
- **Documentation** : une balise `@state` reprise dans une section « États » de la référence d'API, et une section de la page « Thème ».

## Technical Context

**Language/Version**: TypeScript 5, Stencil 4.45.2, CSS.

**Primary Dependencies** :
- `ElementInternals.states` (Chrome 125, Firefox 126, Safari 17.4) ;
- `@AttachInternals()` de Stencil, sans `formAssociated` pour les composants qui ne sont pas des champs ;
- `docs-json` (`docsTags`) et `ApiReference`.

Aucune dépendance nouvelle.

**Storage**: N/A.

**Testing** :
- **Vitest** : `setStates`, `isEmpty`.
- **Playwright e2e** sur une page `/etats` : `field-states.spec.ts`, `component-states.spec.ts` et `parts.spec.ts`.
- **Captures** de la spec 011 sans régénération.

**Target Platform**: navigateurs à jour. Les navigateurs plus anciens ignorent les règles `:state()`. Rendu serveur sans état.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: un appel `setStates` par rendu, quelques `add` et `delete` sur un ensemble, sans effet mesurable. Les poids restent dans leurs seuils.

**Constraints** :
- rendu par défaut identique (aucun style de Cristal ne dépend des nouveaux états) ;
- aucune rupture ;
- fichiers de moins de 200 lignes ;
- doc en français et en anglais.

**Scale/Scope** :
- 16 champs, 2 choix binaires, 9 panneaux, 2 boutons et 2 composants à glisser, soit 29 composants touchés ;
- 4 composants qui reçoivent des zones ;
- 1 utilitaire ;
- 1 page de playground et 3 fichiers e2e.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Les états ne changent ni rôles ni attributs ARIA ; `user-invalid` suit le moment où le message d'erreur apparaît ; axe dans les suites existantes. | Conforme |
| II. Web Components d'abord | Mécanisme standard des éléments personnalisés (`CustomStateSet`), utilisable en HTML, Vue et Angular ; rien de propre à React. | Conforme |
| III. Petit et lisible | Un utilitaire de quelques fonctions ; un seul point de calcul pour les champs ; zones choisies par sens, pas par structure (FR-017). | Conforme |
| IV. Personnalisable par les tokens | Les états et les zones complètent les variables de la spec 007 : `:state(user-invalid)` peut régler `--cr-field-background`. | Conforme |
| V. Testé à chaque niveau | Vitest pour la logique pure ; e2e par famille ; captures sans régénération. | Conforme |
| VI. Bilingue | Sections « États » et page « Thème » en français et en anglais. | Conforme |
| VII. Publication maîtrisée | Changeset `minor` ; aucun attribut retiré. | Conforme |

**Re-check après Phase 1** :
- **`@AttachInternals()` sur des composants qui ne sont pas des champs** (menu, panneaux, accordéon, grille) : un essai jetable le confirme en tête d'implémentation.
- **`custom-elements.json`** ne liste pas encore les états, faute de prise en charge par Stencil (research R7).

Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/008-zones-etats-stylables/
├── plan.md                  # Ce fichier
├── research.md              # Décisions R1 à R9
├── data-model.md            # États, vide, zones nouvelles
├── quickstart.md            # Guide de validation
├── contracts/
│   └── etats-et-zones.md    # Usage, garanties, limites
├── checklists/
│   └── requirements.md      # Qualité de la spec
└── tasks.md                 # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/src/
├── utils/states.ts                       # NOUVEAU : setStates, isEmpty, fieldStates
├── utils/validation.ts                   # setFieldValidity appelle fieldStates
├── components/cr-*/cr-*.tsx              # @state, @AttachInternals (panneaux, grille), setStates au rendu
├── components/cr-table/*.tsx, utils/table*.tsx   # zones du tableau
├── components/cr-grid-layout/…, cr-number/…, cr-progress-steps/…   # zones
packages/core/test/states.test.ts         # NOUVEAU

playground/next/
├── app/etats/page.tsx (+ sections)       # NOUVEAU
└── tests/{field-states,component-states,parts}.spec.ts   # NOUVEAU

docs/
├── components/api-reference.tsx         # + section « États »
└── content/docs/theme(.fr).mdx           # + états stylables

.changeset/zones-etats-stylables.md
```

**Structure Decision**: monorepo existant, sans nouveau paquet. La logique commune va dans `utils/states.ts`, et chaque composant appelle `setStates` à son rendu.

## Ordre de réalisation

0. **Rebaser** la branche sur `main` après la fusion de la PR #61 (spec 007).
1. **Essai** : `@AttachInternals()` et `internals.states` sur un composant qui n'est pas un champ.
2. **US1, états des champs** (P1) : utilitaire, `fieldStates`, `touched` sur le contrôle segmenté et le curseur, page `/etats`, `field-states.spec.ts`. C'est une première livraison.
3. **US2, ouvert et coché** (P2) : 9 panneaux, choix binaires, boutons, glisser.
4. **US3, zones du tableau** (P3).
5. **US4, zones de la grille, du nombre et des étapes** (P4).
6. **Doc et changeset**, captures sans régénération, puis toute la suite.

## Risques

- **Panneaux sans `internals`** : si `@AttachInternals()` posait un problème hors des champs (essai de l'étape 1), on appellerait `this.el.attachInternals()` dans `connectedCallback`, une seule fois. C'est noté dans les écarts.
- **Zones du tableau sur des éléments rendus par des utilitaires** (cellules, en-têtes épinglés, lignes ajoutées en continu) : le test vérifie les lignes chargées plus tard et les colonnes épinglées.
- **Conflits avec la PR #61** : les deux touchent les mêmes fichiers. La branche part de 007, et sera rebasée après sa fusion, avant l'implémentation.

## Complexity Tracking

Aucune violation de la constitution à justifier.
