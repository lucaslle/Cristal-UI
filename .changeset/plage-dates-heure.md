---
'@cristal-ui/core': minor
'@cristal-ui/react': minor
---

<!-- fr -->
Plage de dates et sélecteur d'heure.

- `cr-date-range` : une période (`start`, `end` en ISO), tapée dans le format de la langue ou choisie au calendrier (premier jour, puis dernier), avec des raccourcis prêts à l'emploi (`presets`) ou propres (`<option value="début/fin">`) ; envoyée sous `name-start` et `name-end`.
- `cr-time-picker` : une heure (HH:MM sur 24 heures), affichée en 24 h en français et en 12 h en anglais, tapée librement (« 14h30 », « 2:30 pm ») ou choisie dans une liste d'horaires bornée.
- Les deux champs suivent les réglages communs des champs, la réinitialisation et la restauration.
- `cr-date-picker` : une date retapée autrement (« 01.03.2025 » après « 01/03/2025 ») puis quittée aussitôt est bien remise au format.

<!-- en -->
Date range and time picker.

- `cr-date-range`: a period (`start`, `end` in ISO), typed in the language format or picked in the calendar (first day, then last), with ready-made (`presets`) or custom (`<option value="start/end">`) shortcuts; sent as `name-start` and `name-end`.
- `cr-time-picker`: a time (HH:MM, 24-hour), shown as 24-hour in French and 12-hour in English, typed freely ("14h30", "2:30 pm") or picked in a bounded list of times.
- Both fields follow the common field settings, reset and restore.
- `cr-date-picker`: a date typed again another way ("03.01.2025" after "03/01/2025") and left at once is formatted again.
