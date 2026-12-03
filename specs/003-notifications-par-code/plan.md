# Implementation Plan: Notifications et confirmation appelables par code

**Branch**: `003-notifications-par-code` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-notifications-par-code/spec.md`

## Summary

Deux appels exportés par `@cristal-ui/core` et réexportés par `@cristal-ui/react`, sans composant fournisseur :

- **`toast({ heading, message, variant, duration, action })`** affiche une notification et renvoie une poignée `{ close(), closed }`. Elle crée un `cr-alert` dans le `cr-toaster` de la page, ou dans un `cr-toaster` qu'elle ajoute. Elle tient une file : 3 notifications visibles au plus.
- **`ask({ question, description, confirmLabel, cancelLabel })`** ouvre un `cr-dialog` de confirmation et répond `true` ou `false`.

Les comportements accessibles existants sont repris tels quels. Les composants reçoivent des ajouts facultatifs :

| Composant | Ajout |
|---|---|
| `cr-alert` | emplacement `action`, raison dans `crClose` |
| `cr-toaster` | repère « Notifications », popover pour passer au-dessus d'une modale |
| `cr-dialog` | `alert` et `description` |
| `utils/overlay.ts` | zone annoncée dans la modale ouverte |

C'est une version mineure.

## Technical Context

**Language/Version**: TypeScript 5, Stencil 4.45.2, cible ES2022.

**Primary Dependencies**: composants existants `cr-alert`, `cr-toaster`, `cr-dialog` et `cr-button` ; `utils/overlay.ts` ; `utils/i18n` (messages fr et en). Aucune dépendance nouvelle.

**Storage**: N/A. La file d'attente est un état du module, dans le navigateur.

**Testing** :
- Vitest pour la logique pure : file et durées par défaut.
- Playwright et axe dans Chromium (`--workers=2`, fixtures existantes), sur une page `/notifications` et dans 4 fichiers e2e.

**Target Platform**: navigateurs à jour. Sans popover (navigateurs anciens), la zone garde sa position fixe et passe sous une modale. Côté serveur, les deux appels sont sans effet.

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals**: rien de mesurable. Il y a au plus 3 bandeaux affichés.

**Constraints** :
- fichiers de moins de 200 lignes : `cr-alert.tsx` en fait 137 et `cr-alert.css` 198 (les styles de l'action devront aller dans un nouveau fichier) ;
- aucune rupture ;
- texte jamais interprété ;
- WCAG 2.1 AA (2.2.1 pour les durées).

**Scale/Scope** :
- 2 utilitaires nouveaux (`toast.ts`, `ask.ts`), plus la logique pure de file dans un troisième (`toast-queue.ts`) ;
- 3 composants et 1 utilitaire existants retouchés ;
- 1 page de playground et 4 fichiers e2e ;
- 2 sections de doc en deux langues.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Zone annoncée existante avant le message ; danger annoncé aussitôt ; pas de prise de focus ; erreurs et actions sans fermeture automatique (WCAG 2.2.1) ; action annoncée ; `alertdialog` nommé et décrit ; focus rendu ; axe sur 1 et 3 notifications et la confirmation, dans 2 thèmes. Limite documentée : pas d'action pendant une modale ouverte. | Conforme |
| II. Web Components d'abord | Les appels créent des éléments Cristal standards ; même import sans framework, en React et en Next.js ; rien côté serveur. | Conforme |
| III. Petit et lisible | Réutilisation de `cr-alert`, `cr-toaster` et `cr-dialog`, sans nouveau composant ; file en fonction pure ; styles de l'action dans un fichier à part. | Conforme |
| IV. Personnalisable par les tokens | Aucune valeur en dur nouvelle ; espacements et couleurs des composants existants. | Conforme |
| V. Testé à chaque niveau | Vitest pour la file et les durées ; un e2e par story ; axe ; tests actuels inchangés ; horloge simulée plutôt que des attentes. | Conforme |
| VI. Bilingue | Nouveaux messages (« Notifications », « Action disponible ») en français et en anglais ; doc et démos dans les deux langues. | Conforme |
| VII. Publication maîtrisée | Changeset `minor` pour core et react, bilingue ; uniquement des ajouts. | Conforme |

**Re-check après Phase 1** : la conception n'ajoute ni paquet ni composant, et ne change aucune API existante. Le seul compromis est la limite d'interaction pendant une modale (R5), documentée. Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/003-notifications-par-code/
├── plan.md                  # Ce fichier
├── research.md              # Décisions R1 à R12
├── data-model.md            # Notification, poignée, file, demande de confirmation, ajouts aux composants
├── quickstart.md            # Guide de validation
├── contracts/
│   └── toast-ask-api.md     # Signatures et garanties de toast() et ask()
├── checklists/
│   └── requirements.md      # Qualité de la spec
└── tasks.md                 # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/
├── src/utils/
│   ├── toast.ts             # NOUVEAU : toast(), zone, création du cr-alert, poignée
│   ├── toast-queue.ts       # NOUVEAU : file pure (entrées, attente, durées par défaut)
│   ├── ask.ts               # NOUVEAU : ask(), cr-dialog de confirmation, focus, file des demandes
│   ├── overlay.ts           # pile des modales ouvertes, zone annoncée dans la modale
│   ├── messages-fr.ts, messages-en.ts   # notifications, alertAction
├── src/components/
│   ├── cr-alert/            # emplacement action, annonce de l'action, raison dans crClose ; cr-alert-action.css
│   ├── cr-toaster/          # role region, nom, popover manuel
│   └── cr-dialog/           # alert, description
├── src/index.ts             # export de toast, ask et de leurs types
└── test/toast-queue.test.ts # NOUVEAU

packages/react/src/index.ts  # réexport de toast et ask

playground/next/
├── app/notifications/page.tsx, app/notifications-demo.tsx   # NOUVEAU
└── tests/{toast,ask,toast-action,toast-close}.spec.ts        # NOUVEAU

docs/
├── content/docs/composants/alerte(.fr).mdx         # section « Depuis le code » : toast()
├── content/docs/composants/confirmation(.fr).mdx   # section « Depuis le code » : ask(), et quand choisir quoi
└── demos/toast-*.tsx, demos/ask-*.tsx (+ en/)

.changeset/notifications-par-code.md   # minor core + react, FR et EN
```

**Structure Decision**: monorepo existant, sans nouveau paquet ni nouveau composant. Les deux appels sont des utilitaires de `packages/core`, exportés comme `defineIcons`.

## Ordre de réalisation

1. **US1, `toast()`** : file pure et son test, zone, création du bandeau, repère et popover de la zone, raison dans `crClose`, puis annonce dans une modale ouverte (P1). C'est une première livraison.
2. **US2, `ask()`** : `alert` et `description` sur `cr-dialog`, puis la confirmation, le focus et la file des demandes (P2).
3. **US3, l'action** : emplacement `action`, annonce et durée (P3).
4. **US4, la fermeture par code** : `close()` et `closed`, y compris pour une notification en attente (P4). La poignée existe dès l'US1 ; l'US4 en garantit les cas limites.
5. **Doc, changeset**, puis toute la suite e2e.

## Risques

- **Modale ouverte** : la notification est visible et annoncée, mais elle ne peut être ni fermée ni actionnée avant la fermeture de la modale (R5). C'est une limite de la plateforme, écrite dans la doc. Une modale native qui n'est pas de Cristal n'est pas couverte par l'annonce.
- **Popover remontré** : `hidePopover()` puis `showPopover()` à chaque notification doit rester sans saut visible. À vérifier dès la première tâche de l'US1.
- **`cr-alert.css`** est à 198 lignes : tout style ajouté va dans `cr-alert-action.css`.

## Complexity Tracking

Aucune violation de la constitution à justifier.
