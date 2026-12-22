# Contrat : jours indisponibles, date et heure, deux mois

## Usage

```html
<!-- Pas de livraison le week-end ni à Noël -->
<cr-date-picker label="Date de livraison" name="livraison" min="2026-12-22" unavailable="saturday sunday 2026-12-25"></cr-date-picker>

<!-- Une période sur deux mois -->
<cr-date-range label="Congés" name="conges" months="2" unavailable="saturday sunday"></cr-date-range>

<!-- Un rendez-vous, de 9 h à 19 h -->
<cr-date-time label="Rendez-vous" name="rdv" min="2027-01-12T14:00" min-time="09:00" max-time="19:00" step="30" unavailable="sunday"></cr-date-time>
```

```tsx
<CrDatePicker label="Date de livraison" unavailable={['saturday', 'sunday', ...holidays].join(' ')} />
<CrDateTime label="Rendez-vous" name="rdv" value={slot} onCrChange={(event) => setSlot(event.detail)} />
```

Envoyé avec le formulaire : `rdv=2027-01-12T14:30`.

## Propriétés ajoutées

| Élément | Propriété | Valeur | Défaut |
|---|---|---|---|
| `cr-date-picker`, `cr-date-range`, `cr-date-time` | `unavailable` | jours de la semaine en anglais et dates ISO, séparés par des espaces | aucun |
| les mêmes | `months` | 1 ou 2 | 1 |
| `cr-date-time` | `value` | AAAA-MM-JJTHH:MM | vide |
| `cr-date-time` | `min`, `max` | AAAA-MM-JJTHH:MM ou AAAA-MM-JJ | aucune |
| `cr-date-time` | `min-time`, `max-time` | HH:MM | toute la journée |
| `cr-date-time` | `step` | minutes | 30 |

`cr-date-time` accepte aussi les réglages communs des champs (spec 001).

## Garanties

- **Jour indisponible** : jamais envoyé, quel que soit le chemin (souris, toucher, clavier, saisie, raccourci, code). Barré, focalisable, annoncé comme indisponible.
- **Période** : son début et sa fin sont disponibles ; elle peut traverser des jours indisponibles.
- **Valeur posée par le code** : jamais corrigée ; le champ devient invalide.
- **Fuseau** : aucun. La valeur est l'heure affichée.
- **Clavier** :
  - saisie complète sans ouvrir de panneau ;
  - calendrier et liste avec les touches des champs actuels ;
  - avec deux mois, les jours se suivent d'un mois à l'autre.
- **Accessibilité** : noms « Rendez-vous, date » et « Rendez-vous, heure » ; chaque grille porte le nom de son mois ; erreur sur la saisie fautive.
- **Petit écran** : un seul mois sous 660 px ; aucun défilement horizontal jusqu'à 320 px.
- **Réinitialisation et restauration** : règles de la spec 002.

## Zones stylables

| Élément | Zones (`part`) |
|---|---|
| `cr-date-time` | `label`, `control` (les deux saisies), `date`, `time`, `button` (les deux boutons), `calendar`, `listbox`, `option`, `hint`, `error` |

États stylables : ceux des champs, plus `open` (calendrier ou liste ouverts). Slots `start` (avant la date) et `end` (après l'heure).

## Ce qui change dans l'existant

- **Sans `unavailable` ni `months`** : même HTML, mêmes tests et mêmes captures pour les trois champs actuels.
- **`cr-date-range`** : « Saisissez la date de fin. » et les autres messages s'affichent en quittant le champ, plus en passant de « du » à « au ». C'est ce que la spec 006 demandait.

## Version

`minor` de `@cristal-ui/core` et `@cristal-ui/react`.
