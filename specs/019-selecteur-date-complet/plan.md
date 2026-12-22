# Implementation Plan: Sélecteur de date plus complet

**Branch**: `019-selecteur-date-complet` | **Date**: 2026-12-22 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/019-selecteur-date-complet/spec.md`

## Summary

Deux réglages sur les champs de date actuels, et un champ de plus :

- **`unavailable`** : jours de la semaine et dates précises dans une seule chaîne, `"saturday sunday 2026-12-25"` (R1). Un jour indisponible est barré, garde le focus au clavier et ne se choisit pas (R2). Le contrôle passe par `dateProblem`, commun aux trois champs (R3).
- **`months="2"`** : deux mois côte à côte, un seul sous 660 px (R5, R6).
- **`cr-date-time`** : les boîtes de saisie de la date et de l'heure sous un seul libellé, une seule valeur `2027-01-12T14:30` (R7, R9).
- **Découpage préalable** : l'état du calendrier devient une valeur avec des fonctions pures (R4), et la liste d'horaires sort de `cr-time-picker` (R8). Sans cela, les composants dépassent 200 lignes.
- **Correction** : la plage ne dit plus « Saisissez la date de fin. » quand on passe de « du » à « au » (R10).

## Technical Context

**Language/Version**: TypeScript 5, TSX, CSS, Stencil 4.45.2.

**Primary Dependencies** :
- **dates** : `utils/date.ts`, `date-field.tsx`, `calendar-view.tsx`, `date-range*.ts` ;
- **heures** : `utils/time.ts`, `time-view.tsx`, `listbox*.ts`, `popup*.ts` ;
- **champs** : `fieldProps`, `FieldHeader`, `setFieldValidity`, `afterPress`, `field-memory`, `fieldStates`.

Aucune dépendance nouvelle.

**Storage**: aucun.

**Testing** :
- **Vitest** : jours indisponibles, état du calendrier, horaires d'un jour, problèmes d'un moment ;
- **Playwright** : trois fichiers nouveaux, suites communes des champs étendues à `cr-date-time`, axe, dans les trois moteurs ;
- **Captures** : `cr-date-time` en trois tailles, un mois avec jours indisponibles, deux mois ;
- **Poids** : un seuil de plus.

**Target Platform**: Chrome et Edge 122, Firefox 128, Safari 17 et suivants ; rendu serveur ; React et Next.js.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: `unavailable` est lu une fois par rendu ; deux mois affichent au plus 84 cases.

**Constraints** :
- sans les nouveaux réglages, HTML, tests et captures des trois champs actuels inchangés (SC-007) ;
- fichiers de moins de 200 lignes : `cr-date-picker` en a 199, `cr-date-range` 198, `cr-time-picker` 192 ;
- `cr-date-picker` pèse 30,1 ko pour un seuil de 30,2 ko : le seuil montera ;
- doc en français et en anglais.

**Scale/Scope** :
- 1 composant, 2 propriétés sur 2 composants, 2 modules de logique pure ;
- 5 textes intégrés × 2 langues ;
- 3 fichiers e2e, 2 fichiers Vitest nouveaux et 3 complétés ;
- 1 page de doc nouvelle et 3 mises à jour, × 2 langues.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Motif Date Picker Dialog et combobox gardés. Jour indisponible atteignable et annoncé, barré et pas seulement grisé. Grilles nommées par leur mois. Erreur sur la saisie fautive. Axe dans les trois moteurs. | Conforme |
| II. Web Components d'abord | Champ associé au formulaire natif ; attributs simples, rendus côté serveur ; enveloppes React générées. | Conforme |
| III. Petit et lisible | Deux boîtes et deux panneaux réutilisés. Le découpage supprime une copie de la logique du calendrier au lieu d'en ajouter une. Aucune dépendance. | Conforme |
| IV. Personnalisable par les tokens | Aucune couleur nouvelle ; tailles et espacements par les tokens. Les seuils de 660 et 800 px viennent de la mesure (R5) : une requête média ne lit pas les variables CSS. | Conforme |
| V. Testé à chaque niveau | Vitest, e2e dans trois moteurs, suites communes, axe, captures, poids. | Conforme |
| VI. Bilingue | Textes, formats et doc dans les deux langues. Les mots de `unavailable` sont en anglais, comme ceux de `presets`. | Conforme |
| VII. Publication maîtrisée | Changeset `minor` bilingue ; aucune rupture. | Conforme |
| Droite à gauche | Mois rangés par `flex`, flèches par `logicalKey`, icônes déjà marquées ; `check:rtl` et tests de miroir. | Conforme |

**Re-check après Phase 1** : les vues partagées ne reçoivent que des propriétés facultatives. Un seul comportement existant change, le moment où la plage affiche ses messages. C'est une correction vers la spec 006, notée dans le changeset. Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/019-selecteur-date-complet/
├── plan.md               # Ce fichier
├── research.md           # Mesures, décisions R1 à R11
├── data-model.md         # Jours indisponibles, état du calendrier, moment, textes
├── quickstart.md         # Guide de validation
├── contracts/
│   └── date-complete.md  # Usage, propriétés, garanties, zones
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/src/
├── utils/calendar-state.ts           # NOUVEAU : ouvrir, aller à, changer de mois
├── utils/date-time.ts                # NOUVEAU : valeur, bornes et horaires d'un jour, problème
├── utils/date.ts                     # jours indisponibles, dateProblem
├── utils/calendar-view.tsx           # aria-disabled, un ou deux mois
├── utils/date-field.tsx              # DateBox réglable ; calendarPopup suit la largeur
├── utils/date-range{,-calendar,-typing}.ts(x)   # unavailable ; message au départ du champ
├── utils/time.ts, time-view.tsx      # touches et vue de la liste, partagées ; TimeBox réglable
├── utils/messages-{fr,en}.ts, i18n.ts
├── components/cr-date-picker/        # unavailable, months ; CSS des deux mois
├── components/cr-date-range/         # unavailable, months
├── components/cr-time-picker/        # utilise la liste partagée
└── components/cr-date-time/          # NOUVEAU : composant, CSS
packages/core/test/{calendar-state,date-time}.test.ts   # NOUVEAU
packages/core/test/{date,date-range,time}.test.ts       # complétés
packages/core/size-limits.json        # cr-date-time, et les champs qui grossissent

playground/next/
├── app/temps/page.tsx                # livraison, congés, rendez-vous
├── app/{fields-common-demo,fields-restore-demo}.tsx, app/etats/fields.tsx, app/captures/fields.tsx
├── tests/{date-unavailable,date-months,date-time}.spec.ts   # NOUVEAU
├── tests/fields.ts                   # 19 champs
├── tests/{field-press,fields-events,fields-reset,fields-restore,temporal-a11y}.spec.ts
└── tests/visual/{capture,overlays.spec}.ts

docs/content/docs/composants/date-et-heure(.fr).mdx, meta(.fr).json    # NOUVEAU, entrée du menu
docs/content/docs/composants/{selecteur-de-date,plage-de-dates}(.fr).mdx
docs/content/docs/formulaires(.fr).mdx   # 19 champs
docs/demos/{,en/}date-time-basic.tsx, date-picker-unavailable.tsx, docs/components/api-states.ts
.changeset/date-complete.md
```

**Structure Decision**: monorepo existant, sans nouveau paquet. La logique pure va dans `utils/` pour Vitest et la limite de 200 lignes.

## Ordre de réalisation

1. **Découpage sans changement visible** : `calendar-state.ts`, liste d'horaires partagée. Les tests actuels des trois champs passent avant toute nouveauté.
2. **US1** (P1) : `unavailable` sur le sélecteur et la plage ; correction du message de la plage.
3. **US2** (P2) : `cr-date-time`.
4. **US3** (P3) : `months` sur les trois champs.
5. **US4** (P4) : suites communes à 19 champs, démos, captures en trois tailles.
6. **Doc, axe, poids, changeset**, puis toute la suite dans les trois moteurs.

Un commit par étape. Une seule PR, ouverte à la fin.

## Risques

- **Calendrier partagé** : une régression toucherait trois champs. L'étape 1 est livrée seule, contrôlée par les tests et captures actuels, sans les modifier.
- **Message de la plage** : aucun test actuel ne couvre le passage de « du » à « au ». Un test est écrit d'abord et doit échouer avant la correction.
- **Quitter `cr-date-time`** : le focus passe entre deux saisies, deux boutons, le calendrier et la liste. « Quitter » veut dire sortir du composant, pas d'une boîte ; chaque passage est testé.
- **Deux panneaux dans un champ** : ouvrir l'un doit fermer l'autre. Le calendrier se ferme déjà quand le focus part ailleurs ; la liste doit faire de même.
- **Changement de largeur, calendrier ouvert** : testé en redimensionnant la fenêtre, dans les trois moteurs.
- **Poids** : `cr-date-time` charge le calendrier et la liste. L'estimation est de 38 à 40 ko ; le seuil est fixé après mesure.
- **Dépendance à la PR 74** : la branche part de la 018, qui n'est pas fusionnée. La PR de la 019 s'ouvre après sa fusion, `main` étant alors reprise dans la branche.

## Complexity Tracking

Aucune violation de la constitution à justifier.
