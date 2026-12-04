# Data model : mode densité

## Densité

| Classe | `--cr-density` | Effet |
|---|---|---|
| (aucune) | (non définie) | Valeurs d'aujourd'hui. |
| `cr-density-compact` | `compact` | Chaque variable du tableau ci-dessous descend d'un cran. |
| `cr-density-normal` | `normal` | Remet chaque variable à `initial` : chaque composant reprend sa valeur par défaut. |
| `cr-density-comfortable` | `comfortable` | Chaque variable monte d'un cran. |

**Règles** :
- La classe se pose sur n'importe quel conteneur, jusqu'à `html`.
- La plus proche l'emporte, par l'héritage CSS.
- Une valeur ou une classe inconnue n'a aucun effet : la densité est normale.

## Variables posées par la densité

| Variable | Composants | Normal | Compact | Confortable |
|---|---|---|---|---|
| `--cr-field-height` | 16 champs | `--cr-control-m` | `--cr-control-s` | `--cr-control-l` |
| `--cr-button-height` | bouton, bouton-icône | `--cr-control-m` | `--cr-control-s` | `--cr-control-l` |
| `--cr-option-height` (nouvelle) | options des menus, de la liste déroulante et du panneau des colonnes du tableau | `--cr-control-s` | `--cr-control-xs` | `--cr-control-m` |
| `--cr-palette-option-height` (nouvelle) | options de la palette de commandes | `--cr-control-m` | `--cr-control-s` | `--cr-control-l` |
| `--cr-pagination-height` (nouvelle) | boutons de page | `--cr-control-s` | `--cr-control-xs` | `--cr-control-m` |
| `--cr-accordion-padding` (nouvelle) | titre et contenu d'un élément d'accordéon | `--cr-spacing-lg` | `--cr-spacing-sm` | `--cr-spacing-xl` |
| `--cr-card-padding` | carte | `--cr-spacing-lg` | `--cr-spacing-sm` | `--cr-spacing-xl` |
| `--cr-dialog-padding` | modale | `--cr-spacing-xl` | `--cr-spacing-lg` | `--cr-spacing-2xl` |
| `--cr-drawer-padding` | tiroir | `--cr-spacing-xl` | `--cr-spacing-lg` | `--cr-spacing-2xl` |
| `--cr-popup-padding` | fenêtre contextuelle | `--cr-spacing-lg` | `--cr-spacing-sm` | `--cr-spacing-xl` |
| `--cr-alert-padding` | alerte | `--cr-spacing-lg` | `--cr-spacing-sm` | `--cr-spacing-xl` |
| `--cr-table-row-padding` | lignes du tableau sans densité propre | 10px | 4px | 16px |

Les quatre nouvelles variables sont lues avec leur repli actuel, documentées par `@prop` (spec 007), et réglables seules, hors densité.

## Priorité

```text
taille précisée sur le composant (size, density du tableau, choix mémorisé)
  > bloc de champs (--cr-field-height posé par la page)
    > classe de densité la plus proche
      > valeur par défaut du composant
```

## Densité effective du tableau

| `density` (propriété) | Choix mémorisé | `--cr-density` du conteneur | Densité effective | `--cr-table-row-padding` posé par le tableau |
|---|---|---|---|---|
| précisée | — | — | la propriété | oui |
| non précisée | présent | — | le choix | oui |
| non précisée | absent | `compact` ou `comfortable` | celle du conteneur | non (hérité) |
| non précisée | absent | absente ou `normal` | `normal` | non |

**Barre d'outils** : elle affiche la densité effective. Un choix de la personne la fixe et la mémorise.
