---
'@cristal-ui/core': minor
'@cristal-ui/react': minor
---

<!-- fr -->
Champ générique, groupe de champs et récapitulatif des erreurs.

- `cr-field` habille un contrôle natif ou d'une autre bibliothèque avec le libellé, l'aide, l'erreur et la marque obligatoire des 16 champs, reliés au contrôle pour les lecteurs d'écran ; un contrôle natif suit la validation de Cristal.
- `cr-fieldset` regroupe des champs sous un titre annoncé, avec une aide, une erreur commune et la marque obligatoire ; désactivé, il désactive tous les champs qu'il contient.
- `cr-error-summary`, placé dans un formulaire, liste les erreurs à l'envoi refusé avec un lien vers chaque champ et prend le focus ; `show()` présente les erreurs renvoyées par le serveur.
- Les 16 champs exposent `validity` et `validationMessage` en lecture, comme les champs natifs.

<!-- en -->
Generic field, field group and error summary.

- `cr-field` wraps a native or third-party control with the label, hint, error and required mark of the 16 fields, linked to the control for screen readers; a native control follows Cristal's validation.
- `cr-fieldset` groups fields under an announced title, with a hint, a shared error and the required mark; when disabled, it disables every field it contains.
- `cr-error-summary`, placed in a form, lists the errors when a submission is refused, with a link to each field, and takes focus; `show()` presents errors returned by the server.
- The 16 fields expose `validity` and `validationMessage` as read-only, like native fields.
