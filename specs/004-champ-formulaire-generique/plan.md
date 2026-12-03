# Implementation Plan: Champ générique, groupe de champs et récapitulatif des erreurs

**Branch**: `004-champ-formulaire-generique` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/004-champ-formulaire-generique/spec.md`

## Summary

Trois composants nouveaux étendent les règles des 16 champs de la spec 001 au reste du formulaire :

- **`cr-field`** habille un contrôle natif ou tiers.
  - Il crée dans la page le texte du libellé, de l'aide et de l'erreur, et le relie au contrôle par `aria-labelledby`, `aria-describedby` et `aria-invalid`. Le lien fonctionne parce que les deux sont dans le même arbre.
  - Il les affiche dans les zones stylables communes.
  - Pour un contrôle natif, il applique la validation de Cristal.
- **`cr-fieldset`** nomme un groupe par un `fieldset` interne et porte une aide, une erreur commune et la marque obligatoire. Il propage lui-même la désactivation : un essai a montré qu'un `fieldset` en shadow DOM ne désactive pas les champs projetés.
- **`cr-error-summary`** recueille les événements `invalid` du formulaire, liste les erreurs avec un lien vers chaque champ, prend le focus et offre `show()` pour les erreurs du serveur.

Deux ajouts sans rupture : `validity` et `validationMessage` en lecture sur les 16 champs, et `handleInvalid` qui laisse le focus au récapitulatif. C'est une version mineure.

## Technical Context

**Language/Version**: TypeScript 5, Stencil 4.45.2, cible ES2022.

**Primary Dependencies** : utilitaires existants (`FieldText`, `RequiredMark`, `validationMessage`, `kindOf`, `handleInvalid`, `replayError`, `t`), styles `global/field-text.css` et `field-error.css`, Mixin `fieldProps`. Aucune dépendance nouvelle.

**Storage**: N/A.

**Testing** :
- **Vitest** pour la construction et le tri des entrées du récapitulatif.
- **Playwright et axe** dans Chromium (`--workers=2`), sur une page `/formulaire-generique` et dans 3 fichiers e2e.

**Target Platform**: navigateurs à jour. React 18 et 19, et Next.js avec rendu serveur : le texte du libellé est créé au chargement côté client, et le shadow DOM affiche le libellé dès le rendu serveur.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: un `MutationObserver` par groupe désactivé seulement ; aucun coût hors envoi pour le récapitulatif.

**Constraints** :
- fichiers de moins de 200 lignes ;
- aucune rupture (SC-006) ;
- WCAG 2.1 AA, RGAA 11.10 ;
- textes en français et en anglais.

**Scale/Scope** :
- 3 composants nouveaux, 2 utilitaires nouveaux, 2 utilitaires retouchés (`field-props.ts`, `validation.ts`) ;
- 1 page de playground et 3 fichiers e2e ;
- 3 sections de la page « Formulaires » dans les deux langues.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Nom, description et état invalide par références dans le même arbre ; groupe nommé par `fieldset` et `legend` ; récapitulatif focalisé, titre avec le nombre, liens vers les champs (RGAA 11.10) ; marque obligatoire non portée par la couleur seule ; axe dans 5 états et 2 thèmes. | Conforme |
| II. Web Components d'abord | Trois composants Stencil, enveloppes React générées ; la validation repose sur la validation native et `ElementInternals`. | Conforme |
| III. Petit et lisible | Réutilisation de `FieldText`, `RequiredMark`, `validationMessage` et `handleInvalid` ; logique partagée dans `field-control.ts` et `error-summary.ts` ; trois fichiers sous 200 lignes. | Conforme |
| IV. Personnalisable par les tokens | Styles de `global/field-text.css` ; encadré du récapitulatif avec les tokens de couleur `danger`, de rayon et d'espacement. | Conforme |
| V. Testé à chaque niveau | Vitest pour les entrées ; un e2e par story ; styles comparés à `cr-input` ; suite existante inchangée. | Conforme |
| VI. Bilingue | `errorSummary(n)` accordé en français et en anglais ; doc et démos dans les deux langues. | Conforme |
| VII. Publication maîtrisée | Changeset `minor`, bilingue ; uniquement des ajouts. | Conforme |

**Re-check après Phase 1** : la conception n'ajoute ni dépendance ni rupture. Deux compromis :
- la désactivation propagée par `cr-fieldset` (R5), qui ne retire jamais un `disabled` posé par la page ;
- ce qu'un contrôle tiers à shadow DOM doit accepter (R3), qui est documenté.

Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/004-champ-formulaire-generique/
├── plan.md                          # Ce fichier
├── research.md                      # Décisions R1 à R12
├── data-model.md                    # Propriétés, états, ajouts aux réglages communs
├── quickstart.md                    # Guide de validation
├── contracts/
│   └── field-fieldset-summary.md    # Usage et garanties des trois composants
├── checklists/
│   └── requirements.md              # Qualité de la spec
└── tasks.md                         # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/
├── src/components/
│   ├── cr-field/              # NOUVEAU : cr-field.tsx, cr-field.css
│   ├── cr-fieldset/           # NOUVEAU : cr-fieldset.tsx, cr-fieldset.css
│   └── cr-error-summary/      # NOUVEAU : cr-error-summary.tsx, cr-error-summary.css
├── src/utils/
│   ├── field-control.ts       # NOUVEAU : contrôle habillé, états, liens, textes dans la page
│   ├── error-summary.ts       # NOUVEAU : entrées (libellé, message, cible) et tri par position
│   ├── field-props.ts         # + validity, validationMessage en lecture
│   ├── validation.ts          # handleInvalid laisse le focus au récapitulatif
│   └── messages-fr.ts, messages-en.ts   # errorSummary(n)
└── test/error-summary.test.ts # NOUVEAU

packages/react/src/components.ts   # CrField, CrFieldset, CrErrorSummary (withAttributes)

playground/next/
├── app/formulaire-generique/page.tsx, app/generic-form-demo.tsx   # NOUVEAU
└── tests/{field,error-summary,fieldset}.spec.ts                  # NOUVEAU

docs/
├── content/docs/formulaires(.fr).mdx   # sections champ générique, groupe, récapitulatif
└── demos/field-generic.tsx, fieldset-basic.tsx, error-summary-basic.tsx (+ en/)

.changeset/champ-formulaire-generique.md   # minor core + react, FR et EN
```

**Structure Decision**: monorepo existant, sans nouveau paquet. Trois composants dans `packages/core`, enveloppés pour React comme les autres.

## Ordre de réalisation

1. **US1, `cr-field`** : utilitaire du contrôle habillé, composant, validation native, styles identiques (P1). C'est une première livraison.
2. **US2, `cr-error-summary`** : `validity` et `validationMessage` dans les réglages communs, `handleInvalid`, entrées et composant, `show()` (P2).
3. **US3, `cr-fieldset`** : nom, aide, erreur, marque, désactivation propagée, et entrée de groupe dans le récapitulatif (P3).
4. **Doc, changeset**, puis toute la suite e2e.

L'US2 est utile seule pour les 16 champs et les champs natifs. Elle liste les contrôles habillés une fois l'US1 faite, et les groupes une fois l'US3 faite.

## Risques

- **Textes créés dans le light DOM** de `cr-field`, à côté du contrôle géré par React : React ne retire pas des nœuds qu'il n'a pas créés, mais c'est à vérifier dans le test e2e, par un rendu React qui change le contrôle.
- **`disabled` posé par le groupe** sur un champ que React contrôle aussi : un nouveau rendu peut le retirer. La doc conseille de piloter la désactivation au niveau du groupe seulement.
- **Les événements `invalid`** ne se déclenchent que pour les éléments que le navigateur valide. Un contrôle tiers sans validation n'y figure que si la page lui a donné une erreur et qu'un `cr-field` la porte. `cr-field` ajoute donc une entrée pour un contrôle tiers en erreur, au moment de la collecte.

## Complexity Tracking

Aucune violation de la constitution à justifier.
