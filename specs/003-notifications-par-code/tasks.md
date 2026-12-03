# Tasks: Notifications et confirmation appelables par code

**Input**: Design documents from `/specs/003-notifications-par-code/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/toast-ask-api.md, quickstart.md

**Tests**: inclus. La spec exige l'audit d'accessibilité (FR-019), et le principe V impose des e2e par composant et des tests unitaires pour toute logique pure.

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US4).

## Path Conventions

- Utilitaires : `packages/core/src/utils/` (`toast.ts`, `toast-queue.ts`, `ask.ts`, `overlay.ts`)
- Composants retouchés : `packages/core/src/components/cr-{alert,toaster,dialog}/`
- Exports : `packages/core/src/index.ts`, `packages/react/src/index.ts`
- Tests unitaires : `packages/core/test/` (Vitest, `--maxWorkers=2`)
- Démo et e2e : `playground/next/app/notifications/`, `playground/next/tests/` (Playwright, `--workers=2`, `test` et `expect` importés de `./fixtures`)
- Doc : `docs/content/docs/composants/alerte(.fr).mdx`, `confirmation(.fr).mdx`, `docs/demos/` et `docs/demos/en/`

Règles pour toutes les tâches :
- **Lignes** : chaque fichier source reste sous 200 lignes. `cr-alert.css` en fait déjà 198 : tout nouveau style du bandeau va dans `cr-alert-action.css`.
- **Texte** : jamais d'`innerHTML`. Le texte passe par des propriétés, `textContent` ou `document.createTextNode` (FR-007).
- **Rendu serveur** : sans `document`, les deux appels sont sans effet (FR-017).

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 [P] Créer .changeset/notifications-par-code.md : `minor` pour `@cristal-ui/core` et `@cristal-ui/react`, texte en français puis en anglais. Il présente `toast()` et `ask()`, et liste les ajouts facultatifs :
  - `cr-alert` : emplacement `action`, `detail` de `crClose` ;
  - `cr-dialog` : `alert` et `description` ;
  - `cr-toaster` : repère « Notifications » et popover.
- [X] T002 [P] Ajouter les messages dans packages/core/src/utils/messages-fr.ts et messages-en.ts :
  - `notifications` : « Notifications » / « Notifications » ;
  - `alertAction(label)` : « Action disponible : {label} » / « Action available: {label} ».

  Vérifier que `confirm` et `cancel` existent déjà dans les deux langues.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: la page de démonstration et les exports, communs aux 4 stories.

**⚠️ CRITICAL**: aucune user story ne commence avant la fin de cette phase.

- [X] T003 Créer playground/next/app/notifications-demo.tsx (`'use client'`), une page **sans `cr-toaster` posé**. Un bouton par scénario, chacun avec un `data-testid` :
  - une notification de chaque type ;
  - 5 notifications d'un coup ;
  - un message piège `<img src=x onerror="window.pwned=1">` ;
  - une notification avec l'action « Annuler » ;
  - « Envoi en cours… » sans durée, plus un bouton « Fermer par le code » ;
  - une confirmation, avec la réponse affichée dans un `output` ;
  - l'ouverture d'un `CrDialog` suivie d'une notification.

  Les poignées et les réponses sont rangées dans `window.toasts` et `window.answers`, pour que les tests les lisent.
- [X] T004 Créer playground/next/app/notifications/page.tsx (démo et `<Hydrated />`), et une seconde page playground/next/app/notifications/zone/page.tsx où un `CrToaster` contient déjà un `CrAlert` posé par la page.
- [X] T005 [P] Exporter les deux appels et leurs types depuis packages/core/src/index.ts, d'abord en signatures vides dans packages/core/src/utils/toast.ts et ask.ts, puis les réexporter depuis packages/react/src/index.ts (`export { toast, ask } from '@cristal-ui/core/dist/components'` et les types). Construire core et react, puis vérifier que `dist/components/index.d.ts` expose bien `toast` et `ask`.

**Checkpoint** : la page `/notifications` se construit, et tous les tests actuels passent.

---

## Phase 3: User Story 1 - Une notification en un appel (Priority: P1) 🎯 MVP

**Goal**: `toast()` affiche une notification accessible, sans zone posée ni état tenu par la page (FR-001 à FR-008, cas « modale ouverte »).

**Independent Test**: la page `/notifications`, sans zone, et un bouton par appel.

### Tests for User Story 1

- [X] T006 [P] [US1] Créer packages/core/test/toast-queue.test.ts pour les fonctions pures de T009 :
  - durée par défaut : 5000, 0 pour `danger`, 0 avec action, et `duration` explicite respectée ;
  - avec 5 entrées et 3 places, les 3 premières entrent et 2 attendent ;
  - après une fermeture, la plus ancienne en attente entre ;
  - retirer une entrée en attente ne change pas les visibles.
- [X] T007 [US1] Créer playground/next/tests/toast.spec.ts. Scénarios :
  1. **Une réussite** : une zone `cr-toaster` est créée, puis le bandeau y entre, avec l'icône et le préfixe lu. L'élément focalisé avant l'appel l'est toujours.
  2. **Fermeture automatique** : une info se ferme après 5 s avec `page.clock` ; une erreur est toujours là après 10 s.
  3. **5 appels** : 3 bandeaux visibles, la plus récente en bas. Fermer le premier fait entrer le quatrième.
  4. **Message piège** : affiché tel quel, aucun `img` dans le DOM, `window.pwned` indéfini.
  5. **Zone posée à la main** (page `/notifications/zone`) : la notification arrive dans cette zone, à côté du bandeau de la page.
  6. **Modale ouverte** : le bandeau est au-dessus du fond assombri (`elementFromPoint` au centre du bandeau renvoie un élément de la zone), et la zone annoncée de la modale contient le texte.
  7. **axe** : 1 puis 3 notifications des 4 types, thèmes clair et sombre, avec `reducedMotion: 'reduce'` pour mesurer les couleurs finales.

  Voir le test échouer.

### Implementation for User Story 1

- [X] T008 [US1] cr-alert, dans packages/core/src/components/cr-alert/cr-alert.tsx :
  - `crClose` passe de `EventEmitter<void>` à `EventEmitter<'timeout' | 'dismiss' | 'code'>` ;
  - `close(direction, reason = 'dismiss')`, et la fin de la barre appelle `close(1, 'timeout')` ;
  - `open` mis à `false` de l'extérieur donne `'code'` ;
  - la raison est remise à zéro après l'émission ;
  - documenter `detail` dans le commentaire de l'événement.
- [X] T009 [P] [US1] Créer packages/core/src/utils/toast-queue.ts (fonctions pures, sans DOM) :
  - `defaultDuration({ variant, duration, action })` ;
  - `admit(visible, waiting, max = 3)` → `{ enter, wait }`.
- [X] T010 [US1] cr-toaster, dans packages/core/src/components/cr-toaster/cr-toaster.tsx et .css :
  - `Host` avec `role="region"`, `aria-label={t(el).notifications}` et `popover="manual"` ;
  - `componentDidLoad` appelle `showPopover()` si le navigateur le permet ;
  - une méthode `@Method() raise()` fait `hidePopover()` puis `showPopover()`.

  Dans le CSS, neutraliser les styles du navigateur pour `[popover]` (`inset`, `margin`, `border`, `padding`, `background`, `overflow`, `color`) pour garder la position actuelle en bas à droite.
- [X] T011 [US1] Créer `toast(options)` dans packages/core/src/utils/toast.ts :
  - **Sans `document`** : renvoyer une poignée inerte, dont `closed` est déjà résolu avec `'code'`.
  - **La zone** : trouver le premier `cr-toaster`, ou en créer un à la fin de `body`.
  - **Le bandeau** :
    - créer un `cr-alert` (`variant`, `heading` en propriété, `duration = defaultDuration(...)`) ;
    - le message est ajouté avec `createTextNode`.
  - **L'entrée** : passer par la file `admit`, puis appeler `raise()` sur la zone.
  - **La fermeture** : écouter `crClose` pour retirer le bandeau, résoudre `closed` une fois avec la raison, puis faire entrer la suivante.
  - **La poignée** renvoyée est `{ close, closed }`.
- [X] T012 [US1] Dans packages/core/src/utils/overlay.ts, `syncDialog` tient une pile des modales ouvertes. À l'ouverture, il pose dans la balise `dialog` une zone annoncée vide et masquée (`role="status"`, plus une seconde en `role="alert"`, dans une classe `sr-only` existante ou ajoutée à `global/overlay.css`). À la fermeture, il retire la modale de la pile.

  Exporter `announceInModal(text, urgent)`, qui écrit dans la zone de la modale du dessus et ne fait rien si aucune modale n'est ouverte. `toast()` l'appelle avec « préfixe + titre + message ».
- [X] T013 [US1] Construire tokens, core et react, puis lancer tests/toast.spec.ts, le test unitaire et toute la suite e2e. Vérifier en particulier tests/alert.spec.ts et tests/overlays.spec.ts, qui ne doivent pas changer (FR-016).

**Checkpoint** : US1 livrable seule (SC-001 et SC-003 atteints, SC-004 pour les notifications).

---

## Phase 4: User Story 2 - Une confirmation qui répond oui ou non (Priority: P2)

**Goal**: `ask()` ouvre une modale de confirmation et répond `true` ou `false` (FR-011 à FR-015).

**Independent Test**: un bouton de la page `/notifications` qui appelle `ask()` et affiche la réponse.

### Tests for User Story 2

- [X] T014 [US2] Créer playground/next/tests/ask.spec.ts. Scénarios :
  1. **À l'ouverture** :
     - la modale a `role="alertdialog"`, son nom est la question et sa description l'explication ;
     - le focus est sur Annuler ;
     - les boutons portent les libellés donnés.
  2. **Les réponses** :
     - le bouton qui confirme donne `true` ;
     - Annuler, Échap et un clic à côté donnent `false`, chacun dans son test ;
     - à chaque fois, le focus revient au bouton déclencheur.
  3. **Sans libellés** : « Confirmer » et « Annuler », puis « Confirm » et « Cancel » sur la page en `lang="en"`.
  4. **Deux `ask()` d'un coup** : une seule modale ouverte, la seconde après la réponse à la première.
  5. **Élément disparu** : le déclencheur est retiré pendant la question. Le focus va à `main` après la réponse.
  6. **axe** : confirmation ouverte, thèmes clair et sombre.

  Voir le test échouer.

### Implementation for User Story 2

- [X] T015 [US2] cr-dialog, dans packages/core/src/components/cr-dialog/cr-dialog.tsx et utils/overlay.ts :
  - `@Prop() alert = false` met `role="alertdialog"` sur la balise `dialog` ;
  - `@Prop() description?: string` est rendu dans le contenu (`id="description"`), avec `aria-describedby="description"` sur la balise `dialog` ;
  - documenter les deux propriétés en français ;
  - sans elles, le rendu ne change pas.
- [X] T016 [US2] Créer `ask(options)` dans packages/core/src/utils/ask.ts :
  - **Sans `document`** : répondre `false`.
  - **File** : enchaîner sur une promesse du module, pour qu'une seule confirmation soit ouverte à la fois.
  - **Focus de départ** : retenir l'élément focalisé en descendant dans les `shadowRoot`.
  - **La modale** :
    - créer le `cr-dialog` (`alert`, `label` = question, `description`, `closeOnBackdrop`) et deux `cr-button` dans `slot="footer"`, Annuler (`secondary`) puis le bouton qui confirme ;
    - libellés par défaut `t(document.documentElement)`.
  - **Ouverture** : attendre `customElements.whenDefined('cr-dialog')` et `componentOnReady()`, ouvrir, puis focaliser Annuler une image plus tard.
  - **Réponse** : `true` seulement par le bouton qui confirme. Toute fermeture (`crClose`) donne `false`.
  - **Après la réponse** :
    - retirer la modale ;
    - rendre le focus à l'élément retenu s'il est encore dans la page, sinon à `main` (`tabindex="-1"` le temps du focus), sinon à `body`.
- [X] T017 [US2] Construire, puis lancer tests/ask.spec.ts et toute la suite e2e. Vérifier qu'aucun test de `cr-dialog` ni de `cr-confirm` n'a changé.

**Checkpoint** : SC-002 et SC-005 atteints, SC-004 pour la confirmation.

---

## Phase 5: User Story 3 - Une action dans la notification (Priority: P3)

**Goal**: une notification peut porter une action, atteignable au clavier et annoncée (FR-009, FR-010, FR-004 pour la durée).

**Independent Test**: la notification avec « Annuler » de la page `/notifications`.

### Tests for User Story 3

- [X] T018 [US3] Créer playground/next/tests/toast-action.spec.ts. Scénarios :
  1. **Atteinte au clavier** : l'action est atteinte au clavier (Tab, ou repère « Notifications ») et activée avec Entrée. `onAction` est appelée une fois, et `closed` vaut `'action'`.
  2. **Pas de fermeture automatique** : sans durée, la notification avec action est toujours là après 10 s (`page.clock`).
  3. **Annonce** : la zone annoncée du bandeau contient « Action disponible : Annuler ».
  4. **axe** : notification avec action, thèmes clair et sombre.

  Voir le test échouer.

### Implementation for User Story 3

- [X] T019 [US3] cr-alert, dans packages/core/src/components/cr-alert/cr-alert.tsx :
  - ajouter `<slot name="action" />` après le contenu, hors de la zone annoncée ;
  - quand `:scope > [slot="action"]` existe au rendu, ajouter dans la zone annoncée `<span class="sr-only">{m.alertAction(libellé)}</span>` ;
  - documenter `@slot action`.

  Les styles de placement vont dans packages/core/src/components/cr-alert/cr-alert-action.css, à ajouter aux `styleUrls`.
- [X] T020 [US3] Dans packages/core/src/utils/toast.ts, quand `options.action` est donné :
  - ajouter un `cr-button` (`slot="action"`, `size="s"`, `variant="secondary"`, `textContent` = libellé) ;
  - au clic, noter la raison `'action'`, appeler `onAction()` (une exception est relancée après la fermeture), puis fermer.
- [X] T021 [US3] Construire, puis lancer tests/toast-action.spec.ts et tests/alert.spec.ts.

---

## Phase 6: User Story 4 - Fermer une notification par code (Priority: P4)

**Goal**: `close()` ferme une notification affichée ou en attente, et `closed` donne la raison une seule fois (FR-008).

**Independent Test**: « Envoi en cours… » puis le bouton « Fermer par le code » de la page `/notifications`.

### Tests for User Story 4

- [X] T022 [US4] Créer playground/next/tests/toast-close.spec.ts. Scénarios :
  1. **Notification affichée** : `close()` la fait partir, avec la même animation qu'une fermeture par la personne. `closed` vaut `'code'`.
  2. **Plusieurs fermetures** : `close()` appelé deux fois, puis une fermeture par la personne, ne résolvent `closed` qu'une fois.
  3. **Notification en attente** : sur la 5e de 5 appels, `close()` résout `closed` avec `'code'`, et cette notification n'entre jamais dans la zone, même quand les places se libèrent.
  4. **Les autres raisons** : `'timeout'` à la fin de la durée et `'dismiss'` par le bouton Fermer.

  Voir le test échouer.

### Implementation for User Story 4

- [X] T023 [US4] Dans packages/core/src/utils/toast.ts, compléter la poignée :
  - `close()` sur une entrée en attente la retire de la file et résout `'code'` ;
  - `close()` sur une entrée affichée note `'code'` et met `open` à `false` ;
  - un drapeau garantit une seule résolution.
- [X] T024 [US4] Construire, puis lancer tests/toast-close.spec.ts et les autres fichiers de la 003.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T025 [P] Démos de doc, en français dans docs/demos/ et en anglais dans docs/demos/en/ :
  - `toast-basic.tsx` : les 4 types en un appel ;
  - `toast-action.tsx` : une action « Annuler » ;
  - `ask-basic.tsx` : « Vider le panier ? » avec la réponse affichée.
- [X] T026 [P] Section « Depuis le code » dans docs/content/docs/composants/alerte.fr.mdx et alerte.mdx :
  - `toast()`, ses options et sa poignée ;
  - les durées par défaut et la raison WCAG 2.2.1 ;
  - les 3 visibles ;
  - l'action et son annonce ;
  - la limite pendant une modale ouverte.

  Ajouter aussi la ligne `detail` de `crClose` et l'emplacement `action`, s'ils ne sont pas repris par la référence d'API générée.
- [X] T027 [P] Section « Depuis le code » dans docs/content/docs/composants/confirmation.fr.mdx et confirmation.mdx :
  - `ask()` et ses options ;
  - un tableau « Quand choisir quoi » : confirmation en une ligne quand un bouton est là, `ask()` sans bouton à entourer, modale complète pour un formulaire (FR-018).

  Lien vers la page « Modale » pour les propriétés `alert` et `description`.
- [X] T028 [P] Vérifier que les fichiers touchés font moins de 200 lignes (`wc -l`), et relire le diff : aucun nom d'employeur ni mention d'outil dans le code, la doc ou les commits.
- [X] T029 Dérouler quickstart.md de bout en bout : build, Vitest, les 4 e2e de la 003, toute la suite e2e, puis la doc lancée à la main sur les pages « Alerte » et « Confirmation » en français et en anglais. Arrêter le serveur.
- [X] T030 [P] Passer la ligne 003 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **Zone annoncée dans la modale créée à la demande.** Posée vide dans chaque modale dès son ouverture (research R5), elle changeait ce que voient les lecteurs d'écran, et cassait un test de la palette de commandes qui cherche la zone `status` de sa fenêtre. Elle est maintenant créée à la première notification arrivée pendant la modale, et le texte y est écrit 100 ms plus tard, comme le fait le bandeau.
- **Notification fermée avant d'avoir paru.** `cr-alert` n'émettait pas `crClose` quand il était fermé pendant les 100 ms qui précèdent son apparition. Dans un `cr-toaster`, il l'émet désormais avec la raison, sinon la file de `toast()` restait bloquée.
- **Test « au-dessus de la modale ».** Le navigateur exclut les éléments inertes de sa détection au point (`elementFromPoint`). Le test compare donc deux captures du titre, avec et sans la modale. Il échoue bien quand la zone n'est pas remontée.
- **Durée par défaut.** Elle est vérifiée par la durée de la barre (`5000ms`, et pas de barre pour une erreur), plutôt qu'en attendant 5 s : une animation CSS n'obéit pas à l'horloge simulée de Playwright.
- **Ordre des tests.** Les tests e2e des 4 stories ont été écrits après le code, et non avant.
- **T029.** Les pages « Formulaires », « Alerte » et « Confirmation » ont été relues dans le navigateur, en français et en anglais, après la fusion : aucune erreur dans la console, démos fonctionnelles.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 et T002 sont indépendants.
- **Foundational (Phase 2)** : T003 et T004 (démo et pages), puis T005 (exports).
- **User stories** : toutes dépendent de la phase 2.
  - **US1 (P1)** ne dépend d'aucune autre story.
  - **US2 (P2)** est indépendante de l'US1 (`ask.ts`, `cr-dialog`), mais partage `utils/overlay.ts` avec T012 : faire T012 avant T015, ou les enchaîner.
  - **US3 (P3)** dépend de T011 (`toast.ts`) et de T008 (raisons de `cr-alert`).
  - **US4 (P4)** dépend de T011. La poignée existe dès l'US1, et l'US4 en couvre les cas limites.
- **Polish (Phase 7)** : après les stories retenues.

### Within Each User Story

- Écrire le test e2e (et unitaire) de la story d'abord, et le voir échouer.
- Modifier les composants partagés (`cr-alert`, `cr-toaster`, `cr-dialog`, `overlay.ts`) avant les utilitaires qui s'en servent.
- Construire tokens, core et react avant les tests e2e.

### Parallel Opportunities

- **Phase 1** : T001 et T002.
- **US1** : T006 et T009 (logique pure), pendant T008 et T010 (composants).
- **US2 et US3** : sur des fichiers différents (`ask.ts` et `cr-dialog`, contre `toast.ts` et `cr-alert`), donc en parallèle une fois l'US1 faite.
- **Phase 7** : T025, T026 et T027.

---

## Parallel Example: User Story 1

```bash
# Logique pure et composants en parallèle :
Task: "T006 [US1] packages/core/test/toast-queue.test.ts"
Task: "T009 [US1] packages/core/src/utils/toast-queue.ts"
Task: "T008 [US1] cr-alert : raison dans crClose"
Task: "T010 [US1] cr-toaster : repère et popover"

# Puis, dans l'ordre :
Task: "T011 [US1] toast()"
Task: "T012 [US1] annonce dans la modale ouverte"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 : changeset et messages.
2. Phase 2 : page de démo et exports.
3. Phase 3 : US1. Arrêt pour valider : « Article ajouté au panier » s'affiche en une ligne, depuis n'importe quel code.
4. Livrable : une PR et une version mineure si on s'arrête là.

### Incremental Delivery

Une PR par story ou par groupe de stories, chacune avec sa suite e2e au vert. Le changeset T001 accompagne la première PR, et chaque PR suivante complète son texte. Ordre : US1, puis US2, US3, US4, puis la doc.

### Notes

- **Machine** :
  - une seule suite lourde à la fois ;
  - Vitest avec `--maxWorkers=2`, Playwright avec `--workers=2` ;
  - serveurs Next lancés avec `NODE_OPTIONS=--max-old-space-size=2048` et arrêtés après usage.
- **Durées** : les tests les simulent avec `page.clock`, sans attentes réelles (principe V).
- **Navigateurs** : seul Chromium est testé. Le comportement au-dessus d'une modale (popover inerte) a été vérifié par un essai jetable dans Chromium.
