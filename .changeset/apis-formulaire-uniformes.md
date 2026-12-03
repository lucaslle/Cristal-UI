---
'@cristal-ui/core': minor
'@cristal-ui/react': minor
---

Champs de formulaire : les 16 champs se règlent de la même façon (voir la page « Formulaires » de la doc).

- Mêmes réglages partout : `hint`, `error`, `required`, `disabled`, `readonly`, `name`, `size` et `errorAnimation`. L'aide, l'erreur et la marque obligatoire sont reliées au champ et annoncées ; un message `error` posé par le code rend maintenant le formulaire invalide.
- `size` (`s`, `m`, `l`) aligne un champ sur un bouton de même taille ; la variable `--cr-field-height` posée sur un conteneur règle tout un formulaire. Sans taille, l'aspect ne change pas, sauf la ligne de la case à cocher et de l'interrupteur, qui fait au moins 24 px de haut.
- `crInput` (modification en cours) et `crChange` (valeur validée) sur tous les champs, avec le `detail` déjà émis par chacun.
- Zones stylables communes `label`, `control`, `hint` et `error`.
- Lecture seule sur tous les champs : atteignable au clavier, valeur envoyée, hors validation.
- Slots `start` et `end` dans la bordure du champ texte, de la zone de texte, de la liste déroulante, du sélecteur de date et de la recherche.

`@cristal-ui/core` est désormais compilé en ES2022 : navigateurs à jour (Chrome, Edge, Firefox, Safari 16 ou plus).
