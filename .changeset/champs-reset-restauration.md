---
'@cristal-ui/core': patch
'@cristal-ui/react': patch
---

<!-- fr -->
Champs de formulaire : réinitialisation et restauration fiables.

- La recherche revient à sa valeur de départ quand le formulaire est réinitialisé, et se désactive avec son groupe de champs (`fieldset disabled`).
- Les 16 champs se réactivent quand leur groupe de champs est réactivé (ils restaient désactivés).
- La valeur de départ suit la même règle sur les 16 champs : la dernière valeur posée par la page, jamais une saisie. La réinitialisation y revient, efface les erreurs automatiques et les indications de saisie, et n'émet aucun événement ; le code à usage unique revient à sa valeur de départ au lieu de se vider.
- Au retour par l'historique, 13 champs retrouvent la valeur saisie, comme des champs natifs. La carte bancaire, le code à usage unique, le mot de passe et les fichiers ne sont jamais confiés au navigateur. En React, un champ qui reçoit `value` ou `checked` suit la page.

<!-- en -->
Form fields: reliable reset and restore.

- The search field goes back to its default value when the form is reset, and is disabled with its field group (`fieldset disabled`).
- The 16 fields are enabled again when their field group is enabled again (they used to stay disabled).
- The default value follows the same rule on the 16 fields: the last value set by the page, never something typed. A reset goes back to it, clears automatic errors and typing hints, and emits no event; the one-time code goes back to its default value instead of emptying.
- When coming back through history, 13 fields get back what was typed, like native fields. The card, the one-time code, the password and the files are never handed to the browser. In React, a field that receives `value` or `checked` follows the page.
