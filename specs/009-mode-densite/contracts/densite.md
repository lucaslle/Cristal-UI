# Contrat : densité

## Usage

```tsx
// Tout le back-office en compact, d'un seul réglage.
<main className="cr-density-compact">
  <CrSearch label="Rechercher une commande" />
  <CrSelect label="Statut">…</CrSelect>
  <CrButton>Filtrer</CrButton>
  <CrButton size="l">Nouvelle commande</CrButton>   {/* taille précisée : elle reste grande */}
  <CrTable label="Commandes" columns={columns} rows={rows} />   {/* hérite : compact */}

  <section className="cr-density-normal">…</section>   {/* revient à la densité normale */}
</main>
```

## Garanties

| Garantie | Exigence |
|---|---|
| Trois densités, `compact`, `normal` et `comfortable`, les noms de la densité du tableau. | FR-001 |
| Une classe sur un conteneur s'applique à tout ce qu'il contient, même ajouté plus tard ; la plus proche l'emporte. | FR-002, FR-003 |
| Sans classe, rendu identique à aujourd'hui. | FR-004, SC-004 |
| Champs, boutons et options sans taille précisée descendent ou montent d'un cran de hauteur, sans sortir de l'échelle. | FR-005 |
| Marges intérieures des cartes, modales, tiroirs, alertes, accordéons, fenêtres contextuelles et lignes de tableau : un cran d'espacement. | FR-006 |
| Le tableau sans densité propre prend celle du conteneur ; la sienne, ou le choix mémorisé, l'emporte. | FR-007 |
| Taille précisée, puis bloc de champs, puis densité. | FR-008 |
| Ni taille de texte, ni couleurs, ni animations ne changent. | FR-009 |
| En compact, toute cible fait au moins 24 × 24 px ou respecte l'espacement équivalent (WCAG 2.5.8). | FR-010, SC-003 |
| Le contour de focus reste entier dans les trois densités. | FR-011 |
| Aucune violation axe dans 3 densités × 2 thèmes. | FR-012, SC-005 |
| Une page « Densité » en français et en anglais. | FR-013 |

## Limites

- **La densité ne s'adapte pas seule** à la taille de l'écran ni à une préférence de la personne : l'application pose la classe selon ses propres critères (hors périmètre).
- **La recherche**, plus haute que les autres champs par défaut, prend la hauteur des champs en compact et en confortable, comme dans un bloc de champs.
- **Les composants de visualisation** (graphique, mini-graphique, météo, fond animé, nombre animé) ne changent pas.
