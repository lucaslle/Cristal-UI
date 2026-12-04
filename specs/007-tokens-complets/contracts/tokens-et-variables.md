# Contrat : tokens et variables CSS

## Usage

```css
/* Charte d'une marque : coins plus carrés, ombres plus discrètes, transitions plus lentes. */
:root {
  --cr-radius-s: 2px;
  --cr-radius-m: 2px;
  --cr-radius-l: 4px;
  --cr-radius-pill: 4px;
  --cr-shadow-m: 0 2px 8px rgba(17, 24, 39, 0.12);
  --cr-duration-medium: 0.3s;
}

/* Un écran seulement : champs gris clair, cartes sans bordure. */
.reglages {
  --cr-field-background: #f3f4f6;
  --cr-field-border: transparent;
  --cr-card-border: transparent;
}

/* En-tête collant de l'application au-dessus de la valeur par défaut. */
:root {
  --cr-z-toast: 2000;
}
```

## Garanties

| Garantie | Exigence |
|---|---|
| Sans réglage, chaque composant s'affiche et s'anime exactement comme avant, dans les deux thèmes. | FR-001, SC-001 |
| Aucun token ni variable existant n'est retiré, renommé ou changé de valeur. | FR-002, SC-007 |
| Toutes les formes pilule suivent `--cr-radius-pill`, et tous les coins arrondis suivent un token de rayon, sauf les formes rondes et les détails de dessin listés. | FR-003, SC-003 |
| Toutes les ombres portées neutres (panneaux, cartes, fenêtres, tiroir, tableau) suivent `--cr-shadow-s`, `-m` ou `-l`, dans les deux thèmes. | FR-004, SC-002 |
| L'infobulle suit `--cr-z-tooltip`, la zone des notifications `--cr-z-toast`. | FR-005 |
| Les transitions standard suivent les tokens de durée et de courbe. Les animations de signature gardent leur rythme. | FR-006, SC-006 |
| Avec « réduire les animations », rien ne bouge, quelle que soit la valeur des tokens de durée. | FR-016 |
| `--cr-color-warning` existe dans les deux thèmes, et les composants la lisent sans valeur de secours. | FR-008 |
| Une variable de composant posée sur l'élément, un conteneur ou la racine s'applique, et l'emporte sur le token global. | FR-014 |
| Chaque variable réglable est dans la section « Variables CSS » de la page du composant, en français et en anglais, avec son rôle et sa valeur par défaut. Aucune variable interne n'y figure. | FR-010, FR-011, SC-004 |
| Les 27 composants de FR-012 exposent fond, bordure, rayon et marge intérieure (et hauteur pour les contrôles). | FR-012, FR-013, SC-005 |
| La page « Thème » présente tous les nouveaux tokens, dans les deux thèmes et les deux langues. | FR-015 |

## Ce que la page ne doit pas faire

- **Régler une variable privée** (`--_…`) : elle peut changer à tout moment.
- **Compter sur une valeur de repli** de `--cr-color-warning` : il n'y en a plus, le token suffit.
