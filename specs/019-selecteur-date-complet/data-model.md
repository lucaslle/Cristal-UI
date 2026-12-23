# Modèle de données : sélecteur de date plus complet

## Jours indisponibles

| Champ | Forme | Règle |
|---|---|---|
| `unavailable` | mots séparés par des espaces | `monday` à `sunday`, ou AAAA-MM-JJ ; tout autre mot est ignoré |

Un jour est **bloqué** s'il est hors de l'intervalle (`disabled`) ou indisponible (`aria-disabled`). S'il est les deux, l'intervalle l'emporte, pour l'aspect comme pour le message.

| Situation | Choix au calendrier | Saisie ou code |
|---|---|---|
| Hors de l'intervalle | impossible, sans focus | message des bornes |
| Indisponible | impossible, avec focus | « Cette date n'est pas disponible. » |
| Dans une période, entre début et fin | sans effet | acceptée |

## État du calendrier

| Champ | Sens |
|---|---|
| `focused` | jour qui a le focus ; toujours dans l'intervalle et dans un mois affiché |
| `first` | premier jour du premier mois affiché |
| `direction` | sens du dernier déplacement, pour le glissement |

| Action | `focused` | `first` |
|---|---|---|
| Ouvrir | valeur ou aujourd'hui, ramené dans l'intervalle | son mois |
| Aller à un jour visible | ce jour | inchangé |
| Aller à un jour plus tôt | ce jour | son mois |
| Aller à un jour plus tard | ce jour | son mois, moins le nombre de mois affichés, plus un |
| Mois précédent, mois suivant | un mois avant ou après, ramené dans l'intervalle | décalé d'un mois |
| L'écran devient étroit ou large | inchangé | recalculé pour que `focused` reste visible |

« Mois précédent » est bloqué quand le premier mois affiché contient `min` ; « Mois suivant », quand le dernier contient `max`.

## Moment (`cr-date-time`)

| Champ | Forme | Règle |
|---|---|---|
| `value` | AAAA-MM-JJTHH:MM | vide tant que la date ou l'heure manque ou n'est pas reconnue |
| `min`, `max` | AAAA-MM-JJTHH:MM ou AAAA-MM-JJ | une date seule vaut pour toute la journée |
| `min-time`, `max-time` | HH:MM | heures d'ouverture, chaque jour ; toute la journée par défaut |
| `step` | minutes | 30 par défaut ; ne fait que proposer |

**Bornes d'un jour** : début = la plus tardive de `min-time` et, le jour de `min`, de son heure ; fin = la plus précoce de `max-time` et, le jour de `max`, de son heure.

**Horaires proposés** : la grille `min-time`, `min-time + step`… limitée à ces bornes. Sans date choisie : toute la grille. Un jour sans horaire est indisponible.

## Problème de validité d'un moment

Le premier trouvé l'emporte. Il désigne la saisie fautive, qui porte `aria-invalid` et reçoit le focus à l'envoi.

| Ordre | Problème | Saisie | Drapeau |
|---|---|---|---|
| 1 | date impossible, hors bornes, indisponible | date | ceux du sélecteur de date, `customError` si indisponible |
| 2 | heure impossible | heure | `badInput` |
| 3 | heure hors des bornes du jour | heure | `rangeUnderflow`, `rangeOverflow` |
| 4 | heure sans date | date | `valueMissing` |
| 5 | date sans heure | heure | `valueMissing` |
| 6 | rien, et champ obligatoire | date | `valueMissing` |

Les cas 4 et 5 valent aussi pour un champ facultatif : une moitié de valeur ne s'envoie pas.

## Signaux

- `crInput` : la valeur change (frappe, calendrier, liste).
- `crChange` : la valeur a changé depuis le début de la saisie, et la personne quitte le champ, choisit au calendrier ou dans la liste, ou appuie sur Entrée.

Détail des deux : la valeur, ou une chaîne vide.

## Textes ajoutés

| Clé | Français | Anglais |
|---|---|---|
| date indisponible | Cette date n'est pas disponible. Choisissez un autre jour. | This date is not available. Choose another day. |
| nom de la saisie de date | date | date |
| nom de la saisie d'heure | heure | time |
| format de l'heure | HH:MM | HH:MM AM/PM |
| heure manquante | Saisissez aussi l'heure. | Enter the time too. |
| date manquante | Saisissez aussi la date. | Enter the date too. |
