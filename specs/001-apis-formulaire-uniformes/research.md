# Research: APIs de formulaire uniformes

Décisions techniques prises pour le plan, à partir du code de `main` (Stencil 4.45.2) et d'un essai jetable.

## R1. Déclarer les réglages communs une seule fois : Mixin Stencil

- **Decision**: les réglages communs (`size`, `hint`, `error`, `required`, `disabled`, `readonly`, `name`, `errorAnimation`) sont déclarés une fois dans une fabrique de Mixin, `packages/core/src/utils/field-props.ts`, que les 16 champs étendent : `export class CrSwitch extends Mixin(fieldProps)`. `label` et `value` restent déclarés par chaque champ, car leur type et leur texte d'aide varient.
- **Rationale**:
  - Neuf champs font déjà entre 150 et 199 lignes (date-picker 199, quantity 198, select et segmented 194, search 185…). Leur ajouter 3 à 6 propriétés chacun, avec leur commentaire, les ferait passer au-dessus de la limite de 200 lignes de la constitution (principe III).
  - L'essai sur `cr-switch` montre que les propriétés du Mixin apparaissent dans `docs/generated/components.json` (donc dans les tableaux d'API de la doc), dans `components.d.ts` (types des composants et des composants React) et dans l'élément compilé.
- **Condition**: Stencil avertit que l'héritage depuis une classe de base demande une compilation en ES2022 ou plus récent. `packages/core/tsconfig.json` cible aujourd'hui `es2017` (`target` et `lib`). Il passe à `es2022`.
  - Effet : le code livré utilise les champs de classe natifs. Navigateurs pris en charge : versions à jour de Chrome, Edge, Firefox et Safari 16 ou plus, cohérent avec les API déjà utilisées (`ElementInternals`, `delegatesFocus`, `:has`).
  - Le passage de cible est la première tâche, vérifiée seule : build, tests unitaires, suite e2e complète, rendu serveur (`hydrate`).
- **Alternatives considered**:
  - Répéter les `@Prop` dans chaque composant : rejeté, il pousse 9 fichiers au-delà de 200 lignes et multiplie par 16 chaque future correction.
  - Extraire seulement le rendu (aide, erreur) dans des fonctions : déjà fait (`utils/field.tsx`), mais insuffisant, car les propriétés doivent exister sur la classe.
  - Garder ES2017 et ignorer l'avertissement : rejeté, Stencil le donne parce que l'héritage n'est pas fiable avec cette cible.

## R2. Taille : une propriété par champ, une variable CSS pour un bloc

- **Decision**:
  - Prop `size: 's' | 'm' | 'l'`, reflétée en attribut, sans valeur par défaut dans le composant.
  - Chaque champ tire toutes ses dimensions d'une seule variable, `--cr-field-height` : hauteur des champs de saisie, côté de la case à cocher et du bouton radio, rail de l'interrupteur, étoile de la notation, pouce du curseur. Les rapports sont fixés une fois par champ.
  - Valeur de repli : `var(--cr-field-height, var(--cr-control-m))`. `:host([size='s'|'m'|'l'])` pose `--cr-field-height` sur `var(--cr-control-s|m|l)` (36, 40, 48 px), les mêmes tokens que `cr-button`.
  - Un bloc règle tous ses champs avec `style="--cr-field-height: var(--cr-control-s)"` : la variable traverse le shadow DOM par héritage, et un `size` posé sur un champ l'emporte.
- **Rationale**:
  - Rien n'est calculé en JavaScript, donc rien ne diffère entre le HTML du serveur et le client.
  - Une seule variable répond à FR-010 et SC-002 : un formulaire entier change de taille avec un seul réglage.
  - Les tokens communs avec `cr-button` garantissent l'alignement de FR-009 et SC-007.
- **Alternatives considered**:
  - Un attribut sur un conteneur lu avec `:host-context()` : rejeté, non pris en charge par Firefox et Safari.
  - Un attribut lu en JavaScript (`closest('[field-size]')`) : rejeté, coût à chaque rendu et décalage au rendu serveur.
  - Une variable « échelle » sans unité : rejetée, moins lisible qu'une hauteur qui réutilise directement les tokens.
- **Cible cliquable** : à 36 px (taille `s`), les cases à cocher et les boutons radio gardent une zone cliquable d'au moins 24 × 24 px (FR-011) grâce au libellé cliquable et à une marge de clic. Les tests e2e la vérifient.

## R3. Aide, erreur et validité : la référence `cr-input`

- **Decision**:
  - Tous les champs affichent l'aide et l'erreur avec `FieldHeader` / `FieldText` (`utils/field.tsx`). Le texte est relié par `aria-describedby` (`describedBy`) et l'élément porte `aria-invalid`.
  - La validité passe par `ElementInternals.setValidity` :
    - `error` posé : `{ customError: true }` avec le message ;
    - `required` et vide : `{ valueMissing: true }` avec le message de `utils/validation.ts`, en français ou en anglais selon `lang`.
  - Pour les champs sans contrôle natif (radio, notation, contrôle segmenté, étiquettes, dépôt de fichiers, curseur), l'ancre de validation est l'élément qui reçoit le focus.
- **Rationale**: c'est exactement le comportement actuel de `cr-input`, que la spec prend comme référence. L'animation d'erreur (`errorAnimation`, `field-error*.css`) vient avec.
- **Alternatives considered**: un composant « champ » qui envelopperait les contrôles. Rejeté : il est hors périmètre de la spec, et ce serait une rupture d'usage.

## R4. Marque obligatoire

- **Decision**: `RequiredMark` (astérisque masqué aux lecteurs d'écran) à côté du libellé, et `required` ou `aria-required="true"` sur l'élément qui a le focus, pour que l'état soit annoncé (FR-006).
- **Alternatives considered**: le mot « obligatoire » affiché en toutes lettres. Gardé en option pour plus tard, l'astérisque étant la convention déjà en place.

## R5. Lecture seule

- **Decision**:
  - `readonly` (reflété) :
    - champs de texte : attribut natif `readonly` ;
    - autres champs : les gestionnaires de clic, clavier et glissement s'arrêtent au début, et `aria-readonly="true"` est posé là où le rôle ARIA l'accepte (checkbox, switch, radiogroup, slider, spinbutton, combobox, listbox, textbox) ;
    - dépôt de fichiers : la zone de dépôt est inactive, la liste des fichiers reste lisible.
  - En lecture seule, le champ reste focalisable, `setFormValue` envoie toujours la valeur, et `setValidity({})` le sort de la validation, comme un champ natif en lecture seule (cas limite « lecture seule et obligatoire »).
  - `disabled` l'emporte sur `readonly`.
  - `cr-rating` garde son `readonly` actuel : même nom, même comportement, désormais déclaré par le Mixin.
- **Alternatives considered**: réutiliser `disabled`. Rejeté par la spec (US5), car un champ désactivé n'est ni focalisable ni envoyé.

## R6. Événements

- **Decision**:
  - Deux noms communs, `crInput` (modification en cours) et `crChange` (valeur validée).
  - Le `detail` garde le type déjà émis par chaque champ, pour éviter toute rupture : booléen pour la case à cocher et l'interrupteur, `string[]` pour les étiquettes, `File[]` pour les fichiers, `CardValue` pour la carte bancaire…
  - Les événements manquants sont ajoutés (tableau dans `contracts/field-api.md`). Pour un champ à choix discret, un changement fait par la personne émet `crInput` puis `crChange`.
  - Un changement fait par le code (propriété `value` modifiée) n'émet rien : les émissions restent dans les gestionnaires d'interaction, jamais dans un `@Watch`.
  - Les événements propres à un champ restent (`crComplete`, `crSubmit`, `crSearch`, `crToggle`).
- **Alternatives considered**: renommer vers `crValueChange` avec un `detail` uniforme `{ value }`. Rejeté : c'est une rupture, alors que la spec exige une version mineure (SC-006).

## R7. Zones stylables

- **Decision**:
  - Les noms communs `label`, `control`, `hint` et `error` sont ajoutés là où ils manquent.
  - Un élément peut porter plusieurs noms (`part="zone control"`), donc les noms propres actuels (`box`, `zone`, `star`, `segment`…) restent valables (FR-015).
  - `control` désigne la zone de saisie bordée ; pour un groupe (radio, notation, contrôle segmenté, code), c'est le conteneur du groupe.
- **Alternatives considered**: renommer les zones propres. Rejeté, c'est une rupture.

## R8. Contenu avant et après la valeur

- **Decision**:
  - Slots nommés `start` et `end`, à l'intérieur de la bordure, sur `cr-input`, `cr-textarea` (qui a déjà `end`), `cr-select`, `cr-date-picker` et `cr-search`.
  - La zone de saisie se rétrécit pour ne jamais passer dessous (mise en page flex).
  - Un contenu décoratif est masqué par celui qui l'insère (les icônes Cristal sont décoratives par défaut). Un contenu interactif reste dans l'ordre de tabulation.
- **Alternatives considered**: des props `icon-start` et `icon-end` qui prennent un nom d'icône. Rejeté : moins souple (pas de texte « € », pas de bouton) et liées au jeu d'icônes.

## R9. Documentation

- **Decision**:
  - Une page « Formulaires » (`docs/content/docs/formulaires(.fr).mdx`), dans la rubrique de démarrage, présente les réglages communs, la taille par bloc, les événements, les zones stylables et les slots, avec une démo bilingue.
  - Les tableaux d'API de chaque champ se mettent à jour seuls, puisque les props du Mixin sont dans `components.json` (R1).
  - Chaque page de champ gagne un lien vers « Formulaires ».
- **Alternatives considered**: répéter la section dans les 16 pages. Rejeté, trop de duplication à maintenir.

## R10. Tests

- **Decision**:
  - Une démo du playground, `app/fields-common-demo.tsx`, avec les 16 champs. Un sélecteur d'état fixe ensemble l'aide, l'erreur, obligatoire, lecture seule, désactivé et la taille.
  - Un fichier e2e par user story (`tests/fields-help.spec.ts`, `fields-size`, `fields-events`, `fields-parts`, `fields-readonly`, `fields-slots`, et `fields-a11y` pour axe), qui boucle sur les 16 champs décrits dans `tests/fields.ts`. Chaque story se vérifie donc seule : aide et erreur reliées et annoncées, blocage de l'envoi, tailles et alignement avec un bouton, événements (journal), lecture seule (focus, envoi, refus), zones stylables, axe dans les 6 états et les 2 thèmes.
  - Des tests unitaires Vitest si une logique pure est extraite (par exemple une résolution de validité commune).
  - Les tests e2e existants ne changent pas (SC-006).
- **Rationale**: une boucle sur les 16 champs mesure directement SC-001, SC-004, SC-005 et SC-007.

## R11. Version

- **Decision**: un changeset `minor` pour `@cristal-ui/core` et `@cristal-ui/react` (groupe fixe). Il mentionne la cible ES2022 et les navigateurs pris en charge.
