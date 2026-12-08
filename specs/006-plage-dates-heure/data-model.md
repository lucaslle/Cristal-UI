# Data model : plage de dates et sélecteur d'heure

## Période (`cr-date-range`)

| Propriété | Type | Défaut | Règle |
|---|---|---|---|
| `start` | string ISO AAAA-MM-JJ, modifiable | `''` | date de début |
| `end` | string ISO AAAA-MM-JJ, modifiable | `''` | date de fin ; un seul jour (`start === end`) est valide |
| `min`, `max` | string ISO | — | première et dernière date possibles |
| `presets` | string | — | raccourcis prêts à l'emploi, mots-clés séparés par des espaces |
| réglages communs | `fieldProps` | — | `label`, `name`, `hint`, `error`, `required`, `disabled`, `readonly`, `size`, `errorAnimation` |
| `crInput`, `crChange` | `{ start, end }` | — | « modification en cours », « valeur validée » |

**Formulaire** : `FormData` avec `{name}-start` et `{name}-end` (dates ISO). Rien n'est envoyé si les deux sont vides.

**Validité**, dans l'ordre (le premier problème trouvé est affiché, sur la saisie concernée) :

| Problème | Saisie visée | Drapeau | Message (fr) |
|---|---|---|---|
| Date illisible | début ou fin | `badInput` | « Saisissez une date valide au format JJ/MM/AAAA. » (`dateFormat`) |
| Hors bornes | début ou fin | `rangeUnderflow` / `rangeOverflow` | `dateRange` (comme le sélecteur de date) |
| Obligatoire, rien | début | `valueMissing` | « Ce champ est obligatoire. » (`required`) |
| Obligatoire, début manquant | début | `valueMissing` | « Saisissez la date de début. » |
| Obligatoire, fin manquante | fin | `valueMissing` | « Saisissez la date de fin. » |
| Fin avant début | fin | `rangeUnderflow` | « La date de fin doit suivre la date de début. » |

## Choix au calendrier

| État | Action | Résultat |
|---|---|---|
| aucun jour choisi, ou période complète | choisir un jour J | `start = J`, `end = ''`, calendrier ouvert |
| début choisi | choisir J ≥ début | `end = J`, calendrier fermé |
| début choisi | choisir J < début | `start = J`, `end = ancien début`, calendrier fermé |
| début choisi | fermer (Échap, clic dehors) | début gardé, fin vide |

Marques des jours : `start`, `end`, `inside` (strictement entre les deux), et `preview` (au survol, entre le début et le jour visé quand seule la date de début est posée).

## Raccourci de période

| Champ | Règle |
|---|---|
| Libellé | traduit (prêt à l'emploi) ou texte de l'`<option>` |
| Période | calculée par rapport à aujourd'hui, ou `value="AAAA-MM-JJ/AAAA-MM-JJ"` |
| Choisi | sa période est exactement `start`–`end` : `aria-pressed="true"` |
| Indisponible | une de ses dates sort de `min`–`max` : `aria-disabled="true"` |

| Mot-clé | fr | en | Période |
|---|---|---|---|
| `today` | Aujourd'hui | Today | aujourd'hui – aujourd'hui |
| `last-7-days` | 7 derniers jours | Last 7 days | aujourd'hui − 6 – aujourd'hui |
| `last-30-days` | 30 derniers jours | Last 30 days | aujourd'hui − 29 – aujourd'hui |
| `this-month` | Ce mois-ci | This month | 1er du mois – aujourd'hui |
| `last-month` | Mois dernier | Last month | 1er – dernier jour du mois précédent |

## Heure (`cr-time-picker`)

| Propriété | Type | Défaut | Règle |
|---|---|---|---|
| `value` | string HH:MM (24 h), modifiable | `''` | heure choisie |
| `min`, `max` | string HH:MM | — | première et dernière heure possibles |
| `step` | number (minutes) | 30 | intervalle de la liste ; ne bloque pas une heure tapée hors intervalle |
| réglages communs | `fieldProps` | — | comme la plage |
| `crInput`, `crChange` | string HH:MM ou `''` | — | signaux |

**Formulaire** : `name` = HH:MM.

**Saisies acceptées** (`parseTime`) : `14:30`, `14h30`, `14.30`, `14 30`, `1430`, `930`, `14`, `2:30 pm`, `2:30PM`, `2 p.m.`, `12 am` (00:00), `12 pm` (12:00). Refusées : `25:10`, `14:75`, `13 pm`, texte sans chiffres.

**Affichage** (`formatTime`) : fr « 14:30 », « 09:05 » ; en « 2:30 PM », « 9:05 AM », « 12:00 AM » (minuit).

**Validité** : `badInput` (« Saisissez une heure valide au format HH:MM. »), `rangeUnderflow` / `rangeOverflow` (« Choisissez une heure entre 09:00 et 19:00. »), `valueMissing`.

## Horaires proposés

`timeSlots(min = 00:00, max = 23:59, step)` : de `min` à `max` inclus, tous les `step` minutes. L'horaire mis en avant à l'ouverture est celui de la valeur, sinon le plus proche, sinon le premier.

## Textes intégrés (fr, en)

`rangeFrom` (du, from), `rangeTo` (au, to), `rangeChoose` (Choisir une période, Choose a period), `rangeStart` (début de la période, start of the period), `rangeEnd` (fin de la période, end of the period), `rangeStartMissing`, `rangeEndMissing`, `rangeOrder`, `rangePresets` (Raccourcis, Shortcuts), `presetToday`, `presetLast7Days`, `presetLast30Days`, `presetThisMonth`, `presetLastMonth`, `timeHint`, `timeFormat`, `timeRange`, `timeChoose` (Choisir une heure, Choose a time), `timeList` (Horaires proposés, Suggested times).
