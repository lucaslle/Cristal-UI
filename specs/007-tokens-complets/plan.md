# Implementation Plan: Tokens complets et variables CSS documentées

**Branch**: `007-tokens-complets` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/007-tokens-complets/spec.md`

## Summary

Compléter les tokens et rendre chaque composant réglable par des variables documentées, sans changer un pixel du rendu par défaut.

- **Nouveaux tokens**, aux valeurs déjà employées dans le code : rayons `s` et `pill`, ombres `s` et `l`, empilement de l'infobulle et des notifications, durées et courbes, tailles `xs` et `xl`, hauteurs de ligne, couleur d'avertissement.
- **Composants** :
  - une valeur écrite en dur égale à un token passe au token ;
  - les formes rondes, les détails de dessin et les animations de signature gardent leurs valeurs.
- **Variables de composant** :
  - modèle en deux couches : une variable publique lue avec un repli, jamais définie par le composant, donc réglable depuis un conteneur ; une variable privée `--_…` pour les variantes ;
  - fond, bordure, rayon et marge intérieure (et hauteur) sur 27 composants ;
  - documentation par `@prop`, reprise dans une section « Variables CSS » de la référence d'API.
- **Filet** : les 194 captures de la spec 011, au seuil 0, sans régénération. Des tests e2e prouvent que tokens et variables sont suivis.

## Technical Context

**Language/Version**: CSS, TypeScript 5, Stencil 4.45.2, style-dictionary (tokens).

**Primary Dependencies** : `@cristal-ui/tokens` (style-dictionary), sorties Stencil `docs-json`, `docs-custom-elements-manifest` et `docs-custom` (spec 011), `ApiReference` et `TokenTable` dans la doc. Aucune dépendance nouvelle.

**Storage**: N/A.

**Testing** :
- **Playwright `visual`** dans le conteneur (spec 011), pour le rendu inchangé ;
- **Playwright `e2e`** :
  - `tokens.spec.ts` : rayons, ombres, durées, empilement ;
  - `component-variables.spec.ts` : variables posées sur un conteneur ;
- **Vitest** : les variables documentées, comparées à l'inventaire.

**Target Platform**: navigateurs à jour ; les thèmes clair et sombre ; `color-mix` et `oklch`, déjà employés.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: poids des composants dans leurs seuils (spec 011). Des `var()` en plus, sans effet mesurable.

**Constraints** :
- rendu par défaut identique au pixel près ;
- aucun renommage ;
- fichiers de moins de 200 lignes (`check:lines`) ;
- doc en français et en anglais.

**Scale/Scope** :
- 19 nouveaux tokens ;
- environ 25 formes pilule, 4 ombres portées et une centaine de durées et de courbes à remplacer ;
- environ 30 variables existantes à documenter et une cinquantaine à ajouter, sur 27 composants ;
- 3 fichiers de doc (Thème en français et en anglais, `ApiReference`) et 2 fichiers e2e.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Contrastes et couleurs inchangés ; animations réduites respectées quelle que soit la valeur des tokens ; axe dans les suites existantes. | Conforme |
| II. Web Components d'abord | Tout passe par les variables CSS, qui traversent le shadow DOM ; rien de propre à React. | Conforme |
| III. Petit et lisible | Valeurs reprises de l'existant ; aucun arrondi ; variables privées pour éviter de dupliquer les variantes ; fichiers sous 200 lignes. | Conforme |
| IV. Personnalisable par les tokens | C'est l'objet de la spec : rayons, ombres, durées et typographie deviennent des tokens, et 27 composants exposent leurs réglages. | Conforme |
| V. Testé à chaque niveau | Captures au pixel près ; e2e des tokens et des variables ; Vitest de la documentation. | Conforme |
| VI. Bilingue | Page « Thème » et sections « Variables CSS » en français et en anglais. Les descriptions viennent des commentaires, en français, comme le reste de la référence. | Conforme |
| VII. Publication maîtrisée | Changeset `minor` pour tokens et core ; aucune rupture. | Conforme |

**Re-check après Phase 1** : deux écarts assumés avec le texte de la spec, documentés dans research :
- **Ombres et avertissement en thème sombre** : ils gardent leur valeur actuelle (R2, R6). FR-001 interdit tout changement de rendu.
- **`--cr-font-size-xl`** : 20 px, faute de valeur existante (R5).

Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/007-tokens-complets/
├── plan.md                         # Ce fichier
├── research.md                     # Décisions R1 à R11
├── data-model.md                   # Tokens, valeurs propres, inventaire des variables
├── quickstart.md                   # Guide de validation
├── contracts/
│   └── tokens-et-variables.md      # Usage et garanties
├── checklists/
│   └── requirements.md             # Qualité de la spec
└── tasks.md                        # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/tokens/
├── src/size.json, src/font.json, src/color.json   # + rayons, ombres, empilement, typographie, avertissement
├── src/motion.json                                # NOUVEAU : durées et courbes
└── dark/color.json                                # + ombres s et l, avertissement

packages/core/src/
├── global/*.css                    # champs (field.css…), panneaux (popup*.css) : variables publiques et @prop
├── components/*/*.css              # tokens à la place des valeurs égales ; variables des 27 composants ; @prop
└── utils/*.ts                      # animations pilotées par le code : durées égales à un token
packages/core/test/css-variables.test.ts   # NOUVEAU : variables documentées

playground/next/
├── app/tokens/page.tsx             # NOUVEAU : en-tête collant, conteneur de variables
└── tests/{tokens,component-variables}.spec.ts   # NOUVEAU

docs/
├── components/api-reference.tsx    # + section « Variables CSS »
└── content/docs/theme(.fr).mdx     # + familles de tokens

.changeset/tokens-complets.md
```

**Structure Decision**: monorepo existant, sans nouveau paquet. Les tokens restent dans `@cristal-ui/tokens`, et les variables dans les styles des composants.

## Ordre de réalisation

1. **Tokens** : les 19 tokens et leur page « Thème ». Ils sont sans effet tant qu'aucun composant ne les lit.
2. **US1, rayons et ombres** (P1) : remplacements, captures sans régénération, `tokens.spec.ts` (rayons, ombres).
3. **US2, variables existantes documentées** (P2) : classement, `@prop`, section « Variables CSS », test Vitest.
4. **US3, variables nouvelles** (P3) : le modèle en deux couches, d'abord sur les champs et le bouton, puis sur les autres composants, et `component-variables.spec.ts`.
5. **US4, animations** (P4) : durées et courbes égales aux tokens, test des durées doublées et des animations réduites.
6. **US5, empilement** (P5), typographie et avertissement.
7. **Doc, changeset, toute la suite**.

Après chaque lot de remplacements, on relance les captures sans régénération. Une seule image différente arrête le lot.

## Risques

- **Une valeur presque égale arrondie par erreur** (0.25 s vers 0.2 s, un ressort voisin) : seule l'égalité stricte compte, et les captures, au seuil 0, la vérifient pour les états figés. Pour les durées, que les captures ne voient pas, le test des durées doublées porte sur les transitions remplacées.
- **Le passage du bouton au modèle en deux couches** pourrait casser une règle existante de la page : le test e2e garde la règle sur l'élément (`cr-button { --cr-button-background: … }`).
- **Taille de la PR** : environ 60 fichiers CSS touchés. Les tâches regroupent par famille de composants, et une PR par groupe d'US reste possible (US1 et tokens, puis US2 et US3, puis US4 et US5).
- **Ombres en thème sombre** : la valeur reste celle d'aujourd'hui. Une meilleure valeur sombre est une évolution visuelle, à proposer à part.

## Complexity Tracking

Aucune violation de la constitution à justifier.
