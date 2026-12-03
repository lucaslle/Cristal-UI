# Implementation Plan: Réinitialisation et restauration des champs

**Branch**: `002-champs-reset-restauration` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-champs-reset-restauration/spec.md`

## Summary

Les 16 champs de formulaire se comportent comme des champs natifs à la réinitialisation et au retour par l'historique.

- **La recherche se réinitialise** et se désactive avec son groupe de champs. C'est l'ajout de `formResetCallback` et de `formDisabledCallback`, comme sur les 15 autres champs.
- **La valeur de départ devient la même règle partout** : la dernière valeur posée par la page. Un `@Watch` sur la propriété de valeur la met à jour, sauf quand le changement vient de la personne. Une petite fonction partagée lève un drapeau pendant les saisies.
- **Les 13 champs restaurables** confient au navigateur un état texte (`setFormValue(value, state)`) et le relisent dans `formStateRestoreCallback`. Les 4 cas sensibles passent un état `null` : rien n'est écrit dans l'historique.

Un essai dans Chromium a validé le mécanisme, y compris pour un élément défini après le chargement. Aucune API ne change : c'est un correctif.

## Technical Context

**Language/Version**: TypeScript 5, Stencil 4.45.2, cible ES2022 (spec 001).

**Primary Dependencies** :
- Stencil (`AttachInternals`, rappels `formResetCallback`, `formDisabledCallback` et `formStateRestoreCallback`, `@Watch`) ;
- `@lit/react` pour les enveloppes React, qui ne changent pas ;
- Fumadocs pour la doc.

**Storage**: l'état mémorisé par le navigateur dans l'historique de session. Rien n'est stocké par Cristal.

**Testing** :
- Vitest pour la fonction partagée (`packages/core/test/field-memory.test.ts`, `--maxWorkers=2`).
- Playwright dans Chromium (`--workers=2`) :
  - `tests/fields-reset.spec.ts` sur la page `/champs` existante ;
  - `tests/fields-restore.spec.ts` sur une nouvelle page `/champs/restauration`.

**Target Platform**: navigateurs à jour. Chrome et Edge sont vérifiés par les tests ; Firefox et Safari implémentent le même rappel standard, sans test automatique ici.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: rien de mesurable. Il y a un `@Watch` de plus par champ et une chaîne par appel à `setFormValue`.

**Constraints** :
- fichiers de moins de 200 lignes : 5 champs sont entre 191 et 198 lignes (research R10) ;
- aucune rupture : les tests existants passent sans modification ;
- aucune donnée sensible confiée au navigateur.

**Scale/Scope** :
- 16 composants ;
- 1 utilitaire nouveau, `utils/field-memory.ts` ;
- 1 page de playground et 2 fichiers e2e ;
- 1 section de doc dans les deux langues ;
- 1 changeset `patch`.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Pas d'erreur affichée après une restauration avant interaction ; une réinitialisation efface les annonces en attente ; un champ désactivé par son groupe sort de l'ordre de tabulation. | Conforme |
| II. Web Components d'abord | Mécanisme standard des éléments associés aux formulaires, dans `packages/core` ; les enveloppes React ne changent pas. | Conforme |
| III. Petit et lisible | Logique commune dans un utilitaire de quelques lignes ; 3 à 6 lignes par champ ; extraction préalable si un fichier dépasse 200 lignes. | Conforme |
| IV. Personnalisable par les tokens | Aucun style touché. | Sans objet |
| V. Testé à chaque niveau | Test unitaire de l'utilitaire ; e2e sur les 16 champs pour la réinitialisation, sur les 17 cas (13 restaurables et 4 sensibles) pour la restauration ; tests qui attendent des états, pas des durées. | Conforme |
| VI. Bilingue | Section de la page « Formulaires » en français et en anglais ; changeset dans les deux langues. | Conforme |
| VII. Publication maîtrisée | Changeset `patch` pour core et react ; aucun changement d'API. | Conforme |

**Re-check après Phase 1** : la conception n'ajoute ni propriété, ni paquet, ni dépendance. Le seul écart possible est la limite de 200 lignes, traité par extraction (R10). Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/002-champs-reset-restauration/
├── plan.md                    # Ce fichier
├── research.md                # Décisions R1 à R11
├── data-model.md              # Valeur de départ, état mémorisé, tableau des 16 champs
├── quickstart.md              # Guide de validation
├── contracts/
│   └── field-reset-restore.md # Garanties de réinitialisation et de restauration
├── checklists/
│   └── requirements.md        # Qualité de la spec
└── tasks.md                   # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/
├── src/utils/
│   └── field-memory.ts          # NOUVEAU : saisie de la personne (drapeau), état texte pour setFormValue, lecture de l'état
├── src/components/cr-{input,textarea,select,checkbox,switch,radio-group,segmented,slider,
│   rating,quantity,date-picker,tag-input,search}/
│                                # @Watch de la valeur de départ, état mémorisé, formStateRestoreCallback
├── src/components/cr-{otp,card-input,file-upload}/
│                                # état null ; cr-otp : valeur de départ comme les autres
├── src/components/cr-search/    # + formResetCallback, formDisabledCallback
└── test/
    └── field-memory.test.ts     # NOUVEAU

playground/next/
├── app/champs/restauration/page.tsx  # NOUVEAU : les 16 champs non contrôlés et un lien vers une autre page
├── app/fields-restore-demo.tsx       # NOUVEAU
└── tests/fields-{reset,restore}.spec.ts  # NOUVEAU

docs/content/docs/formulaires.mdx, formulaires.fr.mdx  # section « Réinitialisation et restauration »

.changeset/champs-reset-restauration.md  # patch core + react, FR et EN
```

**Structure Decision**: monorepo existant, sans nouveau paquet. Le travail est dans `packages/core`, et le playground et la doc suivent leurs conventions.

## Ordre de réalisation

1. **US1, la recherche** : réinitialisation et groupe désactivé (P1). C'est une petite PR livrable seule.
2. **US3, la valeur de départ** : `utils/field-memory.ts` et son test unitaire, puis le `@Watch` sur les 16 champs et l'effacement des traces (R6). Cette étape passe avant la restauration, qui s'appuie sur la même distinction entre la page et la personne.
3. **US2, la restauration** : état mémorisé et `formStateRestoreCallback` sur les 13 champs, état `null` sur les 4 cas sensibles, page et test e2e de restauration.
4. **Doc, changeset**, puis toute la suite e2e.

L'US3 (P3) passe avant l'US2 (P2) pour une raison technique : la restauration ne doit pas changer la valeur de départ (FR-011), et ce n'est vérifiable qu'une fois la règle unique en place. L'US1 reste livrable seule.

## Risques

- **React contrôlé** : un champ qui reçoit `value` en React n'est pas restauré, la page l'emporte (R8). C'est le comportement natif ; la doc le dit.
- **Navigateurs hors Chromium** : le rappel standard est supposé, mais aucun test automatique ne le couvre.
- **Fichiers proches de 200 lignes** : une extraction préalable peut être nécessaire sur `cr-segmented` et `cr-date-picker`.

## Complexity Tracking

Aucune violation de la constitution à justifier.
