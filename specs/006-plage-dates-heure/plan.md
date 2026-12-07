# Implementation Plan: Plage de dates et sélecteur d'heure

**Branch**: `006-plage-dates-heure` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/006-plage-dates-heure/spec.md`

## Summary

Deux champs de formulaire de plus, qui reprennent le vocabulaire du sélecteur de date et les réglages communs des 16 autres :

- **`cr-date-range`** :
  - `start` et `end` en ISO, deux saisies dans le format de la langue (mêmes `parseDate` et `formatDate` que `cr-date-picker`) ;
  - le calendrier du sélecteur de date, étendu d'une période : premier jour, puis dernier, remis dans l'ordre ;
  - des raccourcis prêts à l'emploi (`presets`) ou propres (`<option value="début/fin">`) ;
  - envoi sous `name-start` et `name-end`.
- **`cr-time-picker`** :
  - valeur HH:MM sur 24 heures, affichée en 24 h en français et en 12 h en anglais ;
  - saisie tolérante (« 14h30 », « 1430 », « 2:30 pm ») ;
  - liste d'horaires bornée, en combobox éditable de l'APG.
- **Tests communs** : les deux balises rejoignent la liste des champs des tests communs. Toutes les règles des specs 001 et 002 s'appliquent sans test propre (US4, SC-001).

## Technical Context

**Language/Version**: TypeScript 5, TSX, CSS, Stencil 4.45.2.

**Primary Dependencies** :
- `utils/date.ts`, `utils/date-field.tsx`, `utils/calendar-view.tsx` (sélecteur de date) ;
- `utils/listbox.ts`, `utils/listbox-view.tsx`, `utils/popup.ts` (listes) ;
- `fieldProps`, `FieldHeader`, `setFieldValidity`, `field-memory` (specs 001, 002), `fieldStates` (spec 008) ;
- `Intl.DateTimeFormat` pour l'heure.

Aucune dépendance nouvelle.

**Storage**: aucun.

**Testing** :
- **Vitest** : logique pure de la plage et de l'heure, à date fixe ;
- **Playwright e2e** : un fichier par champ, horloge figée pour les raccourcis ; suites communes des champs étendues ; axe ;
- **Captures** (spec 011) : les deux champs en s, m, l, plus calendrier et liste ouverts ;
- **Poids** : un seuil par composant.

**Target Platform**: navigateurs à jour, rendu serveur des attributs, React et Next.js.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: aucun calcul en continu ; la liste d'horaires compte au plus 1 440 entrées (pas d'une minute), 48 par défaut.

**Constraints** :
- `cr-date-picker` inchangé (SC-006) ;
- aucun décalage de fuseau ;
- cibles de 24 × 24 px au moins ;
- fichiers de moins de 200 lignes ;
- doc en français et en anglais.

**Scale/Scope** :
- 2 composants, 2 modules de logique pure, environ 20 textes intégrés ;
- `CalendarPanel` étendu ;
- 3 fichiers e2e, 2 fichiers Vitest ;
- 2 pages de doc × 2 langues.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Motifs APG (Date Picker Dialog, combobox), noms « du / au », période sans la couleur seule, raccourcis `aria-pressed`, erreurs sur la saisie fautive ; axe dans 6 états × ouvert × 2 thèmes. | Conforme |
| II. Web Components d'abord | Champs associés aux formulaires natifs (`FormData`), enveloppes React générées. | Conforme |
| III. Petit et lisible | Réutilise date, calendrier, listes et réglages communs ; logique pure à part ; pas de dépendance de dates. | Conforme |
| IV. Personnalisable par les tokens | Tailles, couleurs, densité par les variables existantes des champs. | Conforme |
| V. Testé à chaque niveau | Vitest, e2e, suites communes, axe, captures, poids. | Conforme |
| VI. Bilingue | Formats, textes et raccourcis en français et en anglais ; doc dans les deux langues. | Conforme |
| VII. Publication maîtrisée | Changeset `minor` (core, react) ; `cr-date-picker` sans rupture. | Conforme |

**Re-check après Phase 1** : `CalendarPanel` gagne des propriétés facultatives (période, raccourcis). Le sélecteur de date ne les passe pas, et ses tests et captures garantissent qu'il ne change pas. Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/006-plage-dates-heure/
├── plan.md               # Ce fichier
├── research.md           # Décisions R1 à R9
├── data-model.md         # Période, choix au calendrier, raccourcis, heure, horaires, textes
├── quickstart.md         # Guide de validation
├── contracts/
│   └── champs-temporels.md   # Usage, garanties, zones
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/src/
├── components/cr-date-range/         # NOUVEAU : composant, CSS, vues (saisies, raccourcis)
├── components/cr-time-picker/        # NOUVEAU : composant, CSS
├── utils/date-range.ts               # NOUVEAU : choix, ordre, raccourcis, problèmes
├── utils/time.ts                     # NOUVEAU : lecture, affichage, créneaux, problèmes
├── utils/calendar-view.tsx           # période et raccourcis facultatifs
├── utils/messages-{fr,en}.ts         # textes
packages/core/test/{date-range,time}.test.ts   # NOUVEAU
packages/core/size-limits.json                  # 2 seuils

playground/next/
├── app/fields-common-demo.tsx (+ captures/fields.tsx)   # les deux champs
├── tests/fields.ts                   # 18 champs
└── tests/{date-range,time-picker,temporal-a11y}.spec.ts  # NOUVEAU

docs/content/docs/composants/{plage-de-dates,selecteur-d-heure}(.fr).mdx, docs/demos/…   # NOUVEAU
docs/content/docs/formulaires(.fr).mdx   # 18 champs
.changeset/plage-dates-heure.md
```

**Structure Decision**: monorepo existant, sans nouveau paquet. Les deux champs suivent la structure des autres ; la logique pure va dans `utils/` pour Vitest et la limite de 200 lignes.

## Ordre de réalisation

1. **Textes, `utils/date-range.ts`, `utils/time.ts` et leurs tests.**
2. **US1** (P1) : `cr-date-range`, saisie et calendrier de période.
3. **US2** (P2) : raccourcis.
4. **US3** (P3) : `cr-time-picker`.
5. **US4** (P4) : les deux champs dans la liste des tests communs, démo des champs, captures en trois tailles.
6. **Doc, axe, poids**, puis toute la suite.

## Risques

- **Calendrier partagé** : `CalendarPanel` et sa grille servent au sélecteur de date. Toute modification est faite derrière des propriétés facultatives, et `date-picker.spec.ts` et ses captures servent de garde-fou à chaque étape.
- **Une validité, deux saisies** : `ElementInternals.setValidity` ne prend qu'une ancre ; le message vise la saisie fautive (début ou fin). Les suites communes supposent un seul contrôle (`[part~="control"]`) ; les deux saisies portent `control`, et la boîte sert de `box` pour la taille.
- **Heure en anglais** : `Intl` peut rendre « 2:30 PM » avec une espace insécable étroite (U+202F) selon le navigateur. L'affichage la remplace par une espace normale, pour que la saisie relue soit identique.
- **Raccourcis et date du jour** : calculés à l'ouverture du calendrier, pas au chargement. Les tests figent l'horloge (`page.clock`), et Vitest passe la date en paramètre.
- **Build local du playground** : mode compile, comme pour les specs 013 et 005.

## Complexity Tracking

Aucune violation de la constitution à justifier.
