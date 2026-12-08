---
'@cristal-ui/core': minor
'@cristal-ui/react': minor
---

<!-- fr -->
Champs de formulaire : les 16 champs se règlent de la même façon (voir la page « Formulaires » de la doc).

- Mêmes réglages partout : `hint`, `error`, `required`, `disabled`, `readonly`, `name`, `size` et `errorAnimation`. L'aide, l'erreur et la marque obligatoire sont reliées au champ et annoncées ; un message `error` posé par le code rend maintenant le formulaire invalide.
- `size` (`s`, `m`, `l`) aligne un champ sur un bouton de même taille ; la variable `--cr-field-height` posée sur un conteneur règle tout un formulaire. Sans taille, l'aspect ne change pas, sauf la ligne de la case à cocher et de l'interrupteur, qui fait au moins 24 px de haut.
- `crInput` (modification en cours) et `crChange` (valeur validée) sur tous les champs, avec le `detail` déjà émis par chacun.
- Zones stylables communes `label`, `control`, `hint` et `error`.
- Lecture seule sur tous les champs : atteignable au clavier, valeur envoyée, hors validation.
- Slots `start` et `end` dans la bordure du champ texte, de la zone de texte, de la liste déroulante, du sélecteur de date et de la recherche.

`@cristal-ui/core` est désormais compilé en ES2022 : navigateurs à jour (Chrome, Edge, Firefox, Safari 16 ou plus).

> **À faire :** un message `error` posé par le code bloque maintenant l'envoi du formulaire : videz-le quand la valeur est corrigée. Vérifiez aussi que les navigateurs de vos utilisateurs comprennent l'ES2022 (Safari 16 ou plus).

<!-- en -->
Form fields: the 16 fields are set up the same way (see the "Forms" page of the docs).

- Same settings everywhere: `hint`, `error`, `required`, `disabled`, `readonly`, `name`, `size` and `errorAnimation`. The hint, the error and the required mark are linked to the field and announced; an `error` message set by code now makes the form invalid.
- `size` (`s`, `m`, `l`) lines a field up with a button of the same size; the `--cr-field-height` variable set on a container sizes a whole form. Without a size, nothing changes, except the row of the checkbox and the switch, which is now at least 24 px high.
- `crInput` (change in progress) and `crChange` (committed value) on every field, with the `detail` each one already emitted.
- Shared CSS parts `label`, `control`, `hint` and `error`.
- Read-only on every field: reachable from the keyboard, value submitted, left out of validation.
- `start` and `end` slots inside the border of the text field, text area, select, date picker and search.

`@cristal-ui/core` is now compiled to ES2022: up-to-date browsers (Chrome, Edge, Firefox, Safari 16 or later).

> **To do:** an `error` message set by code now blocks form submission: clear it once the value is fixed. Also check that your users' browsers support ES2022 (Safari 16 or later).
