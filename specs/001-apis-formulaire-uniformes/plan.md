# Implementation Plan: APIs de formulaire uniformes

**Branch**: `001-apis-formulaire-uniformes` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-apis-formulaire-uniformes/spec.md`

## Summary

Les 16 champs de formulaire de Cristal reçoivent les mêmes réglages :
- `size`, `hint`, `error`, `required`, `disabled`, `readonly`, `name` et `errorAnimation` ;
- les mêmes signaux, `crInput` et `crChange` ;
- les mêmes zones stylables, `label`, `control`, `hint` et `error` ;
- et, pour les champs de texte, des emplacements `start` et `end`.

Les réglages sont déclarés une seule fois dans un Mixin Stencil, que les champs étendent (essai concluant : props présentes dans la doc générée, les types et les éléments compilés). Cela demande de compiler `@cristal-ui/core` en ES2022. La taille passe par une seule variable CSS, `--cr-field-height`, qu'un bloc peut poser pour tous ses champs. L'aide, l'erreur et la validité reprennent le fonctionnement actuel de `cr-input`. Tout est additif : version mineure.

## Technical Context

**Language/Version**: TypeScript 5, compilé par Stencil 4.45.2 ; cible de `packages/core` portée d'ES2017 à ES2022 (research R1).

**Primary Dependencies**: Stencil (`Mixin`, `AttachInternals`), `@stencil/react-output-target` (composants React générés), tokens `@cristal-ui/tokens` (`--cr-control-s/m/l`), Fumadocs (doc).

**Storage**: N/A.

**Testing**: Vitest (`packages/core/test`, `--maxWorkers=2`), Playwright et axe (`playground/next/tests`, `--workers=2`, fixture `tests/fixtures.ts` qui attend l'hydratation).

**Target Platform**: navigateurs à jour (Chrome, Edge, Firefox, Safari 16 ou plus) ; React 18 et 19 ; Next.js avec rendu serveur (`@cristal-ui/core/hydrate`).

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: aucun calcul JavaScript ajouté au rendu pour la taille (CSS seule) ; pas de surcoût mesurable par champ.

**Constraints**:
- fichiers source de moins de 200 lignes ;
- aucune rupture d'API (SC-006) ;
- rendu serveur identique au rendu client ;
- WCAG 2.1 AA, cible d'au moins 24 × 24 px ;
- textes en français et en anglais.

**Scale/Scope**: 16 composants, 1 Mixin, 2 utilitaires partagés touchés (`utils/field.tsx`, `global/field.css`), 1 page de doc bilingue, 1 démo et un fichier e2e par user story, en boucle sur les 16 champs.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Aide et erreur reliées et annoncées, obligatoire non porté par la couleur seule, `aria-readonly`, cible ≥ 24 px, axe dans 6 états × 2 thèmes. | Conforme |
| II. Web Components d'abord | Tout est fait dans `packages/core` ; les composants React sont régénérés ; `ElementInternals` pour la validation native ; taille en CSS, donc pas d'écart au rendu serveur. | Conforme |
| III. Petit et lisible | Le Mixin évite de pousser 9 fichiers au-delà de 200 lignes ; réutilisation de `FieldHeader`, `describedBy`, `validation.ts` ; aucun nouveau composant. | Conforme |
| IV. Personnalisable par les tokens | Tailles tirées de `--cr-control-*` ; une variable documentée (`--cr-field-height`) ; zones stylables communes documentées. | Conforme |
| V. Testé à chaque niveau | e2e paramétré sur les 16 champs ; suite existante inchangée ; Vitest pour toute logique pure extraite ; tests qui attendent des états, pas des durées. | Conforme |
| VI. Bilingue | Messages de validation en français et en anglais (existant) ; page « Formulaires » et démos dans les deux langues. | Conforme |
| VII. Publication maîtrisée | Changeset `minor` pour core et react ; aucune rupture ; la cible ES2022 est notée dans le changeset. | Conforme |

**Re-check après Phase 1** : la conception (data-model, contrat, quickstart) n'introduit ni nouveau paquet, ni rupture, ni valeur en dur hors tokens. Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/001-apis-formulaire-uniformes/
├── plan.md              # Ce fichier
├── research.md          # Décisions R1 à R11
├── data-model.md        # Réglages, priorités d'état, transitions de validité
├── quickstart.md        # Guide de validation
├── contracts/
│   └── field-api.md     # API publique commune des 16 champs
├── checklists/
│   └── requirements.md  # Qualité de la spec
└── tasks.md             # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/
├── tsconfig.json                     # target et lib : es2017 → es2022
├── src/utils/
│   ├── field-props.ts                # NOUVEAU : Mixin des réglages communs
│   ├── field.tsx                     # FieldHeader / FieldText réutilisés partout
│   └── validation.ts                 # messages de validation fr / en, étendus si besoin
├── src/global/
│   └── field.css                     # --cr-field-height, :host([size]), slots start / end
├── src/components/cr-{input,textarea,select,checkbox,switch,radio-group,slider,rating,
│   quantity,otp,date-picker,file-upload,tag-input,card-input,search,segmented}/
│                                     # extends Mixin(fieldProps), parts communs, événements
└── test/
    └── field-props.test.ts           # si une logique pure est extraite

packages/react/src/generated/          # régénéré par le build Stencil

playground/next/
├── app/fields-common-demo.tsx        # NOUVEAU : les 16 champs, états et tailles
├── tests/fields.ts                   # NOUVEAU : liste des 16 champs pour les tests
└── tests/fields-{help,size,events,parts,readonly,slots,a11y}.spec.ts  # NOUVEAU : un e2e par story, en boucle sur les 16 champs

docs/
├── content/docs/formulaires.mdx       # NOUVEAU (en)
├── content/docs/formulaires.fr.mdx    # NOUVEAU (fr)
├── content/docs/meta.json, meta.fr.json  # entrée « formulaires »
└── demos/fields-common.tsx, demos/en/fields-common.tsx

.changeset/apis-formulaire-uniformes.md  # minor core + react
```

**Structure Decision**: monorepo existant, sans nouveau paquet. Le cœur du travail est dans `packages/core` ; la doc et le playground suivent leurs conventions actuelles.

## Ordre de réalisation

1. **Cible ES2022 seule**, vérifiée par la suite complète. C'est le seul changement transversal à risque.
2. **Mixin `fieldProps`** et passage de `cr-input` (le modèle), puis des 15 autres champs. Chacun se fait dans un fichier de moins de 200 lignes.
3. **US1 — aide, erreur, obligatoire** sur les champs qui en manquent (P1).
4. **US2 — taille** : `--cr-field-height` dans `field.css` et les CSS des champs (P2).
5. **US3 — événements manquants** (P3).
6. **US4 — zones stylables communes** (P4).
7. **US5 — lecture seule** (P5).
8. **US6 — slots `start` et `end`** (P6).
9. **Doc « Formulaires »**, changeset, suite e2e complète.

Chaque étape est livrable seule. Les étapes 3 à 8 suivent l'ordre de priorité de la spec.

## Complexity Tracking

Aucune violation de la constitution à justifier.
