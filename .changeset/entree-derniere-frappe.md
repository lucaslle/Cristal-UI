---
'@cristal-ui/core': patch
---

<!-- fr -->
Champs : Entrée juste après la dernière frappe envoie bien cette frappe.

- `cr-date-picker`, `cr-date-range`, `cr-time-picker`, `cr-search`, `cr-textarea` (Ctrl+Entrée), `cr-quantity` et `cr-tag-input` transmettent leur valeur au formulaire avant de l'envoyer. Tapée très vite, Entrée pouvait envoyer l'ancienne valeur, ou refuser un champ obligatoire à peine rempli.

<!-- en -->
Fields: Enter right after the last keystroke now sends that keystroke.

- `cr-date-picker`, `cr-date-range`, `cr-time-picker`, `cr-search`, `cr-textarea` (Ctrl+Enter), `cr-quantity` and `cr-tag-input` pass their value to the form before submitting it. Pressed very quickly, Enter could send the old value, or reject a required field that had just been filled.
