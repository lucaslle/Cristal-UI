# Implementation Plan: Navigation d'application

**Branch**: `005-navigation-application` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/005-navigation-application/spec.md`

## Summary

Le cadre d'une application, en quatre éléments utilisables seuls, plus un ajout à `cr-menu` :

- **`cr-sidebar`** et **`cr-sidebar-group`** : les rubriques sont des liens écrits par l'application, et la page courante est marquée par `aria-current="page"`. Les groupes se déplient (ouverts au chargement s'ils contiennent la page courante). Sous 768 px, la barre passe en panneau modal ; au-dessus, elle se replie en icônes, avec infobulles et panneaux flottants.
- **`cr-topbar`** : bannière fixée en haut, avec titre, actions, zone utilisateur et bouton « Menu » relié à la barre latérale.
- **`cr-skip-link`** : « Aller au contenu », visible au focus, qui focalise le contenu principal.
- **`cr-menu`** reçoit un slot `trigger` : la zone utilisateur est un menu dont le bouton montre un avatar et un nom.

Tout s'affiche dès le rendu serveur : page courante, groupe ouvert, état replié, masquage sous le seuil.

## Technical Context

**Language/Version**: TypeScript 5, TSX, CSS, Stencil 4.45.2.

**Primary Dependencies** :
- `utils/overlay.tsx` (dialog modal, défilement bloqué) et `utils/popup.ts` (panneaux flottants) ;
- `cr-menu`, `cr-avatar` ;
- jeu d'icônes (spec 013), états stylables (spec 008), textes `utils/i18n.ts`.

Aucune dépendance nouvelle.

**Storage**: aucun. L'état replié est gardé par l'application, grâce à `crCollapse`.

**Testing** :
- **Playwright e2e** : un fichier par story et l'audit axe, sur une page `/cadre` ;
- **Vitest** : la logique pure ;
- **Captures** (spec 011) : les nouveaux éléments, les autres images inchangées ;
- **Poids** : un seuil par nouvel élément.

**Target Platform**: navigateurs à jour, rendu serveur (`hydrate`), React et Next.js.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: aucun saut de mise en page au chargement (SC-005). Un seul `matchMedia` par barre latérale ; aucune mesure en continu.

**Constraints** :
- RGAA élevé, contenu en 2 appuis (SC-002), 375 px sans défilement horizontal ;
- « réduire les animations » respecté ;
- fichiers de moins de 200 lignes ;
- doc en français et en anglais.

**Scale/Scope** :
- 4 composants, 1 slot ajouté, 5 textes intégrés ;
- 1 page de playground, 6 fichiers e2e, 1 fichier Vitest ;
- 5 pages de doc (4 pièces et le cadre complet) × 2 langues.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Navigation nommée, `aria-current`, divulgation, bannière, lien d'évitement (RGAA 12.7), panneau modal comme le drawer ; axe dans 4 états × 2 thèmes. | Conforme |
| II. Web Components d'abord | Éléments personnalisés, liens HTML de l'application ; enveloppes React générées ; rendu serveur. | Conforme |
| III. Petit et lisible | Réutilise `syncDialog`, `createPopup`, `cr-menu` (slot ajouté plutôt qu'un menu de compte), le jeu d'icônes. Pas de composant de mise en page. | Conforme |
| IV. Personnalisable par les tokens | Couleurs, espacements, couches et durées par tokens ; largeurs et fonds en variables publiques (spec 007). | Conforme |
| V. Testé à chaque niveau | e2e par story, axe, Vitest, captures, poids. | Conforme |
| VI. Bilingue | Textes intégrés et doc en français et en anglais. | Conforme |
| VII. Publication maîtrisée | Changeset `minor` (core, react). | Conforme |

**Re-check après Phase 1** : la zone utilisateur passe par un slot de `cr-menu` (R8), avec une requête de conteneur liée à `cr-topbar`. C'est un couplage léger, documenté, qui évite un second menu. Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/005-navigation-application/
├── plan.md               # Ce fichier
├── research.md           # Décisions R1 à R10
├── data-model.md         # Rubrique, groupe, barre latérale et ses modes, barre du haut, lien d'évitement
├── quickstart.md         # Guide de validation
├── contracts/
│   └── cadre-application.md   # Assemblage, garanties, zones et variables
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/src/
├── components/cr-skip-link/          # NOUVEAU
├── components/cr-sidebar/            # NOUVEAU : nav, dialog, repli, infobulle
├── components/cr-sidebar-group/      # NOUVEAU : divulgation, panneau flottant replié
├── components/cr-topbar/             # NOUVEAU : bannière, bouton « Menu »
├── components/cr-menu/               # slot trigger, masquage du nom en barre étroite
├── utils/sidebar.ts                  # NOUVEAU : page courante, initiale, règle du seuil
├── utils/messages-{fr,en}.ts         # 5 textes
packages/core/test/sidebar.test.ts    # NOUVEAU
packages/core/size-limits.json        # 4 seuils

playground/next/
├── app/cadre/page.tsx (+ sections)   # NOUVEAU : back-office
├── app/captures/…                    # captures des 4 éléments
└── tests/{sidebar,sidebar-mobile,sidebar-collapse,topbar,skip-link,frame-a11y}.spec.ts   # NOUVEAU

docs/content/docs/composants/{barre-laterale,barre-du-haut,lien-d-evitement}(.fr).mdx, docs/content/docs/cadre-application(.fr).mdx, docs/demos/…   # NOUVEAU
.changeset/navigation-application.md
```

**Structure Decision**: monorepo existant, sans nouveau paquet. Un composant par dossier, comme les autres. La logique pure va dans `utils/`, pour Vitest et pour tenir sous 200 lignes.

## Ordre de réalisation

1. **Textes intégrés, `utils/sidebar.ts` et son test**, page `/cadre`.
2. **US1** (P1) : `cr-sidebar` dépliée et `cr-sidebar-group`.
3. **US2** (P2) : `cr-skip-link`.
4. **US3** (P3) : panneau sous le seuil, `toggle()`, puis le bouton « Menu » de `cr-topbar` (barre du haut minimale).
5. **US4** (P4) : `cr-topbar` complète, slot `trigger` de `cr-menu`.
6. **US5** (P5) : repli, infobulle, groupe en panneau flottant, `crCollapse`.
7. **Captures, poids, doc** (4 pièces et le cadre), axe dans tous les états, toute la suite.

## Risques

- **`::slotted(a)::before` pour l'initiale** : à vérifier dans Chromium. Repli : l'application place une initiale dans le lien, documentée.
- **Requête de conteneur à travers les shadow roots** (R8) : prévue par la spécification (arbre aplati) ; si Chromium ne la résout pas pour un élément slotté, la barre du haut masque le nom par une variable héritée (`--cr-topbar-narrow`) lue par `cr-menu`.
- **`<dialog>` non modal en place** : un dialog ouvert par l'attribut `open` n'est pas dans la couche supérieure et se comporte comme un bloc. Il faut vérifier que `showModal()` passe bien d'un état à l'autre (fermer, puis rouvrir en modal) sans perdre le focus.
- **Saut au chargement** : un groupe ouvert ou un repli appliqué après le premier rendu décalerait la page. Les deux sont calculés avant le rendu (`componentWillLoad`, propriété reflétée), et un test mesure `layout-shift`.
- **Build local du playground** : `next build` échoue à la génération statique, sur main aussi (spec 013). Les tests locaux tournent sur un build en mode compile ; la CI fait le build complet.

## Complexity Tracking

Aucune violation de la constitution à justifier.
