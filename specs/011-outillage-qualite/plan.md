# Implementation Plan: Outillage qualité

**Branch**: `011-outillage-qualite` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/011-outillage-qualite/spec.md`

## Summary

Quatre filets, sans dépendance nouvelle :

- **Captures d'écran** :
  - un projet Playwright `visual` compare chaque composant d'une page `/captures` à une image de référence, en thème clair et sombre, avec les 16 champs en trois tailles et les composants ouverts ;
  - les références sont produites et comparées dans le conteneur Playwright officiel, en CI comme en local ;
  - un test de couverture échoue pour toute balise sans capture.
- **Poids** :
  - un script mesure le poids compressé de chaque composant importé seul et le compare à des seuils versionnés ;
  - la CI publie le rapport dans la PR, avec l'écart par rapport à `main` ;
  - la doc affiche le poids de la version publiée.
- **Éditeur** : le build produit le manifeste standard des éléments (sortie Stencil) et un fichier HTML Custom Data pour VS Code, avec les valeurs permises et les liens vers la doc. Une ligne de configuration active l'autocomplétion en HTML, Vue et Angular.
- **200 lignes** :
  - un script de CI fait échouer tout fichier écrit à la main de 200 lignes ou plus ;
  - les 9 fichiers CSS trop longs sont découpés par partie, après la mise en place des captures, qui prouvent que rien ne change à l'écran.

## Technical Context

**Language/Version**: TypeScript 5, Stencil 4.45.2, Node 22 (scripts `.mjs`), GitHub Actions.

**Primary Dependencies** :
- Playwright 1.65.0 (`toHaveScreenshot`) et son image Docker `mcr.microsoft.com/playwright:v1.65.0-noble` ;
- sorties Stencil `docs-json`, `docs-custom-elements-manifest` et `docs-custom` ;
- `zlib` de Node ;
- `gh` sur les runners GitHub.

Aucune dépendance npm nouvelle.

**Storage**: fichiers versionnés : images de référence (environ 200 PNG) et `size-limits.json`. Fichiers produits au build et non versionnés : `custom-elements.json`, `vscode-data.json`, `docs/generated/sizes.json`.

**Testing** :
- **Playwright** : projet `visual` dans le conteneur.
- **Vitest** :
  - les données pour l'éditeur ;
  - la mesure des poids : parcours des imports et comparaison aux seuils.
- **Essais jetables** pour prouver la détection (token changé, bordure décalée, seuil abaissé, fichier allongé).

**Target Platform**: CI GitHub Actions (ubuntu-latest et le conteneur Playwright) ; poste Linux ou WSL avec Docker pour régénérer les références ; VS Code pour l'autocomplétion.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals** :
- la CI ne s'allonge pas de plus de 5 minutes (SC-007) ;
- les mesures et la vérification des lignes prennent quelques secondes ;
- les captures tournent dans un job parallèle.

**Constraints** :
- fichiers de moins de 200 lignes, y compris les nouveaux scripts ;
- aucune image régénérée pour le découpage CSS (SC-006) ;
- captures stables sur 10 exécutions (SC-003) ;
- doc en français et en anglais.

**Scale/Scope** :
- 60 balises et 39 icônes ;
- environ 200 captures ;
- 9 fichiers CSS à découper ;
- 3 scripts (`check-lines`, `sizes`, `editor-data`), plus 1 script de doc ;
- 1 job de CI de plus.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Rien ne change dans les composants. Les captures couvrent les deux thèmes, ce qui protège aussi les contrastes du thème sombre. | Conforme |
| II. Web Components d'abord | L'autocomplétion sert précisément les intégrations sans React ; le manifeste standard vient de Stencil. | Conforme |
| III. Petit et lisible | Aucune dépendance nouvelle ; outils natifs (Playwright, Stencil, zlib, gh) ; scripts sous 200 lignes ; la limite devient vérifiée par la CI et les 9 fichiers CSS y passent. | Conforme |
| IV. Personnalisable par les tokens | Les captures rendent visible tout changement de token, prérequis de la spec 007. | Conforme |
| V. Testé à chaque niveau | Vitest pour la mesure et les données de l'éditeur ; Playwright pour l'apparence ; la CI gagne trois contrôles. | Conforme |
| VI. Bilingue | Ligne de poids et section d'autocomplétion en français et en anglais ; deux liens par balise dans l'éditeur. Les descriptions restent celles des commentaires, en français (hypothèse de la spec). | Conforme |
| VII. Publication maîtrisée | Changeset `minor` pour `@cristal-ui/core` (deux fichiers publiés de plus). | Conforme |

**Re-check après Phase 1** : la conception n'ajoute ni dépendance ni rupture. Deux compromis, documentés :
- **Régénérer les références demande Docker sur Linux ou WSL** (R2).
- **Le poids additionne des fichiers compressés séparément**, ce qui le surestime de quelques pour cent (R8).

Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/011-outillage-qualite/
├── plan.md              # Ce fichier
├── research.md          # Décisions R1 à R16
├── data-model.md        # Références, seuils, mesures, données de l'éditeur, règle des lignes
├── quickstart.md        # Guide de validation
├── contracts/
│   └── outils.md        # Commandes, fichiers publiés, étapes de CI
├── checklists/
│   └── requirements.md  # Qualité de la spec
└── tasks.md             # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
.github/workflows/ci.yml            # + check:lines, sizes et rapport, job visual
scripts/check-lines.mjs             # NOUVEAU
package.json                        # + check:lines

packages/core/
├── stencil.config.ts               # + docs-custom-elements-manifest, docs-custom (éditeur)
├── scripts/sizes.mjs               # NOUVEAU : mesure, seuils, rapport
├── scripts/editor-data.ts          # NOUVEAU : vscode-data.json
├── size-limits.json                # NOUVEAU
├── package.json                    # + customElements, files, script sizes
├── src/**/*.css                    # 9 fichiers découpés (+ styleUrls)
└── test/{sizes,editor-data}.test.ts  # NOUVEAU

playground/next/
├── app/captures/page.tsx, app/captures-*.tsx   # NOUVEAU : page de captures
├── playwright.config.ts            # projets default et visual
├── package.json                    # + test:visual, visual:update
└── tests/visual/                   # NOUVEAU : specs et __screenshots__/

docs/
├── scripts/sizes.mjs               # NOUVEAU : poids de la version publiée
├── components/api-reference.tsx    # + ligne « Poids »
├── content/docs/installation(.fr).mdx   # + autocomplétion
└── content/docs/formulaires(.fr).mdx    # + ApiReference des trois composants de la 004

README.md                           # section « Développement »
.changeset/outillage-qualite.md
```

**Structure Decision**: monorepo existant, sans nouveau paquet. Les outils de mesure et de vérification sont des scripts Node à côté de ce qu'ils vérifient.

## Ordre de réalisation

1. **US1, captures** (P1). Page `/captures`, projet `visual`, conteneur, job de CI, test de couverture, références initiales. Elle se livre seule, et doit être fusionnée avant la spec 007 (FR-008).
2. **US2, poids** (P2). Script, seuils initiaux, rapport dans la PR, artefact de `main`, ligne de la doc.
3. **US3, éditeur** (P3). Sorties Stencil, générateur, `ApiReference` des composants de la 004, section « Installation », test Vitest.
4. **US4, 200 lignes** (P4). D'abord `check:lines` (en échec sur les 9 fichiers), puis le découpage, fichier par fichier, avec `test:visual` sans régénération après chacun.
5. **README, changeset**, puis toute la suite.

Livrer l'US1 dans une première PR est possible, car l'US4 s'appuie sur des références fusionnées. Le choix entre une ou deux PR se fait aux tâches.

## Risques

- **Captures instables** (météo, fond animé, texte qui défile dans la recherche) : on fige l'état ou on masque, après 10 exécutions (R4). Un masque est écrit avec sa raison.
- **Polices du conteneur** différentes de celles d'un poste : c'est voulu, la référence est celle du conteneur. La doc le dit, pour qu'on ne régénère pas hors du conteneur.
- **Le dépôt grossit d'environ 200 images** (de l'ordre de quelques mégaoctets). C'est acceptable sans Git LFS à ce volume ; à revoir si les captures se multiplient.
- **`gh pr comment --edit-last --create-if-none`** dépend de la version de `gh` du runner. Sinon, on se replie sur le résumé du job.
- **Les liens de l'éditeur** supposent l'adresse publique actuelle de la doc. Elle vient d'une constante unique du générateur.

## Complexity Tracking

Aucune violation de la constitution à justifier.
