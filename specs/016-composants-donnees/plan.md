# Implementation Plan: Composants d'affichage de données

**Branch**: `016-composants-donnees` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/016-composants-donnees/spec.md`

## Summary

Quatre composants indépendants :

- **`cr-stat`** : une carte de chiffre clé qui assemble `cr-card`, `cr-number` et `cr-sparkline`.
  - Elle ajoute une évolution annoncée en phrase, et un sens favorable (`inverse`) qui ne change que la couleur.
  - Elle a un état de chargement à taille finale et un état d'erreur.
- **`cr-description-list` et `cr-description-item`** : un vrai `<dl>` rendu par la liste, chaque valeur rangée dans un slot.
  - Deux colonnes ou empilée, selon la largeur du conteneur.
  - Tiret et « non renseigné » pour une valeur vide.
- **`cr-tree` et `cr-tree-item`** : des nœuds décrits dans la page, rendus à plat dans un seul arbre ARIA.
  - Clavier du modèle APG « Tree View », sélection simple ou multiple à cases, avec état partiel.
  - `crChange` n'est émis qu'aux actions de la personne.
- **`cr-timeline` et `cr-timeline-item`** : une liste ordonnée d'événements.
  - Date lisible par les machines et formatée dans la langue, état par icône, couleur et texte.

La démo « carte météo » de la doc passe à `CrDescriptionList`.

## Technical Context

**Language/Version**: TypeScript 5, TSX, CSS, Stencil 4.45.2.

**Primary Dependencies** :
- **Composants existants** : `cr-card`, `cr-number`, `cr-sparkline`, `cr-skeleton`.
- **Utilitaires et textes existants** :
  - `utils/alert.tsx` (`AlertIcon`) et `alertPrefix` ;
  - `utils/listbox.ts` (`matchIndex`) et `utils/selection.ts` (`nextTyped`) ;
  - `utils/i18n.ts` ;
  - `icons/paths.ts`.
- **Motif repris** : celui de `cr-breadcrumb`, qui range ses enfants dans des slots nommés.

Aucune dépendance nouvelle.

**Storage**: aucun.

**Testing** :
- **Vitest** : `utils/stat.ts`, `utils/tree.ts`, `utils/timeline.ts`.
- **Playwright e2e**, page `/donnees` :
  - `stat.spec.ts`, `description-list.spec.ts`, `tree.spec.ts`, `timeline.spec.ts` ;
  - `data-a11y.spec.ts` (axe, deux thèmes) ;
  - le rendu serveur de l'arbre, JavaScript coupé.
- **Captures** (spec 011) : un cadre par composant, à la fin de la page des captures.
- **Poids** : un seuil par balise.

**Target Platform**: navigateurs à jour (Chromium testé), rendu serveur des balises, React et Next.js.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals** :
- ouvrir une branche de 100 enfants dans un arbre de 500 nœuds en moins de 100 ms ;
- seuls les nœuds visibles sont rendus.

**Constraints** :
- `cr-card`, `cr-number`, `cr-sparkline` et `cr-breadcrumb` inchangés ;
- version mineure ;
- fichiers de moins de 200 lignes, d'où les textes nouveaux dans un fichier à part (R11) ;
- doc en français et en anglais ;
- aucun sélecteur `:scope` dans le code lu au rendu serveur (R5).

**Scale/Scope** :
- 7 balises ;
- 4 utilitaires (`stat.ts`, `tree.ts`, `timeline.ts`, `slot-items.ts`) et 2 fichiers de textes ;
- 5 fichiers e2e, 3 fichiers Vitest ;
- 4 pages de doc × 2 langues ;
- 1 démo migrée.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | `<dl>` et `<ol>` natifs dans un seul arbre. Modèle APG « Tree View » avec niveaux, positions et états. Évolution et états annoncés en texte, jamais par la seule couleur. Contrastes éclaircis ou foncés comme les pastilles. `label` obligatoire sur l'arbre et la carte. Axe, deux thèmes, tous les états. | Conforme |
| II. Web Components d'abord | Sept composants Stencil et leurs enveloppes React. Contenu décrit dans le DOM léger, rendu par le serveur. | Conforme |
| III. Petit et lisible | La carte assemble trois composants existants. La liste et la frise reprennent le motif du fil d'Ariane. Le clavier de l'arbre est une fonction pure. Pas de dépendance. | Conforme |
| IV. Personnalisable par les tokens | Couleurs, espacements et tailles en tokens. Une variable par réglage visible, avec des parts. | Conforme |
| V. Testé à chaque niveau | Vitest, e2e, axe, captures, poids, rendu serveur. | Conforme |
| VI. Bilingue | Textes intégrés en français et en anglais (R11). Doc et démos dans les deux langues. | Conforme |
| VII. Publication maîtrisée | Un changeset `minor` par composant (core, react), au format bilingue. | Conforme |

**Re-check après Phase 1** : aucun composant existant ne change d'API ni de rendu. `weather-card` ne change que dans la doc. Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/016-composants-donnees/
├── plan.md               # Ce fichier
├── research.md           # Décisions R1 à R13
├── data-model.md         # API des sept balises et logique pure
├── quickstart.md         # Guide de validation
├── contracts/
│   └── composants-donnees.md   # Usage, garanties, touches, accessibilité
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/src/
├── components/cr-stat/                          # NOUVEAU
├── components/cr-description-list/              # NOUVEAU
├── components/cr-description-item/              # NOUVEAU
├── components/cr-tree/                          # NOUVEAU (tsx, vue, css)
├── components/cr-tree-item/                     # NOUVEAU (données seules)
├── components/cr-timeline/                      # NOUVEAU
├── components/cr-timeline-item/                 # NOUVEAU
├── utils/stat.ts                                # NOUVEAU : changeTone, changeText
├── utils/tree.ts                                # NOUVEAU : readTree, visibleNodes, treeKey, treeCheck, checkState
├── utils/timeline.ts                            # NOUVEAU : formatEventDate
├── utils/slot-items.ts                          # NOUVEAU : slotItems
├── utils/messages-data-{en,fr}.ts               # NOUVEAU, étalés dans messages-{en,fr}.ts
└── icons/paths.ts                               # iconArrowUp, iconArrowDown
packages/core/test/{stat,tree,timeline}.test.ts  # NOUVEAU
packages/core/size-limits.json                   # 7 seuils
packages/react/src/components.ts                 # 7 enveloppes

playground/next/
├── app/donnees/…                                # NOUVEAU, une section par composant
├── app/captures/data.tsx                        # NOUVEAU, à la fin de la page
└── tests/{stat,description-list,tree,timeline,data-a11y}.spec.ts   # NOUVEAU

docs/content/docs/composants/{chiffre-cle,liste-libelles-valeurs,arborescence,frise-chronologique}(.fr).mdx   # NOUVEAU
docs/demos/… et docs/demos/en/…                  # démos nouvelles ; weather-card → CrDescriptionList
.changeset/{chiffre-cle,liste-libelles-valeurs,arborescence,frise-chronologique}.md
```

**Structure Decision** :
- Monorepo existant, sans nouveau paquet.
- Chaque composant suit la structure des autres.
- La logique pure va dans `utils/`, testée en Vitest, comme `toolbar.ts` et `menu-keys.ts` (spec 015).

## Ordre de réalisation

1. **Socle** :
   - les textes (`messages-data-*`), `slotItems`, les flèches ;
   - les utilitaires purs et leurs tests ;
   - la page `/donnees`.
2. **US1** (P1) : `cr-stat`.
3. **US2** (P2) : `cr-description-list`, puis la démo météo.
4. **US3** (P3) : `cr-tree`, en commençant par la sélection simple, puis la multiple, puis le rendu serveur et les 500 nœuds.
5. **US4** (P4) : `cr-timeline`.
6. **Doc, captures, poids, axe**, puis toute la suite.

## Risques

- **`cr-number` et `cr-sparkline` dans un shadow DOM** :
  - leur langue est lue en remontant les hôtes (`langOf`), donc la page est bien suivie ;
  - à vérifier sur la page en anglais.
- **Date seule et fuseau** : `new Date('2026-12-03')` est minuit UTC, ce qui donne la veille à l'ouest de Greenwich si elle est formatée en heure locale. La date seule est donc formatée en UTC (R8). Le test tourne avec un fuseau négatif (`timezoneId: 'America/New_York'`).
- **Requête de conteneur** : le seuil de 30rem est fixe, faute de variable CSS possible dans la condition. Il est documenté ; un autre seuil demanderait une prop.
- **Arbre de 500 nœuds** :
  - la relecture complète à chaque mutation reste linéaire ;
  - la mesure se fait dans la page (`performance.now()` autour de l'ouverture et de l'image suivante) ;
  - si elle dépasse 100 ms, la relecture ne se fera plus qu'au changement de structure, pas à chaque `expanded`.
- **Rendu serveur** :
  - le DOM simulé de Stencil refuse `:scope`, donc l'arbre lit `el.children` ;
  - le rendu serveur est testé avec JavaScript coupé, sur une page qui utilise `@cristal-ui/react/ssr`.
- **Type des props dans le playground** : le mode compile ne contrôle pas les types. `tsc --noEmit` passe avant chaque push.
- **Build local complet du playground** : il plante à la génération statique de `/`, sans message, alors que la CI le passe (constaté à la spec 015). On reste en mode compile, avec `tsc` en plus.

## Complexity Tracking

Aucune violation de la constitution à justifier.
