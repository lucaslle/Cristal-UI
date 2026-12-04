# Contrat : états et zones stylables

## Usage

```css
/* Un seul réglage pour tous les champs en erreur, après interaction ou envoi refusé (SC-004). */
:is(cr-input, cr-select, cr-checkbox, cr-date-picker):state(user-invalid) {
  --cr-field-background: #fff1f2;
}

/* Une liste ouverte garde son bouton en couleur pleine. */
cr-select:state(open)::part(control) {
  background: var(--cr-color-primary-subtle);
}

/* Les parties d'un tableau. */
cr-table::part(header) {
  font-variant: small-caps;
}
cr-table::part(row selected) {
  box-shadow: inset 3px 0 var(--cr-color-primary);
}
```

## Garanties

| Garantie | Exigence |
|---|---|
| Les 16 champs exposent `invalid`, `user-invalid`, `required`, `disabled`, `readonly` et `empty`, avec le même sens partout. | FR-001, SC-001 |
| `user-invalid` n'apparaît qu'après une interaction ou un envoi refusé, comme pour un champ natif ; il disparaît au `reset`. | FR-002 |
| Case et interrupteur exposent `checked`, et la case `indeterminate`. | FR-004 |
| Les 9 composants à panneau exposent `open`, qu'ils soient ouverts par la personne ou par le code. | FR-005, SC-002 |
| Bouton et bouton-icône exposent `disabled`, `loading` et `pressed`. | FR-006 |
| Dépôt de fichiers et grille exposent `drag-over` et `dragging`. | FR-007 |
| Un état suit sa situation dès qu'elle change, et dit la même chose que l'attribut correspondant. | FR-008 |
| Les attributs existants (`checked`, `open`…) continuent à fonctionner. | FR-009 |
| Le tableau expose au moins 10 zones, la grille 3, le nombre animé 3 et les étapes de traitement 4 ; la zone `columns` garde son nom. | FR-010 à FR-013, SC-003 |
| Une ligne ou cellule sélectionnée porte aussi la zone `selected`. | FR-014 |
| États et zones sont dans la référence d'API de chaque composant, en français et en anglais. | FR-015, SC-006 |
| Sans règle de la page, rien ne change : ni rendu, ni comportement, ni test existant. | FR-016, SC-005 |

## Limites

- **Navigateur sans états personnalisés** (avant Chrome 125, Firefox 126 et Safari 17.4) : les règles `:state()` de la page ne s'appliquent pas. Le composant marche et garde son style.
- **Rendu serveur** : pas d'état avant que le composant soit actif dans le navigateur.
- **Pas d'état de focus** : `:focus` et `:focus-visible` s'appliquent déjà au composant.
- **Pas d'état par ligne de tableau** : la zone `selected` en tient lieu.
