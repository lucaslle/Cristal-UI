# Contrat : barre d'outils et menu contextuel

## Usage

```tsx
<CrToolbar label="Mise en forme">
  <CrIconButton label="Gras" toggle><IconBold /></CrIconButton>
  <CrIconButton label="Italique" toggle><IconItalic /></CrIconButton>
  <CrIconButton label="Souligné" toggle disabled><IconUnderline /></CrIconButton>
  <CrDivider orientation="vertical" />
  <CrButton variant="secondary">Aligner à gauche</CrButton>
  <CrMenu label="Insérer">
    <option value="image">Image</option>
    <option value="table">Tableau</option>
  </CrMenu>
</CrToolbar>

<CrContextMenu label="Actions de la commande" onCrSelect={(event) => run(event.detail.value, event.detail.origin)}>
  <ul>
    {orders.map((order) => <li key={order.id} tabIndex={0} data-id={order.id}>{order.label}</li>)}
  </ul>
  <option value="open">Ouvrir</option>
  <option value="duplicate">Dupliquer</option>
  <option value="archive" disabled>Archiver</option>
  <option value="delete">Supprimer</option>
</CrContextMenu>
```

En HTML : `<cr-toolbar label="…" orientation="vertical">`, `<cr-context-menu label="…" animation="anchor-pop">`.

## Garanties

### `cr-toolbar`

- Annoncée comme barre d'outils, avec son nom et son orientation.
- Un seul arrêt de Tab ; on y revient sur le dernier contrôle focalisé (le premier actif la première fois).
- Flèches de l'axe, avec bouclage ; Début et Fin ; contrôles désactivés sautés.
- Le contrôle qui traite déjà une touche la garde (contrôle segmenté, bouton de menu) ; un champ de saisie garde ses flèches ; un menu ouvert garde les siennes.
- Contrôles ajoutés, retirés, désactivés : pris en compte sans réglage.
- Barre vide ou toute désactivée : aucun arrêt de Tab.
- Plus large que son conteneur : passe à la ligne, même ordre de parcours.

### `cr-context-menu`

- Clic droit, touche Menu, Maj+F10, appui long d'une demi-seconde.
- Menu du navigateur gardé dans les champs de saisie et hors de la zone.
- Une fois ouvert : clavier, actions indisponibles, animations, aspect et placement de `cr-menu`.
- `crSelect` donne la valeur et l'élément d'origine ; le focus y revient après un choix ou Échap.
- Clic ailleurs ou défilement : fermé sans choix.
- Toujours entièrement visible.
- Zones imbriquées : seule la plus proche s'ouvre.
- Rien ne bouge avec « réduire les animations ».

## Zones et variables

| Composant | Zones (`::part`) | Variables |
|---|---|---|
| `cr-toolbar` | — | `--cr-toolbar-gap` |
| `cr-context-menu` | `menu`, `item` | celles de `cr-menu` |

## Touches

| Touche | Barre d'outils | Menu contextuel |
|---|---|---|
| Tab, Maj+Tab | sort de la barre | ferme le menu, le focus suit |
| Flèche droite / gauche (barre horizontale) | contrôle suivant / précédent | — |
| Flèche bas / haut | contrôle suivant / précédent (barre verticale) | action suivante / précédente |
| Début, Fin | premier, dernier contrôle | première, dernière action |
| Lettres | — | action suivante qui commence par elles |
| Entrée, Espace | active le contrôle | choisit l'action |
| Échap | — | ferme, focus à l'élément d'origine |
| Menu, Maj+F10 | — | ouvre contre l'élément focalisé |

## Accessibilité

Aucune violation axe (WCAG 2.2 AA), barre horizontale et verticale, menu fermé et ouvert, dans les deux thèmes (FR-017).
