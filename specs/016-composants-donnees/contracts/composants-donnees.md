# Contrat : composants d'affichage de données

## Usage

```tsx
<CrStat label="Chiffre d'affaires" value={48230} unit="€" change={12} period="par rapport au mois dernier" values={last30Days} />
<CrStat label="Retours" value={37} change={8} period="par rapport au mois dernier" inverse />
<CrStat label="Paniers moyens" value={0} loading />
<CrStat label="Visites" error="Chiffres indisponibles. Rechargez la page." />

<CrDescriptionList>
  <CrDescriptionItem label="Client">Mia Laurent</CrDescriptionItem>
  <CrDescriptionItem label="Statut"><CrBadge variant="success">Expédiée</CrBadge></CrDescriptionItem>
  <CrDescriptionItem label="Note interne" />
</CrDescriptionList>

<CrTree label="Catégories" selection="multiple" value={['laptops']} onCrChange={(event) => setFilter(event.detail)}>
  <CrTreeItem label="Informatique" value="it" expanded>
    <CrTreeItem label="Ordinateurs" value="computers" expanded>
      <CrTreeItem label="Portables" value="laptops" />
      <CrTreeItem label="Fixes" value="desktops" disabled />
    </CrTreeItem>
  </CrTreeItem>
</CrTree>

<CrTimeline label="Historique de la commande">
  <CrTimelineItem date="2026-12-01T09:12" heading="Commande passée" />
  <CrTimelineItem date="2026-12-03" heading="Livraison échouée" status="danger">Destinataire absent.</CrTimelineItem>
</CrTimeline>
```

En HTML, les mêmes balises en kebab-case (`<cr-stat change="12" inverse>`), avec `values` et `value` en tableau posés en JavaScript.

## Garanties

### `cr-stat`

- **Ordre** : libellé, valeur en grand, évolution, courbe. La valeur est formatée dans la langue de la page.
- **Animation** : la valeur s'anime à chaque changement, comme `cr-number`, sans mouvement avec « réduire les animations ».
- **Évolution** :
  - une flèche, un signe et la couleur de succès ou d'alerte ;
  - `inverse` change la couleur, jamais le signe ni la flèche ;
  - 0 donne « 0 % », sans flèche, de couleur neutre ;
  - elle est annoncée en une phrase, sans dépendre de la couleur ni de la flèche.
- **Zones absentes** : sans évolution ou sans courbe, la zone manque sans laisser de trou. Dans une rangée de cartes, les valeurs restent alignées.
- **Chargement** : à la taille finale, sans décalage à l'arrivée des données.
- **Erreur** : le message remplace la valeur, l'évolution et la courbe.

### `cr-description-list`

- **Annonce** : une liste de descriptions dont chaque valeur est rattachée à son libellé.
- **Disposition** : deux colonnes quand le conteneur dépasse 30rem, libellé au-dessus de la valeur en dessous. Jamais de défilement horizontal.
- **Valeur absente** : un tiret, annoncé « non renseigné » ou « not provided ».
- **Composants** : un composant dans une valeur garde son aspect et son comportement.

### `cr-tree`

- **Modèle** : « Tree View » des ARIA Authoring Practices, avec un seul arrêt de Tab. En arrivant, le focus va sur le nœud sélectionné, sinon sur le premier.
- **Annonce d'un nœud** : libellé, niveau, position parmi ses frères, état ouvert ou fermé, état de sélection.
- **Sélection simple** : un seul nœud sélectionné.
- **Sélection multiple** :
  - cocher une branche coche ses descendants actifs ;
  - une branche partiellement cochée s'affiche et s'annonce comme telle.
- **Signal** : `crChange` est émis à chaque choix de la personne, jamais quand le code change `value`.
- **Nœud désactivé** : visible, annoncé, atteint aux flèches, jamais sélectionné.
- **Rendu** : affiché dès le rendu serveur, avec les branches `expanded` ouvertes.
- **Arbre vide** : « Aucun élément » ou « No items ».

### `cr-timeline`

- **Annonce** : une liste ordonnée, dans l'ordre écrit par le développeur.
- **Contenu d'un événement** : date, titre, état et texte.
- **Date** : formatée dans la langue de la page, et lisible par les machines (`<time datetime>`). `dateText` remplace l'affichage.
- **État** : visible par une icône et une couleur, et annoncé en texte (« Erreur : », « Error: »).
- **Frise vide** : « Aucun événement » ou « No events ».

## Clavier de `cr-tree`

| Touche | Effet |
|---|---|
| Tab, Maj+Tab | entre dans l'arbre (nœud sélectionné, sinon premier) ou en sort |
| Flèche bas / haut | nœud visible suivant / précédent |
| Flèche droite | ouvre la branche fermée ; sur une branche ouverte, va à son premier enfant |
| Flèche gauche | ferme la branche ouverte ; sinon, va au parent |
| Début, Fin | premier, dernier nœud visible |
| Lettres | prochain nœud visible dont le libellé commence par elles |
| `*` | ouvre toutes les branches sœurs du nœud |
| Entrée, Espace | sélectionne (simple) ou coche et décoche (multiple) |

## Accessibilité

- **Noms obligatoires** : `cr-stat` et `cr-tree` ont un `label` obligatoire ; sans lui, un avertissement s'affiche en console.
- **Couleur** : aucune information ne repose sur la seule couleur (évolution, états de la frise, coches).
- **Contraste** : les couleurs de texte sont éclaircies ou foncées comme celles des pastilles, pour tenir le contraste dans les deux thèmes.
- **Axe** : aucune violation, dans tous les états et les deux thèmes.

## Hors contrat

- Enfants chargés à la demande, glisser-déposer, renommage et filtre dans l'arbre.
- Frise horizontale, regroupement par jour, « voir plus ».
- Calcul de l'évolution, objectifs, carte cliquable.
- Devise placée avant la valeur.
- Copie en un clic et édition en place dans la liste.
