# Contract: API publique commune des champs de formulaire

Contrat que les 16 champs exposent après la fonctionnalité. Tout ce qui existe aujourd'hui reste valable : ce contrat n'ajoute que des éléments.

## Propriétés et attributs communs

| Propriété (React) | Attribut (HTML) | Type | Défaut |
|---|---|---|---|
| `label` | `label` | `string` | obligatoire |
| `name` | `name` | `string` | — |
| `hint` | `hint` | `string` | — |
| `error` | `error` | `string` | — |
| `required` | `required` | `boolean` | `false` |
| `disabled` | `disabled` | `boolean` | `false` |
| `readonly` | `readonly` | `boolean` | `false` |
| `size` | `size` | `'s' \| 'm' \| 'l'` | hérité, sinon `m` |
| `errorAnimation` | `error-animation` | `'none' \| 'zigzag' \| 'pop' \| 'drop' \| 'echo' \| 'jitter' \| 'wobble'` | `'none'` |

## Ce que chaque champ gagne

`+` : ajouté par la fonctionnalité. `=` : existe déjà, inchangé. La colonne Taille vaut `+` pour les 16 champs.

| Champ | hint | error | required | readonly | crInput | crChange |
|---|---|---|---|---|---|---|
| `cr-input` | = | = | = | + | = `string` | = `string` |
| `cr-textarea` | = | = | = | + | = `string` | + `string` |
| `cr-select` | = | = | = | + | + `string \| string[]` | = `string \| string[]` |
| `cr-checkbox` | = | = | = | + | + `boolean` | = `boolean` |
| `cr-switch` | + | + | + | + | + `boolean` | = `boolean` |
| `cr-radio-group` | + | + | = | + | + `string` | = `string` |
| `cr-slider` | + | + | + | + | = `number` | = `number` |
| `cr-rating` | + | + | + | = | + `number` | = `number` |
| `cr-quantity` | = | = | = | + | = `number` | = `number` |
| `cr-otp` | = | = | = | + | = `string` | + `string` |
| `cr-date-picker` | + | + | = | + | + `string` | = `string` |
| `cr-file-upload` | = | + | + | + | + `File[]` | = `File[]` |
| `cr-tag-input` | = | = | = | + | + `string[]` | = `string[]` |
| `cr-card-input` | = | = | = | + | = `CardValue` | + `CardValue` |
| `cr-search` | + | + | + | + | = `string` | + `string` |
| `cr-segmented` | + | + | + | + | + `string` | = `string` |

Moment de `crChange` :
- champs de saisie de texte : à la perte du focus après modification ;
- choix discrets : au choix ;
- curseur : au relâchement ;
- code (`cr-otp`) : quand le code est complet ;
- carte bancaire : à la perte du focus du groupe.

Les événements propres restent : `crComplete` (code), `crSubmit` (recherche), `crSearch` (liste déroulante).

## Zones stylables communes (`::part`)

| Zone | Élément |
|---|---|
| `label` | le libellé |
| `control` | la zone de saisie bordée ; pour un groupe (radio, notation, segmenté, code), son conteneur |
| `hint` | le texte d'aide |
| `error` | le message d'erreur |

Les zones propres existantes gardent leur nom (`box`, `zone`, `star`, `segment`, `track`, `thumb`, `option`…). Un élément peut porter une zone commune et une zone propre.

## Slots

| Slot | Champs | Place |
|---|---|---|
| `start` | `cr-input`, `cr-textarea`, `cr-select`, `cr-date-picker`, `cr-search` | dans la bordure, avant la valeur |
| `end` | mêmes champs (`cr-textarea` l'a déjà) | dans la bordure, après la valeur |

## Variables CSS

| Variable | Rôle | Défaut |
|---|---|---|
| `--cr-field-height` | hauteur de référence des champs ; posée sur un conteneur, elle règle tous les champs qui ne précisent pas `size` | `var(--cr-control-m)` |

## Comportements garantis

- Envoi d'un formulaire : un champ `required` vide et non `readonly` bloque l'envoi, avec un message natif dans la langue de `lang` (fr ou en).
- `error` non vide : `aria-invalid="true"`, message relié par `aria-describedby`, champ invalide pour `form.checkValidity()`.
- `readonly` : focalisable, `aria-readonly` ou `readonly` natif, valeur incluse dans `FormData`.
- `disabled` : non focalisable, valeur absente de `FormData`.
- Une valeur modifiée par le code n'émet ni `crInput` ni `crChange`.
