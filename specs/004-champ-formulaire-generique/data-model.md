# Data model : champ générique, groupe et récapitulatif

## `cr-field` (champ générique)

| Propriété | Type | Règle |
|---|---|---|
| `label` | `string` | Obligatoire. Nom du contrôle. |
| `hint`, `error`, `required`, `disabled`, `readonly`, `errorAnimation` | comme la spec 001 | Mêmes noms, même sens. `error` prime sur la validation du contrôle. |

**Contrôle habillé** : le premier enfant sans attribut `slot`.

| Effet sur le contrôle | Natif (`input`, `select`, `textarea`) | Tiers |
|---|---|---|
| Nom | `aria-labelledby` → texte du libellé (bloc masqué en fin de page) | idem |
| Description | `aria-describedby` → erreur puis aide | idem |
| Invalide | `aria-invalid` + `setCustomValidity(error)` | `aria-invalid` |
| Obligatoire | `required` | `aria-required` |
| Désactivé, lecture seule | `disabled`, `readOnly` | `aria-disabled`, `aria-readonly` |
| Message automatique | après `invalid` ou `change`, message de Cristal | aucun |

**Textes référencés** : trois `span` avec un identifiant unique, dans un bloc masqué ajouté en fin de page (hors du contenu que React hydrate), mis à jour à chaque changement et retirés avec le champ. Le texte visible est dans le shadow DOM, avec `part="label"`, `part="hint"` et `part="error"`.

**États** :

```text
neutre ──(saisie puis sortie, ou envoi refusé)──▶ touché : message automatique s'il est invalide
neutre ou touché ──(error posé par le code)──▶ en erreur (prime)
en erreur ──(error vidé)──▶ retour à la validation automatique
```

## `cr-fieldset` (groupe de champs)

| Propriété | Type | Règle |
|---|---|---|
| `label` | `string` | Obligatoire. Titre du groupe (`legend`), annoncé à l'entrée. |
| `hint`, `error` | `string?` | Sous le titre, reliés au `fieldset` interne par `aria-describedby`. |
| `required` | `boolean` | Marque sous forme d'astérisque, annoncée par un texte masqué dans le nom du groupe (`aria-required` n'est pas permis sur un `fieldset`). Aucune validation propre. |
| `disabled` | `boolean` | Pose `disabled` sur les champs descendants qui ne l'avaient pas, et le retire seulement de ceux-là. |

`error` n'empêche pas l'envoi à lui seul. Il figure dans le récapitulatif quand celui-ci s'affiche.

## `cr-error-summary` (récapitulatif)

| Membre | Type | Règle |
|---|---|---|
| `show()` | `@Method(): Promise<void>` | Recueille les erreurs présentes, s'affiche et prend le focus. |
| entrées | interne | `{ label, message, target }`, une par élément invalide ou groupe en erreur, dans l'ordre du document. |

**États** :

```text
masqué ──(envoi refusé ou show())──▶ affiché, focus sur lui
affiché ──(nouvel envoi refusé ou show())──▶ affiché, entrées remplacées
affiché ──(submit qui aboutit ou reset)──▶ masqué
```

## Ajouts aux réglages communs (`utils/field-props.ts`)

- `validity` (`ValidityState`) et `validationMessage` (`string`), en lecture, lus depuis `internals`, sur les 16 champs.

## Ajout à `handleInvalid` (`utils/validation.ts`)

- Pas de focus sur le premier champ en erreur quand le formulaire contient un `cr-error-summary`.
