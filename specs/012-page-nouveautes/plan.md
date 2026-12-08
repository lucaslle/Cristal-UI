# Implementation Plan: Page « Nouveautés »

**Branch**: `012-page-nouveautes` | **Date**: 2026-12-08 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/012-page-nouveautes/spec.md`

## Summary

Une page « Nouveautés » / « What's new » dans la doc, construite à chaque build à partir des trois journaux de modifications, et des changesets écrits désormais dans les deux langues :

- **Lecture des journaux** :
  - un module pur lit `CHANGELOG.md` (format du générateur par défaut de changesets), écarte les lignes de dépendance et fusionne les trois journaux par hash ;
  - un script de la doc écrit `docs/generated/changelog.json`, avec la date de chaque version tirée de l'historique git.
- **Page** :
  - un composant serveur rend chaque changement en Markdown dans la langue de la page, relie les balises à leur page, et classe en « À faire », « Nouveautés », « Corrections » ;
  - une vue client ajoute le choix « Version utilisée aujourd'hui », gardé dans `?from=`.
- **Changesets bilingues** :
  - blocs `<!-- fr -->` et `<!-- en -->`, consigne d'action en citation `**À faire :**` / `**To do:**` ;
  - une vérification en CI ;
  - les 12 changesets en attente passés au format (marqueurs ; anglais ajouté à deux d'entre eux) ;
  - une section du README.

## Technical Context

**Language/Version**: JavaScript (ESM, Node 22) pour les scripts, TypeScript et TSX (React 19, Next.js 16) pour la doc.

**Primary Dependencies** :
- Fumadocs (`fumadocs-core/content/md` pour le Markdown, `fumadocs-core/link`), déjà dans la doc ;
- `@cristal-ui/react` (`CrSelect`, `CrBadge`) ;
- `node:test`, `node:fs`, `node:child_process` (git).

Aucune dépendance nouvelle.

**Storage**: un fichier généré, `docs/generated/changelog.json`, ignoré par git comme `sizes.json`.

**Testing** :
- **`node:test`** : `scripts/changelog.test.mjs` sur les journaux réels et `scripts/changeset-text.test.mjs` sur des textes construits, via `pnpm test:scripts` en CI ;
- **vérification à la main et axe** : sur la doc construite, décrits dans [quickstart.md](quickstart.md) ;
- pas de Vitest ni d'e2e : aucun composant ne change.

**Target Platform**: la doc en export statique (GitHub Pages), et la CI GitHub Actions.

**Project Type**: bibliothèque de composants web (monorepo pnpm) ; ici la doc et l'outillage seulement.

**Performance Goals**: aucun. La page tient en quelques dizaines de changements ; le rendu Markdown se fait au build, pas dans le navigateur.

**Constraints** :
- pages en français et en anglais ;
- fichiers de moins de 200 lignes ;
- aucun paquet publié ne change ;
- le build de la doc ne casse pas sans historique git (dates absentes) ;
- pas de traduction des entrées publiées.

**Scale/Scope** :
- 2 modules purs et leurs tests, 2 scripts (doc, CI) ;
- 2 composants de doc, 2 pages MDX ;
- 12 changesets au format bilingue, dont 2 à traduire ;
- `ci.yml`, `pages.yml`, `package.json`, `docs/package.json`, README.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Titres hiérarchisés, liste de version au clavier (`CrSelect`), annonce du résultat, langue marquée (`lang`) sur les textes d'origine ; axe dans les deux langues, deux thèmes, deux vues. | Conforme |
| II. Web Components d'abord | Aucun composant ajouté ; la doc utilise les enveloppes React. | Conforme |
| III. Petit et lisible | Rendu Markdown de Fumadocs, `node:test` intégré, pas de dépendance ; un module de format partagé entre la page et la CI. | Conforme |
| IV. Personnalisable par les tokens | Styles de la doc existants ; badges et liste de Cristal. | Conforme |
| V. Testé à chaque niveau | La logique pure est testée, avec `node:test` puisqu'elle vit hors de `packages/core` ; la CI lance ces tests et la vérification des changesets. | Conforme |
| VI. Bilingue | Page et textes en français et en anglais ; changesets bilingues ; seul l'historique publié reste en anglais, signalé comme tel. | Conforme |
| VII. Publication maîtrisée | Aucun paquet modifié, donc pas de changeset propre ; les 12 changesets en attente gardent leur type, et la majeure exige une consigne (note de migration). | Conforme |

**Re-check après Phase 1** : la vérification CI renforce le principe VII sans le modifier ; l'inscrire dans la constitution reste un amendement à part (hypothèse de la spec). Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/012-page-nouveautes/
├── plan.md               # Ce fichier
├── research.md           # Décisions R1 à R11
├── data-model.md         # Entrée, changement, version, JSON généré, problèmes de changeset
├── quickstart.md         # Guide de validation
├── contracts/
│   ├── changeset-bilingue.md   # Format, vérification CI
│   └── page-nouveautes.md      # Adresses, vues, langue, accessibilité
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
scripts/
├── changelog.mjs              # NOUVEAU : lecture et fusion des journaux
├── changeset-text.mjs         # NOUVEAU : langues, consigne, problèmes d'un changeset
├── check-changesets.mjs       # NOUVEAU : vérification CI
└── {changelog,changeset-text}.test.mjs   # NOUVEAU
package.json                   # check:changesets, test:scripts
.changeset/*.md                # 12 changesets bilingues
.github/workflows/ci.yml       # vérification et tests des scripts
.github/workflows/pages.yml    # fetch-depth: 0

docs/
├── scripts/changelog.mjs      # NOUVEAU : JSON généré (versions, dates, balises)
├── package.json               # build : changelog.mjs avant next build
├── components/changelog.tsx        # NOUVEAU : serveur, Markdown, langue, liens
├── components/changelog-view.tsx   # NOUVEAU : client, choix de version, annonce
├── app/[lang]/docs/[[...slug]]/page.tsx   # Changelog reçoit la langue
├── content/docs/nouveautes(.fr).mdx       # NOUVEAU
└── content/docs/meta(.fr).json            # entrée après formulaires

README.md                      # section Changesets
```

**Structure Decision**: monorepo existant, sans nouveau paquet. La lecture des journaux et le format des changesets vont dans `scripts/` à la racine, à côté de `check-lines.mjs`, parce que la doc et la CI s'en servent. La doc garde son schéma : un script de `docs/scripts/` écrit dans `docs/generated/`, et un composant reçoit la langue par la page.

## Ordre de réalisation

1. **Modules purs et tests** : `scripts/changelog.mjs`, `scripts/changeset-text.mjs`, avec leurs tests.
2. **US1** (P1) : script de la doc, composant serveur, pages et navigation ; `pages.yml` en historique complet.
3. **US2** (P2) : vue client, choix de version, adresse, annonce.
4. **US3** (P3) :
   - passer les 12 changesets en attente au format, traduire les 2 qui n'ont que le français ;
   - `check-changesets.mjs` et les étapes de `ci.yml` ;
   - section du README.
5. **Vérification** : quickstart, axe, `check:lines`, build de la doc.

## Risques

- **Format du générateur de changesets** : la lecture suppose `- <hash>: …` et un décalage de deux espaces. Les tests tournent sur les journaux réels ; un changement de générateur les ferait échouer avant la page.
- **Clone superficiel** : `ci.yml` construit aussi la doc, sans historique. Le script doit avertir sans échouer. `pages.yml` passe à `fetch-depth: 0` ; ce dépôt reste petit.
- **PR « Version des paquets » (#55)** : elle se régénère à la fusion de cette spec. Ses journaux contiendront les deux langues, et la page les affichera dès la publication de 0.2.0.
- **Changesets rédigés pendant la spec** : une autre branche qui ajoute un changeset en français seul échouera en CI après la fusion. C'est l'effet voulu, mais il faut l'annoncer dans la PR.
- **Rendu Markdown serveur et vue client** : les nœuds rendus passent du serveur au client comme propriétés. Si le rendu asynchrone de `Markdown` ne se sérialise pas, la vue client reçoit des enfants déjà rendus par groupe (`children` par changement).
- **Build local de la doc** : il fonctionne (specs 005 et 006) ; seul le playground a besoin du mode compile.

## Complexity Tracking

Aucune violation de la constitution à justifier.
