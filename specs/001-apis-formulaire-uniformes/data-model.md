# Data Model: APIs de formulaire uniformes

Pas de stockage : le « modèle » est l'état d'un champ de formulaire et les règles qui le gouvernent.

## Champ de formulaire

Les 16 composants concernés : `cr-input`, `cr-textarea`, `cr-select`, `cr-checkbox`, `cr-switch`, `cr-radio-group`, `cr-slider`, `cr-rating`, `cr-quantity`, `cr-otp`, `cr-date-picker`, `cr-file-upload`, `cr-tag-input`, `cr-card-input`, `cr-search`, `cr-segmented`.

| Réglage | Type | Défaut | Reflété | Source | Règle |
|---|---|---|---|---|---|
| `label` | `string` | (obligatoire) | non | chaque champ | Nom accessible du champ. |
| `value` | propre au champ | propre au champ | non | chaque champ | Inchangé (voir `contracts/field-api.md`). |
| `name` | `string` | — | oui | Mixin | Clé envoyée avec le formulaire. |
| `hint` | `string` | — | non | Mixin | Affichée sous le champ, reliée par `aria-describedby`. |
| `error` | `string` | — | non | Mixin | Non vide : champ invalide (`customError`) ; vide : retour à la validation automatique. |
| `required` | `boolean` | `false` | oui | Mixin | Vide et non en lecture seule : `valueMissing`, l'envoi est bloqué. |
| `disabled` | `boolean` | `false` | oui | Mixin | Ni focus, ni modification, ni envoi. |
| `readonly` | `boolean` | `false` | oui | Mixin | Focus possible, modification refusée, valeur envoyée, hors validation. |
| `size` | `'s' \| 'm' \| 'l'` | — | oui | Mixin | Pose `--cr-field-height` ; sans lui, la valeur héritée, sinon `m`. |
| `errorAnimation` | `ErrorAnimation` | `'none'` | oui | Mixin | Inchangé, étendu aux 16 champs. |

## Résolution de la taille

1. `size` posé sur le champ : `--cr-field-height: var(--cr-control-<size>)`.
2. Sinon, `--cr-field-height` hérité d'un ancêtre (réglage de bloc).
3. Sinon, `var(--cr-control-m)` (40 px, l'aspect d'aujourd'hui).

Une valeur de `size` inconnue n'est sélectionnée par aucune règle `:host([size=…])` : on retombe sur 2 puis 3 (cas limite de la spec).

## États et priorités

```text
interaction : disabled  >  readonly  >  modifiable
validité    : error (message)  >  required et vide  >  validité native (type, motif…)  >  valide
```

- `disabled` : `readonly` et `required` sont ignorés, la valeur n'est pas envoyée.
- `readonly` : `required` est ignoré pour la validité, la valeur est envoyée.
- `error` non vide : le champ est invalide même si sa valeur est correcte. C'est le cas d'une erreur serveur sur un champ jamais touché : elle s'affiche tout de suite.
- Aide et erreur ensemble : les deux sont affichées et reliées, l'erreur en premier dans `aria-describedby`.

## Transitions de validité

```text
valide ──(error = "…")──▶ invalide (customError)
invalide (customError) ──(error = "")──▶ validation automatique
validation automatique ──(envoi, required et vide)──▶ invalide (valueMissing), message dans la langue de la page
invalide (valueMissing) ──(saisie d'une valeur)──▶ valide
```

## Événements

| Signal | Quand | `detail` |
|---|---|---|
| `crInput` | chaque changement fait par la personne | type actuel du champ |
| `crChange` | la personne valide la valeur | type actuel du champ |

Aucun signal n'est émis quand le code modifie la valeur. Le détail par champ est dans `contracts/field-api.md`.
