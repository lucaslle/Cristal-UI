---
'@cristal-ui/core': minor
'@cristal-ui/react': minor
---

<!-- fr -->
Sélecteur de date plus complet : jours indisponibles, date et heure, deux mois.

- `unavailable` sur `cr-date-picker` et `cr-date-range` : des jours de la semaine et des dates précises, `unavailable="saturday sunday 2026-12-25"`. Ces jours sont barrés, atteignables au clavier et annoncés comme indisponibles, mais ne se choisissent pas ; tapés, ils rendent le champ invalide avec leur propre message.
- `months="2"` : deux mois côte à côte, un seul sous 660 px de large.
- `cr-date-time` : une date et une heure sous un seul libellé, envoyées en une seule valeur (`2027-01-12T14:30`), avec un premier et un dernier moment, des heures d'ouverture et un intervalle.
- `cr-date-range` : les messages s'affichent en quittant le champ, plus en passant de « du » à « au ».

<!-- en -->
A more complete date picker: unavailable days, date and time, two months.

- `unavailable` on `cr-date-picker` and `cr-date-range`: weekdays and precise dates, `unavailable="saturday sunday 2026-12-25"`. These days are crossed out, reachable with the keyboard and announced as unavailable, but cannot be picked; typed, they make the field invalid with their own message.
- `months="2"`: two months side by side, only one below 660 px wide.
- `cr-date-time`: a date and a time under one label, sent as one value (`2027-01-12T14:30`), with a first and last moment, opening hours and an interval.
- `cr-date-range`: messages appear when leaving the field, no longer when moving from "from" to "to".
