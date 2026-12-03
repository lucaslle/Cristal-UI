# Research : champ générique, groupe de champs et récapitulatif des erreurs

## R1. Noms des trois composants

**Decision** : `cr-field` (champ générique), `cr-fieldset` (groupe de champs), `cr-error-summary` (récapitulatif des erreurs). En React : `CrField`, `CrFieldset`, `CrErrorSummary`.

**Rationale** : ce sont les noms des balises natives qu'ils prolongent (`fieldset`) ou des modèles publics qu'ils suivent (« error summary »). Le préfixe `cr-` les distingue des balises natives.

## R2. Relier le libellé au contrôle à travers le shadow DOM

**Constat** :
- Le contrôle habillé est dans le DOM de la page (light DOM), et le libellé du composant est dans son shadow DOM.
- Une référence `aria-labelledby` ou `aria-describedby` ne traverse pas cette frontière : les identifiants doivent être dans le même arbre.
- Les références d'éléments (`ariaLabelledByElements`) ne peuvent pas pointer vers le shadow DOM d'un descendant.

**Decision** :
- **Textes dans la page** : `cr-field` crée lui-même, dans son light DOM, trois éléments de texte avec un identifiant unique (`slot="label"`, `slot="hint"`, `slot="error"`), et met leur texte à jour quand les propriétés changent.
- **Liens d'accessibilité** : le contrôle reçoit `aria-labelledby` vers le libellé, `aria-describedby` vers l'erreur puis l'aide (ordre de la spec 001) et `aria-invalid`. Tous sont dans le même arbre, donc les références fonctionnent pour un contrôle natif comme pour un élément focalisable tiers.
- **Mise en page** : le shadow DOM reprend la structure et les classes de `FieldHeader` (`.label`, `.required`, `.hint`, `.error`, dans `global/field-text.css`), avec `part="label"`, `part="hint"` et `part="error"` sur les enveloppes qui contiennent les emplacements. Police et couleur passent par l'héritage : l'aspect et les zones stylables sont ceux des 16 champs (FR-003, SC-002).
- **Clic sur le libellé** : il met le focus sur le contrôle (FR-006).

**Alternatives considered** :
- `aria-label` et `aria-description` en texte : rejeté, car `aria-description` n'est pas pris en charge partout et le texte serait dupliqué.
- Un composant sans shadow DOM : rejeté, car on perdrait les zones stylables communes et l'isolation du style.

## R3. Quel contrôle est habillé

**Decision** : le contrôle est le premier élément enfant de `cr-field` sans attribut `slot`. La documentation demande de le placer directement à l'intérieur.

- **Contrôle natif** (`input`, `select`, `textarea`) :
  - `required`, `disabled` et `readOnly` lui sont appliqués ;
  - l'erreur du code passe par `setCustomValidity(error)`, ce qui bloque l'envoi comme sur un champ Cristal ;
  - l'identifiant est créé s'il manque.
- **Contrôle tiers** : `aria-required`, `aria-disabled` et `aria-readonly`, plus les liens de R2. Seule l'erreur du code s'applique (FR-005).
- **Contrôle tiers à shadow DOM** : s'il est lui-même un composant cloisonné, il doit relayer `aria-labelledby` et `aria-describedby` vers son élément focalisable, ou déléguer le focus (`delegatesFocus`) avec un rôle sur son hôte. La doc l'écrit, et l'audit axe de la démo le vérifie (cas limite de la spec).

## R4. Validation d'un contrôle natif habillé

**Decision** : `cr-field` reprend les règles des 16 champs (FR-004).

- **Quand le message apparaît** : à l'événement `invalid` du contrôle (écouté en capture, avec `preventDefault()` pour masquer la bulle du navigateur), ou au `change` qui suit une modification.
- **Le message** : `validationMessage(control.validity, kindOf(type), t(el))`, ou le message de case à cocher ou de liste selon la balise, dans la langue de la page.
- **Le focus** : il passe par `handleInvalid`, comme pour les 16 champs.
- **L'erreur du code** prime, et une chaîne vide la retire.

## R5. Groupe de champs : nom par un `fieldset` interne, désactivation propagée

Un essai jetable dans Chromium a été fait, avec un composant qui rend `<fieldset><legend>Adresse</legend><slot></slot></fieldset>` dans son shadow DOM. Il a montré :

- **Le nom du groupe** : l'arbre d'accessibilité donne bien `group "Adresse"` avec les champs projetés dedans. La sémantique de groupe passe donc par un `fieldset` interne.
- **La désactivation ne traverse pas** : désactiver ce `fieldset` ne désactive pas les champs projetés. L'`input` natif reste actif et part avec le formulaire, et `formDisabledCallback` n'est pas appelé sur un champ associé au formulaire.

**Decision** :
- **Nom** : `cr-fieldset` rend `fieldset` et `legend` (titre et marque obligatoire) dans son shadow DOM, avec les zones `label`, `hint` et `error` (FR-007, FR-008).
- **Aide et erreur commune** : elles sont rendues sous le titre, dans le shadow DOM, et reliées au groupe par `aria-describedby` sur le `fieldset`. Le `fieldset` et les textes sont dans le même arbre, ce qui suffit pour l'annonce à l'entrée dans le groupe.
- **Désactivation** : quand `disabled` passe à vrai, `cr-fieldset` pose l'attribut `disabled` sur chaque descendant de formulaire qui ne l'avait pas, qu'il soit natif (`input`, `select`, `textarea`, `button`) ou associé au formulaire (champs Cristal). Il les retient dans un `WeakSet` et retire l'attribut seulement de ceux-là à la réactivation.
  - Le navigateur exclut alors leurs valeurs de l'envoi (FR-009).
  - Un `MutationObserver` traite les champs ajoutés pendant que le groupe est désactivé.
  - Une valeur `disabled` posée par la page sur un champ n'est jamais retirée.

**Alternatives considered** :
- Un composant sans shadow DOM qui déplace les enfants dans un vrai `fieldset` : rejeté, car il est fragile avec React, qui gère lui-même ces enfants.
- Appeler `formDisabledCallback` à la main : rejeté, car le navigateur enverrait quand même la valeur.

## R6. Récapitulatif : collecte par les événements `invalid`

**Decision** : `cr-error-summary` est placé dans un `form` et écoute ce formulaire.

- **Envoi refusé** : la validation du navigateur déclenche un événement `invalid` par élément invalide, dans l'ordre du formulaire. Le récapitulatif les recueille en capture.
- **Affichage** : à l'image suivante, il trie les entrées par position dans le document, ajoute les groupes en erreur (`cr-fieldset[error]`) et les `cr-field[error]` dont le contrôle tiers n'a pas de validation native (il ne déclenche donc pas `invalid`), s'affiche et prend le focus (FR-011, FR-012).
- **Focus des champs** : `handleInvalid` (`utils/validation.ts`) ne met plus le focus sur le premier champ quand le formulaire contient un `cr-error-summary` (une ligne). Sans récapitulatif, rien ne change (FR-016).
- **Demande du code** : `@Method() show()` appelle `form.checkValidity()`, qui déclenche les mêmes événements `invalid` sans interface du navigateur, puis le même affichage. C'est ainsi qu'on présente les erreurs renvoyées par le serveur et posées en `error` (FR-014).
- **Disparition** : un `submit` qui aboutit ou un `reset` masque le récapitulatif. Les entrées ne changent qu'à un nouvel envoi ou à un nouveau `show()` (FR-015).

**Alternatives considered** : parcourir `form.elements` et lire la validité (rejeté : un champ associé au formulaire n'expose pas sa validité sur son hôte sans ajout, et l'ordre des événements est déjà celui du formulaire).

## R7. Libellé et message de chaque entrée

**Decision** : les réglages communs (`utils/field-props.ts`) exposent `validity` et `validationMessage` en lecture sur les 16 champs, comme le font les champs natifs. Ils sont lus depuis `internals`. C'est un ajout utile au-delà du récapitulatif.

Pour chaque entrée :

| Élément invalide | Libellé | Message |
|---|---|---|
| Champ Cristal | `label` | `validationMessage` |
| Contrôle dans un `cr-field` | `label` du `cr-field` | `validationMessage` du contrôle |
| Champ natif seul | `labels[0]`, sinon `aria-label` | `validationMessage` |
| Groupe | titre | `error` |

## R8. Liens du récapitulatif

**Decision** :
- **Les liens** : des `a href="#…"` dans une liste, rendus dans le shadow DOM. Au clic, `preventDefault()`, puis `scrollIntoView({ block: 'center' })` sur le champ (le libellé reste visible), puis `focus()` (FR-013).
- **La cible du focus** :
  - un champ Cristal, par son hôte (délégation du focus) ;
  - un contrôle habillé ou natif, directement ;
  - un groupe, par son premier élément focalisable.
- **Le récapitulatif lui-même** :
  - `role="alert"` n'est pas utilisé, car le focus suffit à l'annoncer ;
  - c'est un conteneur `tabindex="-1"` nommé par son titre `h2` : « Le formulaire contient 3 erreurs ».

**Rationale** : le modèle des systèmes de design publics et le RGAA (critère 11.10).

## R9. Messages

**Decision** : `errorSummary(n)` en français et en anglais, avec l'accord :
- « Le formulaire contient 1 erreur » / « … 3 erreurs » ;
- « There is 1 error in the form » / « There are 3 errors in the form ».

## R10. Tests

**Decision** :
- **Playwright** : une page `/formulaire-generique` dans le playground. Elle contient un formulaire de dix champs : des champs Cristal, une couleur native, une case native, et un contrôle tiers simulé (un `div` `role="textbox"` `contenteditable`). Elle a aussi un groupe « Date de naissance » de trois champs et un récapitulatif.
- **Un fichier e2e par story** :
  - `field.spec.ts` ;
  - `error-summary.spec.ts` ;
  - `fieldset.spec.ts`.
- **axe** : les 5 états de la spec, en thème clair et sombre (FR-018).
- **Égalité d'aspect** (SC-002) : comparaison des styles calculés du libellé, de l'aide et de l'erreur entre `cr-field` et `cr-input` (taille, graisse, couleur, marges), plutôt qu'au pixel. Les tests par captures viennent avec la spec 011.
- **Vitest** : le tri et la construction des entrées du récapitulatif, dans une fonction pure (`utils/error-summary.ts`).

## R11. Taille des fichiers

**Decision** : trois composants nouveaux, chacun sous 200 lignes. Ce qui est partagé va dans `utils` :
- `field-control.ts` : choix du contrôle, application des états, liens ;
- `error-summary.ts` : entrées.

`FieldText` et `RequiredMark` sont réutilisés.

## R12. Publication

**Decision** : un changeset `minor` pour `@cristal-ui/core` et `@cristal-ui/react`, en français et en anglais. Il annonce les trois composants et les deux ajouts sans rupture : `validity` et `validationMessage` sur les 16 champs, et le focus laissé au récapitulatif.
