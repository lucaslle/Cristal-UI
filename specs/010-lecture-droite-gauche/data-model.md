# Data model : lecture de droite à gauche

Aucune balise ni propriété publique nouvelle. Le modèle tient en un sens hérité, un utilitaire, deux listes (touches, icônes) et une liste d'exceptions.

## Sens de lecture

| Élément | Règle |
|---|---|
| Source | L'attribut `dir` de la page ou du plus proche conteneur, hérité à travers les shadow DOM. Jamais déduit de `lang`. |
| Style | Propriétés logiques (R2), `:dir(rtl)` et `:host(:dir(rtl))` (R1). |
| Code | `isRtl(el)`, lu à chaque touche ou placement, jamais mis en cache. |
| Variable interne | `--_dir` : `1`, ou `-1` sous `:host(:dir(rtl))`. Elle multiplie les déplacements horizontaux (R3). Non documentée, non publique. |

## `utils/dir.ts`

| Fonction | Entrée | Sortie |
|---|---|---|
| `isRtl(el)` | un élément | `true` si son `direction` calculé vaut `rtl` |
| `logicalKey(key, el)` | une touche, un élément | `ArrowLeft` et `ArrowRight` échangées quand `isRtl(el)` ; toute autre touche inchangée |

`logicalKey` est appelée à l'entrée du gestionnaire de touches. La logique pure (`keyMove`, `toolbarMove`, `treeKey`, `dateKey`…) reste écrite en gauche à droite, et ses tests ne changent pas.

## Touches par composant

| Composant ou élément | Fichier | Flèches gauche / droite |
|---|---|---|
| Contrôle segmenté, onglets | `cr-segmented.tsx` | logiques |
| Boutons radio | `cr-radio-group.tsx` | logiques |
| Notation | `cr-rating.tsx` | logiques : la flèche gauche augmente en droite à gauche |
| Calendrier (date, plage) | `utils/date.ts` (appelant) | logiques : la flèche gauche va au jour suivant |
| Accordéon | `cr-accordion.tsx` | logiques |
| En-têtes du tableau | `utils/table-keys.ts` (appelant) | logiques : déplacer et redimensionner, la flèche vers la fin du sens de lecture agrandit |
| Barre d'outils | `utils/toolbar.ts` (appelant) | logiques |
| Arborescence | `utils/tree.ts` (appelant) | logiques : la flèche gauche ouvre une branche ou va au premier enfant |
| Suggestion du champ texte | `cr-input.tsx` | logique : la flèche vers la fin du texte accepte |
| Graphique | `cr-chart.tsx` | physiques : l'axe du temps reste de gauche à droite |
| Tiroir déplaçable | `utils/drawer-move.ts` | physiques, déjà justes (pixels d'écran) |
| Grille déplaçable | `utils/grid-keys.ts` (appelant) | physiques : la colonne change de signe en droite à gauche, la grille étant en miroir |

Haut, bas, Début, Fin, Page précédente et Page suivante ne changent jamais (FR-008). Le curseur est natif : vérifié, pas réécrit.

## Icônes

| Icône | Où | En droite à gauche |
|---|---|---|
| Chevron gauche / droite | pagination, calendrier | retournée |
| Chevron droit | séparateur du fil d'Ariane | retournée |
| Chevron gauche / droite | repli de la barre latérale | retournée |
| Chevron droit | branche fermée de l'arborescence (tourné de 90° une fois ouverte) | retournée ; une fois ouverte, elle pointe vers le bas, comme en gauche à droite |
| Flèche de retour (loupe ouverte) | recherche | retournée, dans l'état ouvert seulement |
| Flèche gauche / droite | jeu public, sans autre usage interne | à retourner par l'application ; la doc donne la règle |
| Chevron bas | liste, menu, accordéon, bloc repliable, groupe de la barre latérale | inchangée |
| Flèches haut / bas | chiffre clé, tri, tendance du nombre animé | inchangées |
| Toutes les autres | loupe, coche, croix, étoile… | inchangées |

Une icône retournée porte `data-dir-icon` ; `global/dir-icon.css` la retourne sous `:dir(rtl)`.

## Placement des panneaux

| Placement | Gauche à droite | Droite à gauche |
|---|---|---|
| Liste, menu, fenêtre contextuelle, carte au survol, calendrier | bord gauche de l'ancre | bord droit de l'ancre |
| Menu contextuel au pointeur | s'étend à droite du point | s'étend à gauche du point |
| Infobulle `start` | à gauche | à droite |
| Infobulle `end` | à droite | à gauche |
| Tous | ramenés dans l'écran, avec 4 px de marge | idem, des deux côtés |

## Exceptions au miroir

Elles sont listées à la fois dans `scripts/check-rtl.mjs` (styles) et dans `rtl-mirror.spec.ts` (géométrie), chacune avec sa raison, et documentées (SC-002).

| Exception | Raison |
|---|---|
| Intérieur de `cr-chart` et `cr-sparkline` | l'axe du temps reste de gauche à droite |
| Chiffres de `cr-number` | un nombre se lit de gauche à droite |
| Saisies de date, d'heure, de carte, de code, de quantité | la saisie reste de gauche à droite (R9) |
| Cases du code à usage unique | elles se remplissent de gauche à droite |
| Face dessinée de la carte bancaire | c'est une vraie carte, qui se lit de gauche à droite |
| Bloc de code | le code se lit toujours de gauche à droite |
| Tiroir déplaçable | placé en pixels d'écran |

## Vérification géométrique (R10)

Pour chaque cadre `[data-capture]` de `/captures`, et pour chaque élément de ses shadow DOM, hors exceptions, avec `W` la largeur du cadre :

- **Mesure** : sa boîte `(x, y, w, h)`, relative au cadre.
- **Règle** : en droite à gauche, `x' = W − x − w`, `y' = y`, `w' = w` et `h' = h`, à 1 px près.
- **Rapport** : un écart désigne le cadre, l'élément et son chemin.
