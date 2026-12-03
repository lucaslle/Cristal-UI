---
'@cristal-ui/core': patch
'@cristal-ui/react': patch
---

Champs de formulaire : réinitialisation et restauration fiables.

- La recherche revient à sa valeur de départ quand le formulaire est réinitialisé, et se désactive avec son groupe de champs (`fieldset disabled`).
- Les 16 champs se réactivent quand leur groupe de champs est réactivé (ils restaient désactivés).

Form fields: reliable reset and restore.

- The search field goes back to its default value when the form is reset, and is disabled with its field group (`fieldset disabled`).
- The 16 fields are enabled again when their field group is enabled again (they used to stay disabled).
