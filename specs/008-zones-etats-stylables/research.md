# Research : zones et états stylables

Constat au démarrage du plan (branche `007-tokens-complets`, PR #61 non fusionnée ; la branche 008 en part et sera rebasée sur `main` après la fusion) :

- **`ElementInternals`** :
  - 18 composants ont `@AttachInternals()` : les 16 champs, le bouton et le bouton-icône.
  - Le compilateur Stencil 4.45.2 n'exige pas `formAssociated` pour ce décorateur : il produit `this.internals = this.attachInternals()` dans le constructeur.
  - Aucun composant n'utilise `internals.states`.
- **`touched`** (le champ a été touché) : tenu par 14 des 16 champs, avec la même règle (`change`, ou `invalid` à l'envoi refusé). Le contrôle segmenté et le curseur ne le tiennent pas.
- **Ouverture** :
  - `open` est une propriété de la modale, du tiroir, de la fenêtre contextuelle, de la palette, de l'élément d'accordéon, de la carte au survol et du menu ;
  - c'est un état interne pour la liste déroulante et le sélecteur de date.
- **Zones existantes** :
  - le tableau n'a que `columns` ;
  - la grille déplaçable, le nombre animé et les étapes de traitement n'en ont aucune.

  Leurs éléments internes ont des classes claires : `toolbar`, `title`, `footer`, `chip`, `selected` pour le tableau ; `cell`, `ghost` pour la grille ; `cell`, `marker` pour le nombre ; `tick`, `spinner` pour les étapes.
- **Documentation** : `docs-json` reprend toutes les balises JSDoc du composant dans `docsTags` (par exemple `@part`, `@slot`). Une balise `@state` y arrivera sans travail de plus.

## R1. Mécanisme des états

**Decision** : les états personnalisés du navigateur, `ElementInternals.states` (`CustomStateSet`).
- **Côté page** : l'intégratrice écrit `cr-input:state(user-invalid) { … }`.
- **Prise en charge** : Chrome 125, Firefox 126 et Safari 17.4. Un navigateur plus ancien n'a pas `internals.states` : l'utilitaire ne fait rien, et les règles de la page ne s'appliquent pas (cas limite de la spec).

**Rationale** : c'est le mécanisme standard prévu pour ce besoin. Il se lit comme les pseudo-classes natives et n'ajoute aucun attribut dans le DOM.

**Alternatives considered** :
- **Des attributs reflétés** (`data-invalid`) : ils seraient visibles dans le HTML du serveur et modifiables par la page, et se désynchronisent dès que la page les touche.
- **Des classes sur l'hôte** : elles entrent en conflit avec les classes de la page (et la classe `hydrated`).

## R2. Utilitaire commun

**Decision** : `utils/states.ts`, qui exporte :
- `setStates(internals, { nom: booléen, … })`, qui ajoute ou retire chaque état, et ne fait rien si `internals?.states` n'existe pas (rendu serveur, navigateur ancien) ;
- `isEmpty(field)`, qui dit si un champ n'a pas de valeur :
  - `checked` faux pour la case et l'interrupteur ;
  - liste vide pour les étiquettes et les fichiers ;
  - `''`, `null`, `undefined` ou `NaN` pour une valeur ;
  - 0 pour la notation.

  Un curseur a toujours une valeur, donc il n'est jamais vide.

Une fonction pure, testée par Vitest.

## R3. États des 16 champs

**Decision** :
- **Un seul point de mise à jour** : `fieldStates(field)` (dans `utils/states.ts`), appelée là où chaque champ met déjà à jour sa validité. C'est `setFieldValidity` pour ceux qui l'utilisent, sinon le `componentDidRender` du champ. Elle pose :
  - `invalid` : `!internals.validity.valid` ;
  - `user-invalid` : `invalid` et `touched` ;
  - `required`, `disabled` (`isDisabled`, groupe compris), `readonly` ;
  - `empty` : `isEmpty(field)`.
- **Les champs sans `touched`** (contrôle segmenté et curseur) le reçoivent avec la même règle que les 14 autres.
- **Réinitialisation** (spec 002) : elle remet `touched` à faux, donc `user-invalid` disparaît avec elle.
- **Lecture seule** (spec 001) : elle rend le champ valide, donc un champ en lecture seule n'est jamais `invalid`.
- **Carte bancaire** : l'état reflète l'ensemble, comme sa validité.

**Rationale** : `user-invalid` suit la règle native : après une modification validée, une sortie du champ modifié, ou une tentative d'envoi. C'est déjà le moment où les champs affichent leur message.

## R4. États des autres familles

**Decision** :

| Famille | Composants | États | Source |
|---|---|---|---|
| Choix binaire | case à cocher, interrupteur | `checked`, `indeterminate` (case) | propriétés existantes |
| Panneau | liste déroulante, sélecteur de date, menu, fenêtre contextuelle, carte au survol, modale, tiroir, palette, élément d'accordéon | `open` | propriété ou état interne |
| Bouton | bouton, bouton-icône | `disabled`, `loading`, `pressed` (bouton-icône à bascule) | propriétés existantes |
| Glisser | dépôt de fichiers, grille déplaçable | `drag-over`, `dragging` | état interne |

- **Composants sans `internals`** (menu, fenêtre contextuelle, carte au survol, modale, tiroir, palette, élément d'accordéon, grille) : ils reçoivent `@AttachInternals()` sans devenir associés au formulaire. Un essai jetable le vérifie dans Chromium au début de l'implémentation.
- **Mise à jour** : dans `componentDidRender`, qui suit chaque changement d'état ou de propriété. Un état reste cohérent avec l'attribut correspondant (FR-008), et l'ouverture par le code passe par le même rendu.

## R5. Rendu serveur et rendu par défaut

**Decision** :
- **Aucun style de Cristal ne dépend des nouveaux états.** Les composants continuent à se styler par leurs attributs et leurs classes internes.
- **Les états ne servent qu'aux règles de la page.** Ils apparaissent quand le composant est actif dans le navigateur. Le HTML du serveur n'en a pas, donc rien ne saute au chargement, et le rendu par défaut ne change pas (FR-016, SC-005).

## R6. Zones nouvelles

**Decision** : des noms anglais, comme les zones existantes, sur des parties qui ont un sens à l'écran (FR-017).

| Composant | Zones |
|---|---|
| Tableau | `toolbar`, `title`, `table`, `head`, `header`, `row`, `cell`, `status`, `footer` ; `columns` gardée |
| Grille déplaçable | `grid`, `slot` (case de repère), `placeholder` (empreinte de dépôt) |
| Nombre animé | `digits` (ensemble), `digit` (chaque chiffre), `trend` (marqueur de hausse ou de baisse) |
| Étapes de traitement | `list`, `step`, `check`, `spinner` |

**Sélection** (FR-014) : une ligne ou une cellule sélectionnée porte en plus la zone `selected` (`part="row selected"`). La page écrit `cr-table::part(row selected)`.

**Rationale** : `slot` est le nom de la case de repère dans la grille. Ce n'est pas l'élément `<slot>`. Le nom est le plus clair pour « emplacement de la grille », et la doc le précise.

**Alternatives considered** : exposer les moitiés des chiffres du rabat, ou les copies de la recherche (contraire à FR-017).

## R7. Documentation

**Decision** :
- **Une balise `@state nom - sens`** dans le commentaire de chaque composant, reprise par `docs-json` (`docsTags`).
- **`ApiReference`** affiche une section « États » / « States » après les zones, avec un exemple `cr-x:state(nom) { … }`. Intitulés traduits, descriptions en français comme le reste.
- **Les nouvelles zones** sont documentées par `@part`, comme les autres.
- **La page « Thème »** présente les états avec un exemple de formulaire, dans les deux langues (FR-015).
- **Le manifeste `custom-elements.json`** (spec 011) ne contient pas encore les états. Stencil ne remplit pas le champ `cssStates`. C'est noté, mais hors périmètre.

## R8. Tests

**Decision** :
- **Vitest** : `setStates` (sans `states`, ajout, retrait) et `isEmpty` (chaque forme de valeur).
- **Playwright e2e** (`--project=e2e`), sur une page `/etats` du playground :
  - `field-states.spec.ts` : les 16 champs. Invalide sans `user-invalid` au départ ; `user-invalid` après sortie ou envoi refusé ; erreur du code posée puis retirée ; `empty` ; `required`, `disabled`, `readonly` ; disparition au `reset`.
  - `component-states.spec.ts` : les 9 panneaux ouverts à la souris, au clavier et par le code, puis fermés par Échap, par un choix et par un clic dehors ; choix binaires ; boutons ; glisser.
  - `parts.spec.ts` : chaque zone nouvelle prend une règle `::part()`, y compris les en-têtes épinglés et les lignes ajoutées par le chargement progressif.
  - **SC-004** : une seule règle `:state(user-invalid)` met en évidence tous les champs en erreur après un envoi refusé.
- **Captures** (spec 011) : sans régénération (SC-005).

## R9. Publication

**Decision** : un changeset `minor` pour `@cristal-ui/core`, en français et en anglais. Il annonce les états et les zones. Aucune rupture : les attributs `checked` et `open` restent (FR-009).
