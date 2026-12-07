# Contrat : plage de dates et sélecteur d'heure

## Usage

```html
<cr-date-range label="Période de commande" name="periode" min="2024-01-01" presets="today last-7-days last-30-days this-month last-month">
  <option value="2025-01-08/2025-02-04">Soldes d'hiver</option>
</cr-date-range>

<cr-time-picker label="Heure de retrait" name="retrait" min="09:00" max="19:00" step="30"></cr-time-picker>
```

```tsx
<CrDateRange label="Période de commande" name="periode" start={start} end={end} onCrChange={(event) => setPeriod(event.detail)} />
<CrTimePicker label="Heure de retrait" name="retrait" value={time} onCrChange={(event) => setTime(event.detail)} />
```

Envoyé avec le formulaire : `periode-start=2025-03-01`, `periode-end=2025-03-15`, `retrait=14:30`.

## Garanties

- **Formats** : valeurs et bornes en ISO (AAAA-MM-JJ) et en HH:MM sur 24 heures, quelle que soit la langue. Affichage et saisie dans le format de la langue de la page, rappelé sous le libellé. La plage accepte et affiche les dates exactement comme `cr-date-picker`.
- **Fuseau** : aucun décalage de jour ni d'heure selon le fuseau de la machine.
- **Clavier** :
  - plage : saisie complète sans calendrier ; calendrier avec les touches du sélecteur de date, raccourcis dans le parcours de Tab ;
  - heure : saisie complète sans liste ; liste en combobox (flèches, Début, Fin, Entrée, Échap, Alt+Flèche bas).
- **Accessibilité** :
  - noms « Période de commande, du » et « Période de commande, au » ;
  - jours de la période sélectionnés (`aria-selected`), début et fin annoncés par leur nom ;
  - raccourci choisi `aria-pressed`, raccourci indisponible `aria-disabled` ;
  - messages d'erreur sur la saisie fautive ;
  - axe sans violation dans 6 états, calendrier ou liste ouverts, 2 thèmes.
- **Réglages communs** (spec 001) : taille, aide, erreur, obligatoire, désactivé, lecture seule, nom, valeur, signaux, zones stylables, slots `start` et `end`.
- **Réinitialisation et restauration** (spec 002) : retour à la dernière valeur posée par la page, sans erreur ni événement ; restauration après un retour par l'historique.
- **Mouvement** : calendrier et liste apparaissent sans glisser avec « réduire les animations ».

## Zones stylables

| Élément | Zones (`part`) |
|---|---|
| `cr-date-range` | `label`, `control` (les deux saisies), `start`, `end`, `button`, `calendar`, `presets`, `preset`, `hint`, `error` |
| `cr-time-picker` | `label`, `control`, `button`, `listbox`, `option`, `hint`, `error` |

États stylables (spec 008) : ceux des champs (`invalid`, `user-invalid`, `required`, `disabled`, `readonly`, `empty`), plus `open`.

## Ce qui ne change pas

`cr-date-picker` : même API, mêmes tests, mêmes captures. `CalendarPanel` reçoit des propriétés facultatives, sans effet quand elles sont absentes.

## Version

`minor` de `@cristal-ui/core` et `@cristal-ui/react` : deux composants.
