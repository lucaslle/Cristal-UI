# Implementation Plan: Composants de texte et de structure

**Branch**: `014-composants-texte-structure` | **Date**: 2026-12-08 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/014-composants-texte-structure/spec.md`

## Summary

Cinq composants de base qui manquent à Cristal, sans toucher au bouton ni au comportement de l'accordéon :

- **`cr-link`** : un lien de texte qui porte son `<a>`, souligné, à la taille du texte autour. Un nouvel onglet (`external` ou `target="_blank"`) est signalé par une icône collée au dernier mot et par « (s'ouvre dans un nouvel onglet) » dans le nom du lien.
- **`cr-heading`** : un vrai `<h1>`…`<h6>` dont la taille visible (`size`, 1 à 6) est réglable à part. Six tokens de taille de titre s'ajoutent à `@cristal-ui/tokens`.
- **`cr-text`** : un paragraphe en trois tailles, `muted` pour le ton secondaire.
- **`cr-collapsible`** : un bloc repliable seul, avec les noms, l'aspect et l'animation de la section d'accordéon et un `headingLevel`. Le code commun est extrait de `cr-accordion-item` dans deux utilitaires.
- **`cr-divider`** : un séparateur horizontal ou vertical, `role="separator"`.

Les démos de la doc qui écrivent des paragraphes, titres, liens de texte ou tailles de police à la main passent aux nouveaux composants.

## Technical Context

**Language/Version**: TypeScript 5, TSX, CSS, Stencil 4.45.2 ; JSON (style-dictionary) pour les tokens.

**Primary Dependencies** :
- `src/icons/paths.ts` (`iconExternalLink`, `iconChevronDown`) et leur tracé au build (spec 013) ;
- `utils/accordion.ts` (`EASE`), `utils/popup.ts` (`reducedMotion`), `utils/states.ts` (spec 008), `utils/i18n.ts` ;
- `cr-accordion-item.css`, partagé.

Aucune dépendance nouvelle.

**Storage**: aucun.

**Testing** :
- **Vitest** : `utils/heading.ts` ;
- **Playwright e2e** : page `/texte`, un fichier par composant, un fichier d'accessibilité (axe dans tous les états × 2 thèmes) ; `accordion.spec.ts` inchangé ;
- **Captures** (spec 011) : un cadre par composant ;
- **Poids** : un seuil par composant.

**Target Platform**: navigateurs à jour, rendu serveur des balises et de leur contenu, React et Next.js.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: aucun calcul ; quatre des cinq composants n'ont aucun état.

**Constraints** :
- `cr-button`, `cr-icon-button` et le comportement de `cr-accordion` / `cr-accordion-item` inchangés (SC-006) ;
- version mineure ;
- tailles existantes des tokens inchangées ;
- fichiers de moins de 200 lignes ;
- doc en français et en anglais.

**Scale/Scope** :
- 5 composants, 3 utilitaires (`heading.ts`, `collapse.ts`, `collapse-view.tsx`), 6 tokens, 1 texte intégré ;
- 5 fichiers e2e, 1 fichier Vitest ;
- 4 pages de doc × 2 langues ;
- une quarantaine de démos migrées × 2 langues.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Nouvel onglet annoncé dans le nom du lien (G201), soulignement plutôt que la couleur seule, focus sur chaque ligne ; vrais titres ; bloc au motif de l'accordéon (APG) ; séparateur annoncé, jamais focalisable ; axe dans tous les états × 2 thèmes. | Conforme |
| II. Web Components d'abord | Cinq composants Stencil, enveloppes React générées ; texte dans le DOM léger, visible au rendu serveur. | Conforme |
| III. Petit et lisible | Le bloc partage le code de la section d'accordéon au lieu de le recopier ; icône du jeu existant ; pas de dépendance. | Conforme |
| IV. Personnalisable par les tokens | Tailles de titre en tokens ; couleurs, marges et interlignages des tokens ; variables documentées. | Conforme |
| V. Testé à chaque niveau | Vitest, e2e, axe, captures, poids ; accordéon garde ses tests. | Conforme |
| VI. Bilingue | Texte « nouvel onglet » en français et en anglais ; doc et démos dans les deux langues. | Conforme |
| VII. Publication maîtrisée | Changeset `minor` (tokens, core, react), au format bilingue (spec 012). | Conforme |

**Re-check après Phase 1** : l'extraction de `cr-accordion-item` ne change ni son API ni son rendu. Ses tests e2e et ses captures sont le garde-fou, lancés avant et après. Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/014-composants-texte-structure/
├── plan.md               # Ce fichier
├── research.md           # Décisions R1 à R11
├── data-model.md         # API des cinq composants, tokens, texte
├── quickstart.md         # Guide de validation
├── contracts/
│   └── composants-texte.md   # Usage, garanties, zones, accessibilité
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/tokens/src/font.json                # 6 tailles de titre

packages/core/src/
├── components/cr-link/                      # NOUVEAU
├── components/cr-heading/                   # NOUVEAU
├── components/cr-text/                      # NOUVEAU
├── components/cr-collapsible/               # NOUVEAU (style : ../cr-accordion-item/cr-accordion-item.css)
├── components/cr-divider/                   # NOUVEAU
├── components/cr-accordion-item/cr-accordion-item.tsx   # passe par collapse.ts et collapse-view.tsx
├── utils/heading.ts                         # NOUVEAU : niveau et taille
├── utils/collapse.ts                        # NOUVEAU : glissement d'ouverture
├── utils/collapse-view.tsx                  # NOUVEAU : en-tête et panneau
└── utils/messages-{fr,en}.ts                # newTab
packages/core/test/heading.test.ts           # NOUVEAU
packages/core/size-limits.json               # 5 seuils
packages/react/src/components.ts             # 5 enveloppes

playground/next/
├── app/texte/page.tsx                       # NOUVEAU
├── app/captures/…                           # un cadre par composant, à la fin
└── tests/{link,heading-text,collapsible,divider,text-a11y}.spec.ts   # NOUVEAU

docs/content/docs/composants/{lien,titres-et-textes,bloc-repliable,separateur}(.fr).mdx   # NOUVEAU
docs/demos/… et docs/demos/en/…              # démos nouvelles et migrées
.changeset/composants-texte-structure.md
```

**Structure Decision**: monorepo existant, sans nouveau paquet. Chaque composant suit la structure des autres. Le comportement partagé du bloc et de la section d'accordéon va dans `utils/`, comme les autres comportements communs.

## Ordre de réalisation

1. **Tokens, texte `newTab`, `utils/heading.ts` et son test.**
2. **US1** (P1) : `cr-link`.
3. **US2** (P2) : `cr-heading` et `cr-text`.
4. **US3** (P3) : extraction de `collapse.ts` et `collapse-view.tsx` (accordéon vérifié avant et après), puis `cr-collapsible`.
5. **US4** (P4) : `cr-divider`.
6. **Démos migrées, pages de doc, captures, poids, axe**, puis toute la suite.

## Risques

- **Extraction dans l'accordéon** : la section a des variantes (`panels`, `cascade`, numéros) qui restent dans `cr-accordion-item`. Seuls l'en-tête, le panneau et le glissement de la variante `list` sont extraits. `accordion.spec.ts` et ses captures tournent avant et après l'extraction.
- **Texte avant le chargement** : le texte s'affiche au rendu serveur, mais la taille des titres et le soulignement des liens n'arrivent qu'au chargement des composants, comme pour les autres composants. La première image peut sauter. C'est à mesurer dans les tests (`first-render.ts`), sans viser plus que les autres composants.
- **Liens de Next.js** : `cr-link` recharge la page. Les liens internes d'une application Next.js gardent `Link` ; la doc le dit (research R2).
- **Migration des démos** : une quarantaine de fichiers dans chaque langue. Les démos ne sont pas dans les captures : la relecture se fait sur la doc construite, page par page.
- **Coupure avant l'icône** : U+2060 suffit dans Chromium (seul navigateur testé) ; Firefox et Safari ne sont pas vérifiés.
- **Build local du playground** : mode compile, comme pour les specs 005 et 006.

## Complexity Tracking

Aucune violation de la constitution à justifier.
