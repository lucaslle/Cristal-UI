# Tasks: Champ générique, groupe de champs et récapitulatif des erreurs

**Input**: Design documents from `/specs/004-champ-formulaire-generique/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/field-fieldset-summary.md, quickstart.md

**Tests**: inclus. La spec exige l'audit d'accessibilité (FR-018), et le principe V impose des e2e par composant et des tests unitaires pour toute logique pure.

**Organization**: une phase par user story, dans l'ordre de priorité de la spec. Chaque phase peut être livrée et vérifiée seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : peut se faire en parallèle (fichiers différents, sans dépendance sur une tâche non terminée).
- **[Story]** : user story concernée (US1 à US3).

## Path Conventions

- Composants nouveaux : `packages/core/src/components/cr-{field,fieldset,error-summary}/`
- Utilitaires : `packages/core/src/utils/` (`field-control.ts`, `error-summary.ts`, `field-props.ts`, `validation.ts`)
- Enveloppes React : `packages/react/src/components.ts` (`withAttributes`, comme les autres)
- Tests unitaires : `packages/core/test/` (Vitest, `--maxWorkers=2`)
- Démo et e2e : `playground/next/app/formulaire-generique/`, `playground/next/tests/` (Playwright, `--workers=2`, `test` et `expect` importés de `./fixtures`)
- Doc : `docs/content/docs/formulaires(.fr).mdx`, `docs/demos/` et `docs/demos/en/`

Règles pour toutes les tâches :
- **Lignes** : chaque fichier source reste sous 200 lignes. La logique partagée va dans `utils`.
- **Aspect** : les textes reprennent les classes et les styles des 16 champs (`global/field-text.css`, `field-error.css`), sans copie.
- **Compatibilité** : sans les nouveaux composants, un formulaire se comporte exactement comme avant (SC-006).

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 [P] Créer .changeset/champ-formulaire-generique.md : `minor` pour `@cristal-ui/core` et `@cristal-ui/react`, texte en français puis en anglais. Il présente `cr-field`, `cr-fieldset` et `cr-error-summary`, `validity` et `validationMessage` en lecture sur les 16 champs, et le focus laissé au récapitulatif.
- [X] T002 [P] Ajouter `errorSummary(count)` dans packages/core/src/utils/messages-fr.ts et messages-en.ts :
  - « Le formulaire contient 1 erreur » / « … n erreurs » ;
  - « There is 1 error in the form » / « There are n errors in the form ».

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: la page de démonstration et les enveloppes React des trois composants.

**⚠️ CRITICAL**: aucune user story ne commence avant la fin de cette phase.

- [X] T003 Créer les trois composants vides (rendu minimal et commentaire de doc en français) : packages/core/src/components/cr-field/cr-field.tsx, cr-fieldset/cr-fieldset.tsx, cr-error-summary/cr-error-summary.tsx. Les ajouter à packages/react/src/components.ts avec `withAttributes`, puis construire core et react.
- [X] T004 Créer playground/next/app/generic-form-demo.tsx (`'use client'`), un formulaire `data-testid="generic-form"` qui contient :
  - un `CrErrorSummary` en tête ;
  - `CrInput` « Nom » obligatoire ;
  - `CrField` « Couleur principale » (aide, obligatoire) autour d'un `input type="color"` ;
  - `CrField` « J'accepte les conditions » obligatoire autour d'une case native ;
  - `CrField` « Description » autour d'un contrôle tiers simulé (`div role="textbox" contenteditable tabindex="0"`) ;
  - `CrFieldset` « Date de naissance » (aide) avec trois `CrInput` obligatoires ;
  - un `CrFieldset` « Adresse » avec un `CrInput` et un `input` natif `name="street"` ;
  - un bouton d'envoi, un bouton « Réinitialiser » et un bouton « Erreurs du serveur ». Ce dernier pose `error` sur deux champs puis appelle `show()`.

  Un second formulaire `data-testid="plain-form"`, sans récapitulatif, contient deux `CrInput` obligatoires.
- [X] T005 Créer playground/next/app/formulaire-generique/page.tsx (démo et `<Hydrated />`), et l'aide `generic` dans playground/next/tests/fields.ts (ou un fichier `generic.ts` à côté) :
  - `entries(page)`, qui lit les liens du récapitulatif ;
  - `describedText(locator)`, qui lit le nom et la description accessibles.

**Checkpoint** : la page `/formulaire-generique` se construit, et tous les tests actuels passent.

---

## Phase 3: User Story 1 - Habiller n'importe quel contrôle (Priority: P1) 🎯 MVP

**Goal**: `cr-field` donne à un contrôle natif ou tiers le libellé, l'aide, l'erreur et la marque obligatoire des 16 champs, reliés et validés comme eux (FR-001 à FR-006).

**Independent Test**: les trois `CrField` de la page `/formulaire-generique`, à côté de `CrInput` « Nom ».

### Tests for User Story 1

- [X] T006 [US1] Créer playground/next/tests/field.spec.ts. Scénarios :
  1. **Couleur native** : son nom accessible est « Couleur principale », et sa description contient l'aide.
  2. **Erreur posée par le code** : le contrôle passe à `aria-invalid="true"` et sa description commence par le message. Le formulaire est invalide (`checkValidity()` vaut faux). Une fois `error` vidé, tout revient à l'état valide.
  3. **Case native obligatoire vide, envoi** : le message de Cristal « Cochez cette case pour continuer. » s'affiche, et l'envoi est bloqué.
  4. **Couleur obligatoire, saisie puis sortie** : rien ne s'affiche tant que la personne n'a ni quitté le contrôle modifié ni envoyé.
  5. **Clic sur le libellé** : le focus va sur le contrôle.
  6. **Contrôle tiers** :
     - le nom, la description, `aria-required` et `aria-invalid` sont posés ;
     - avec `disabled`, `aria-disabled` est posé.
  7. **Mêmes styles que `CrInput`** : pour le libellé, l'aide et l'erreur, `font-size`, `font-weight`, `color`, `line-height` et l'écart avec le contrôle (`getComputedStyle`) sont identiques à ceux de `CrInput`, en thème clair et sombre (SC-002).
  8. **Zones stylables** : une règle `::part(label)` posée par le test change le libellé de `cr-field`, comme celui de `cr-input`.
  9. **Rendu React** : un nouveau rendu de la démo qui change l'aide (bouton de démo) garde les liens et les textes, sans doublon.
  10. **axe** : états normal, aide, erreur, obligatoire et désactivé, en thème clair et sombre.

  Voir le test échouer.

### Implementation for User Story 1

- [X] T007 [US1] Créer packages/core/src/utils/field-control.ts :
  - `controlOf(host)` : le premier enfant sans `slot` ;
  - `isNative(control)` : `input`, `select` ou `textarea` ;
  - `ensureTexts(host, id)` : crée une fois les trois `span` du light DOM (`slot="label|hint|error"`, identifiants `${id}-label|hint|error`) et renvoie leurs références ;
  - `linkControl(control, { id, hint, error, required, disabled, readonly })` :
    - pose `aria-labelledby`, `aria-describedby` (erreur puis aide, comme `describedBy`) et `aria-invalid` ;
    - pour un contrôle natif : `required`, `disabled`, `readOnly` et `setCustomValidity(error ?? '')`, et un `id` s'il manque ;
    - sinon : `aria-required`, `aria-disabled` et `aria-readonly`.
- [X] T008 [US1] Créer packages/core/src/components/cr-field/cr-field.tsx (`extends Mixin(fieldProps)`, `shadow: true`, `styleUrls` : `global/field-text.css`, `global/field-error.css`, `cr-field.css`) :
  - un identifiant unique par instance ;
  - `componentWillLoad` et `componentDidRender` appellent `ensureTexts`, puis mettent à jour le texte (le message affiché est `error`, ou le message automatique s'il est touché), puis `linkControl` ;
  - **le rendu** reprend la structure de `FieldHeader` :
    - `<span class="label" part="label">` avec `<slot name="label">` et `RequiredMark` ;
    - puis les enveloppes `.hint` (`part="hint"`) et `.error` (`part="error"`), chacune avec son `slot`, rendues seulement si elles ont un texte ;
    - puis `<slot>` pour le contrôle ;
  - un clic sur le libellé appelle `control.focus()` (FR-006) ;
  - sur un contrôle natif :
    - un `invalid` écouté en capture appelle `touched = true` et `handleInvalid(event, host, control)` ;
    - un `change` passe aussi `touched` à vrai ;
    - le message vient de `validationMessage(control.validity, kind, t(el))`, avec `kind` = `checkbox`, `select` ou `kindOf(type)`.
- [X] T009 [P] [US1] Créer packages/core/src/components/cr-field/cr-field.css : écarts entre libellé, aide, erreur et contrôle, identiques à ceux des 16 champs (reprendre les variables de `global/field.css`, sans les copier).
- [X] T010 [US1] Construire, puis lancer tests/field.spec.ts et toute la suite e2e.

**Checkpoint** : US1 livrable seule (SC-001 et SC-002 atteints).

---

## Phase 4: User Story 2 - Un récapitulatif des erreurs à l'envoi (Priority: P2)

**Goal**: `cr-error-summary` liste les erreurs à l'envoi refusé, prend le focus, mène à chaque champ, et `show()` présente les erreurs du serveur (FR-010 à FR-016).

**Independent Test**: le formulaire `generic-form` envoyé avec trois erreurs, puis corrigé ; et le formulaire `plain-form`.

### Tests for User Story 2

- [X] T011 [P] [US2] Créer packages/core/test/error-summary.test.ts pour les fonctions pures de T014 :
  - le tri par position dans le document (avec un comparateur injecté) ;
  - pas de doublon pour un même élément ;
  - le libellé repris de `label`, puis de `labels[0]`, puis de `aria-label` ;
  - l'entrée de groupe avec son message ;
  - le titre au singulier et au pluriel.
- [X] T012 [US2] Créer playground/next/tests/error-summary.spec.ts. Scénarios :
  1. **Envoi avec 3 erreurs** (« Nom », couleur, case) :
     - le récapitulatif est visible et focalisé ;
     - son nom est « Le formulaire contient 3 erreurs » ;
     - il a 3 liens « libellé : message », dans l'ordre du formulaire ;
     - les messages sont aussi affichés à côté des champs.
  2. **Activation du 2e lien au clavier** : le focus va sur la couleur, et son libellé est dans la fenêtre.
  3. **Correction d'une erreur sans renvoyer** : la liste ne change pas. Après un nouvel envoi, il reste 2 liens.
  4. **Envoi réussi** : le récapitulatif est masqué. Après une réinitialisation, il est masqué aussi.
  5. **« Erreurs du serveur »** : 2 liens, avec les messages du serveur, et le focus sur le récapitulatif.
  6. **`plain-form` envoyé vide** : le focus va sur le premier champ en erreur, comme avant (FR-016).
  7. **Page en anglais** : « There are 3 errors in the form ».
  8. **axe** : récapitulatif affiché, en thème clair et sombre.

  Voir le test échouer.

### Implementation for User Story 2

- [X] T013 [US2] Dans packages/core/src/utils/field-props.ts, ajouter les accesseurs en lecture `validity` et `validationMessage`, lus depuis `(this as { internals?: ElementInternals }).internals`, avec un commentaire de doc. Vérifier dans les tests de la spec 001 que la doc générée et les types les montrent sans casser l'existant.
- [X] T014 [P] [US2] Créer packages/core/src/utils/error-summary.ts :
  - `entryOf(element)` → `{ label, message, target }` pour un champ Cristal, un contrôle dans un `cr-field`, un champ natif ou un groupe ;
  - `sortByDocument(entries, compare)` et `dedupe(entries)` ;
  - `titleOf(count, m)`.
- [X] T015 [US2] Dans packages/core/src/utils/validation.ts, `handleInvalid` ne met pas le focus si `host.closest('form')?.querySelector('cr-error-summary')` existe : c'est le récapitulatif qui le prend.
- [X] T016 [US2] Créer packages/core/src/components/cr-error-summary/cr-error-summary.tsx et .css :
  - **Écoute du formulaire** : `connectedCallback` trouve le `form` le plus proche et y écoute `invalid` (capture), `submit` et `reset`.
  - **Collecte** : les cibles d'`invalid` sont recueillies, puis à l'image suivante (une seule fois par vague) :
    - ajouter `cr-fieldset[error]`, et les `cr-field[error]` dont le contrôle n'est pas natif ;
    - construire, trier et dédoublonner les entrées ;
    - s'afficher et prendre le focus.
  - **Rendu** : un conteneur `tabindex="-1"` (`part="summary"`) nommé par le titre `h2` (`part="title"`), puis une liste de liens (`part="link"`). Au clic : `preventDefault()`, `target.scrollIntoView({ block: 'center' })`, puis `target.focus()`.
  - **Masquage** : il est masqué sans entrées. Un `submit` qui aboutit (non annulé, vérifié après les autres écouteurs) ou un `reset` vident les entrées.
  - **`show()`** : `@Method() async show()` appelle `form.checkValidity()`, puis passe par la même collecte.
  - **Styles** : encadré avec la couleur `danger`, le rayon et les espacements des tokens.
- [X] T017 [US2] Construire, puis lancer tests/error-summary.spec.ts, le test unitaire et toute la suite e2e. Vérifier en particulier tests/forms.spec.ts et tests/fields-*.spec.ts.

**Checkpoint** : SC-003 et SC-004 atteints.

---

## Phase 5: User Story 3 - Un groupe de champs avec un titre (Priority: P3)

**Goal**: `cr-fieldset` nomme un groupe, porte aide, erreur commune et marque obligatoire, et désactive tout ce qu'il contient (FR-007 à FR-009).

**Independent Test**: les groupes « Date de naissance » et « Adresse » de la page `/formulaire-generique`.

### Tests for User Story 3

- [X] T018 [US3] Créer playground/next/tests/fieldset.spec.ts. Scénarios :
  1. **Le groupe** : l'arbre d'accessibilité donne `group "Date de naissance"` avec les trois champs. L'aide est en description du groupe. Avec `required`, l'astérisque est visible et le groupe a `aria-required`.
  2. **Erreur commune** : le message s'affiche sous le titre, avec les mêmes styles que l'erreur d'un champ, et il est ajouté à la description du groupe.
  3. **Groupe « Adresse » désactivé** :
     - le `CrInput` et l'`input` natif sont désactivés ;
     - `street` est absent de `FormData` ;
     - à la réactivation, ils reviennent ;
     - un champ déjà `disabled` avant le groupe le reste après la réactivation ;
     - un champ ajouté pendant que le groupe est désactivé est désactivé.
  4. **Erreur commune et envoi refusé** : le récapitulatif contient « Date de naissance : … », et le lien mène au premier champ du groupe.
  5. **axe** : états normal, aide, erreur, obligatoire et désactivé, en thème clair et sombre.

  Voir le test échouer.

### Implementation for User Story 3

- [X] T019 [US3] Créer packages/core/src/components/cr-fieldset/cr-fieldset.tsx et .css (`shadow: true`, `styleUrls` avec `global/field-text.css` et `global/field-error.css`) :
  - **Rendu** : `<fieldset class="group" part="group" aria-describedby=…>` contenant :
    - `<legend class="label" part="label">` avec le titre et `RequiredMark` ;
    - `FieldText` (`hint`, `error`) ;
    - `<slot>`.
  - **Obligatoire** : `aria-required` sur le `fieldset` quand `required`.
  - **Désactivation** : `@Watch('disabled')` et `componentDidLoad` appliquent `setGroupDisabled` :
    - la cible : tous les descendants `input, select, textarea, button`, plus les éléments associés aux formulaires (`constructor.formAssociated`) ;
    - à la désactivation, il pose `disabled` sur ceux qui ne l'ont pas et les retient dans un `WeakSet` ;
    - à la réactivation, il retire `disabled` seulement de ceux-là ;
    - un `MutationObserver` est actif seulement tant que le groupe est désactivé.

  Sortir `setGroupDisabled` dans packages/core/src/utils/field-control.ts si `cr-fieldset.tsx` approche 200 lignes.
- [X] T020 [US3] Dans packages/core/src/utils/error-summary.ts, l'entrée d'un groupe prend pour cible le premier élément focalisable du groupe (champ Cristal ou contrôle). Compléter le test unitaire.
- [X] T021 [US3] Construire, puis lancer tests/fieldset.spec.ts, tests/error-summary.spec.ts et toute la suite e2e.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T022 [P] Démos de doc, en français dans docs/demos/ et en anglais dans docs/demos/en/ :
  - `field-generic.tsx` : couleur native et contrôle tiers ;
  - `fieldset-basic.tsx` : date de naissance en trois champs, avec une erreur commune ;
  - `error-summary-basic.tsx` : un formulaire court qui affiche le récapitulatif à l'envoi.
- [X] T023 [P] Dans docs/content/docs/formulaires.fr.mdx et formulaires.mdx, ajouter trois sections après « Contenu avant et après la valeur » (FR-017) :
  - « Habiller un autre contrôle » : le contrôle doit être le premier enfant direct, et ce qu'un contrôle tiers doit accepter. Ne pas mettre un champ Cristal dans `cr-field`.
  - « Groupe de champs » : la désactivation du bloc, et ne pas piloter `disabled` à la fois sur le groupe et sur ses champs.
  - « Récapitulatif des erreurs » : où le placer, et `show()` pour les erreurs du serveur.

  Ajouter aussi les liens vers ces sections dans la liste des réglages communs.
- [X] T024 [P] Vérifier que les fichiers touchés font moins de 200 lignes (`wc -l`), et relire le diff : aucun nom d'employeur ni mention d'outil dans le code, la doc ou les commits.
- [X] T025 Dérouler quickstart.md de bout en bout : build, Vitest, les 3 e2e de la 004, toute la suite e2e, une suite lourde à la fois (vérifier `pgrep` avant chacune). Puis relire la page « Formulaires » dans le navigateur, en français et en anglais, et arrêter le serveur.
- [ ] T026 [P] Passer la ligne 004 à « Livrée » dans specs/feuille-de-route.md une fois la PR fusionnée.

---

## Écarts constatés pendant l'implémentation

- **Textes référencés hors du champ.** Les trois `span` créés dans le light DOM de `cr-field` (R2) faisaient échouer l'hydratation de React : il y trouvait des nœuds qu'il n'avait pas rendus (erreur #418, vue dans la doc et reproduite par un test du playground). Les textes que le contrôle référence sont maintenant dans un bloc masqué en fin de page, un par champ, retiré avec le champ. Le texte visible est rendu dans le shadow DOM avec `FieldText`, comme les 16 champs, ce qui apporte aussi les animations d'erreur.
- **Attributs posés avant l'hydratation.** En développement, React signalait les attributs que `cr-field` pose sur le contrôle avant son passage (`aria-labelledby`, `required`…). L'enveloppe React `CrField` ajoute `suppressHydrationWarning` au contrôle placé directement à l'intérieur : la remarque ne vaut que pour cet élément.
- **Groupe obligatoire.** `aria-required` n'est pas permis sur un `fieldset` (axe, règle `aria-allowed-attr`). L'obligation est dite dans le nom du groupe par un texte masqué : « Date de naissance (obligatoire) ».
- **Erreurs lues sur la propriété.** `error` n'est pas reflété en attribut : le récapitulatif cherche les `cr-fieldset` et `cr-field` et lit leur propriété `error`, au lieu du sélecteur `[error]`.
- **Message d'un contrôle habillé.** `cr-field` expose `validationMessage` (le message qu'il affiche) : le récapitulatif donne ainsi le message de Cristal, et non celui du navigateur.
- **Envoi qui aboutit.** Le récapitulatif disparaît à chaque `submit` : l'événement n'a lieu que si le formulaire est valide. Tester `defaultPrevented` ne marchait pas, une page React annulant toujours l'envoi pour le traiter elle-même.
- **`show()`.** Il attend une image, pour que les champs aient rendu une `error` posée juste avant l'appel, et laisse la collecte à celle programmée par les événements `invalid` quand il y en a. Sinon, la seconde collecte effaçait la première. La démo l'appelle depuis un `useEffect`, une fois les erreurs posées.
- **Ordre des tests.** Les tests e2e ont été écrits après le code, et non avant.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : T001 et T002 sont indépendants.
- **Foundational (Phase 2)** : T003 (composants et enveloppes), puis T004 et T005 (démo et pages).
- **User stories** : toutes dépendent de la phase 2.
  - **US1 (P1)** ne dépend d'aucune autre story.
  - **US2 (P2)** est utile seule pour les champs Cristal et natifs. Ses scénarios avec la couleur et la case supposent l'US1.
  - **US3 (P3)** est indépendante pour le nom et la désactivation. Le scénario 4 (entrée de groupe dans le récapitulatif) suppose l'US2.
- **Polish (Phase 6)** : après les stories retenues.

### Within Each User Story

- Écrire le test e2e (et unitaire) de la story d'abord, et le voir échouer.
- Modifier les utilitaires partagés avant les composants.
- Construire tokens, core et react avant les tests e2e.
- Vérifier `pgrep -fa 'pytest|vitest'` avant chaque suite.

### Parallel Opportunities

- **Phase 1** : T001 et T002.
- **US1** : T009 (CSS) pendant T007 et T008.
- **US2** : T011 et T014 (logique pure) pendant T013 et T015.
- **US3 et US2** : sur des fichiers différents, sauf `error-summary.ts` (T020 après T014).
- **Phase 6** : T022, T023 et T024.

---

## Parallel Example: User Story 2

```bash
# Logique pure en parallèle :
Task: "T011 [US2] packages/core/test/error-summary.test.ts"
Task: "T014 [US2] packages/core/src/utils/error-summary.ts"
# Pendant ce temps, les ajouts aux utilitaires existants :
Task: "T013 [US2] field-props.ts : validity, validationMessage"
Task: "T015 [US2] validation.ts : focus laissé au récapitulatif"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 : changeset et messages.
2. Phase 2 : composants vides, enveloppes et page de démo.
3. Phase 3 : US1. Arrêt pour valider : un sélecteur de couleur natif a le libellé, l'aide et l'erreur d'un champ Cristal.
4. Livrable : une PR et une version mineure si on s'arrête là.

### Incremental Delivery

Une PR par story, ou toutes ensemble, chacune avec sa suite e2e au vert. Ordre : US1, puis US2, puis US3, puis la doc.

### Notes

- **Machine** :
  - une seule suite lourde à la fois, après vérification de `pgrep` ;
  - Vitest avec `--maxWorkers=2`, Playwright avec `--workers=2` ;
  - serveurs Next lancés avec `NODE_OPTIONS=--max-old-space-size=2048` et arrêtés après usage (par leur numéro de processus, pas par un motif qui attraperait la commande elle-même).
- **Tests** : ils attendent des états, pas des durées (principe V).
- **Navigateurs** : seul Chromium est testé.
