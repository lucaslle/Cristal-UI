# Research : mode densité

Constat au démarrage du plan (branche principale après les specs 007 et 008) :

- **Hauteurs** : 4 tokens, `--cr-control-xs|s|m|l` (30, 36, 40, 48 px), lus par 80 déclarations dans 38 fichiers.
- **Espacements** : `--cr-spacing-xs|sm|lg|xl|2xl|3xl` (4, 8, 16, 24, 32, 48 px).
- **Variables publiques (spec 007)** : lues avec un repli, jamais définies par le composant, donc réglables depuis un conteneur.
  - Hauteurs : `--cr-field-height` (spec 001, aussi posée par un bloc de champs), `--cr-button-height`.
  - Marges intérieures : `--cr-card-padding`, `--cr-dialog-padding`, `--cr-drawer-padding`, `--cr-popup-padding`, `--cr-alert-padding`, `--cr-field-padding`, `--cr-table-row-padding`.
- **Taille explicite** : celle d'un champ (`size`) pose `--cr-field-height` sur l'hôte, donc elle l'emporte sur l'héritage. Celle d'un bouton pose une variable privée (`--_button-height`), qu'une valeur héritée de `--cr-button-height` masquerait.
- **Tableau** : `density` vaut `normal` par défaut, peut être mémorisé (`storageKey`) et se règle depuis la barre d'outils. La marge des lignes vient de variables privées par densité.
- **Options écrites en dur sur un token** : les menus et listes (`popup.css .item`) à `--cr-control-s`, les options de la palette à `--cr-control-m`, l'accordéon à `--cr-control-l` avec `--cr-spacing-sm` et `--cr-spacing-lg`, la pagination à `--cr-control-s`.
- **Filet** : les 194 captures de la spec 011 au seuil 0. L'audit axe existe dans les suites de chaque composant.

## R1. Comment un conteneur règle la densité

**Decision** : trois classes, `cr-density-compact`, `cr-density-normal` et `cr-density-comfortable`, à poser sur n'importe quel conteneur. Elles sont livrées dans la feuille de tokens (`tokens.css`), donc sans import de plus. Chacune pose les **variables publiques des composants**, qui descendent par héritage jusque dans le shadow DOM :

```css
.cr-density-compact {
  --cr-density: compact;
  --cr-field-height: var(--cr-control-s);
  --cr-button-height: var(--cr-control-s);
  --cr-card-padding: var(--cr-spacing-sm);
  /* … */
}
```

- **Les valeurs viennent des tokens** : une marque qui a changé `--cr-control-s` ou `--cr-spacing-sm` voit ses crans suivre (cas limite).
- **La plus proche l'emporte** (FR-003) : c'est l'héritage CSS.
- **`cr-density-normal`** remet les variables à `initial`. Une variable personnalisée à `initial` est invalide, donc chaque composant reprend son repli, c'est-à-dire sa valeur d'aujourd'hui.
- **Composants ajoutés plus tard** : ils héritent comme les autres (FR-002).
- **Une valeur inconnue** n'a pas de classe : la densité normale s'applique.

**Alternatives considered** :
- **`:host-context(.cr-density-compact)`** : absent de Firefox et de Safari.
- **Une requête de style sur `--cr-density`** (`@container style(…)`) : absente de Firefox.
- **Redéfinir les tokens de base** (`--cr-control-m: var(--cr-control-s)`) : une variable qui en référence une autre de la même famille sur le même élément s'enchaîne (m devient s, puis xs). Le décalage toucherait aussi les composants de visualisation, ce qu'interdit FR-009.
- **Un composant conteneur** : hors du choix de la spec (« sans nouveau composant conteneur »).

## R2. Les crans

**Decision** : un cran est le pas voisin sur l'échelle existante. La plus petite et la plus grande valeur ne sont jamais dépassées.

| Variable | Normal (aujourd'hui) | Compact | Confortable |
|---|---|---|---|
| `--cr-field-height` | m (40) | s (36) | l (48) |
| `--cr-button-height` | m (40) | s (36) | l (48) |
| `--cr-option-height` (nouvelle : menus, listes, options de la liste déroulante, colonnes du tableau) | s (36) | xs (30) | m (40) |
| `--cr-palette-option-height` (nouvelle) | m (40) | s (36) | l (48) |
| `--cr-pagination-height` (nouvelle) | s (36) | xs (30) | m (40) |
| `--cr-accordion-padding` (nouvelle, marge du titre et du contenu) | lg (16) | sm (8) | xl (24) |
| `--cr-card-padding` | lg (16) | sm (8) | xl (24) |
| `--cr-dialog-padding`, `--cr-drawer-padding` | xl (24) | lg (16) | 2xl (32) |
| `--cr-popup-padding` | lg (16) | sm (8) | xl (24) |
| `--cr-alert-padding` | lg (16) | sm (8) | xl (24) |
| `--cr-table-row-padding` (lignes) | 10px | 4px | 16px (les valeurs actuelles du tableau) |

- **Le texte** ne change pas (FR-009).
- **Ne changent pas** : la marge intérieure des champs, les écarts internes (libellé et aide), les composants de visualisation (graphique, mini-graphique, météo, fond animé, nombre animé) et les petits éléments dont la taille est un dessin (poignées, croix d'étiquette, cases du tableau).
- **La recherche** a une hauteur par défaut propre (48 px plus la bordure). En compact, elle prend la hauteur des champs (36), comme quand un bloc fixe `--cr-field-height` aujourd'hui (spec 001).

## R3. Priorité des réglages

**Decision** : taille précisée sur le composant, puis bloc de champs, puis densité, puis valeur par défaut (FR-008).
- **Champs** : `size` pose déjà `--cr-field-height` sur l'hôte, et un bloc qui pose `--cr-field-height` à l'intérieur du conteneur est plus proche. Rien à changer.
- **Boutons** : `size` pose désormais la variable publique `--cr-button-height` sur l'hôte, et plus la privée. Un bouton à taille précisée garde donc sa taille dans un conteneur dense. Une règle de la page sur l'élément l'emporte toujours, comme aujourd'hui.

## R4. Le tableau

**Decision** :
- **`density`** devient optionnel (`undefined` par défaut). La densité effective est, dans l'ordre :
  - la propriété, ou le choix mémorisé de la personne ;
  - celle du conteneur, lue dans `--cr-density` au chargement et quand la densité est demandée ;
  - `normal`.
- **Une densité propre au tableau** pose `--cr-table-row-padding` sur l'hôte, ce qui l'emporte sur le conteneur. Sans elle, la variable du conteneur s'applique.
- **La barre d'outils** affiche la densité effective. Un choix de la personne devient une densité propre, mémorisée comme aujourd'hui (FR-007).
- **Mémorisation** : aujourd'hui, la densité est enregistrée avec toute la disposition, même sans choix. Elle ne l'est plus qu'après un choix. Une disposition déjà enregistrée avec « normal » compte comme « pas de choix ».

**Compatibilité** : un tableau sans `density` s'affiche en normal hors d'un conteneur dense, comme avant. `TableDensity | undefined` élargit le type sans le casser.

## R5. Taille des cibles (WCAG 2.5.8)

**Decision** :
- **Compact** : la plus petite hauteur de contrôle est 30 px, au-dessus du seuil de 24.
- **Petits éléments** : la densité ne réduit pas leur dessin.
- **Vérification** : un test e2e mesure, en compact, chaque élément focalisable ou cliquable des composants de la page « back-office ». Chaque élément doit faire au moins 24 × 24, ou bien un disque de 24 px centré sur lui ne doit toucher aucune autre cible (SC-003).
  - Un manque qui existe déjà en densité normale est noté et corrigé dans le composant : zone cliquable élargie par un pseudo-élément, sans changer le dessin ni le rendu par défaut.

## R6. Contour de focus

**Decision** : un test vérifie, dans les trois densités, que le contour de focus d'une option de liste, d'une ligne de tableau et d'un champ n'est pas rogné : sa boîte, élargie de l'`outline-offset`, reste dans la zone visible de son conteneur. Si c'est rogné en compact, l'`outline-offset` passe en négatif pour ces éléments, comme le font déjà les cellules du tableau.

## R7. Livraison des classes

**Decision** :
- **La source** : `packages/tokens/src/density.css`, écrite à la main.
- **Le build** des tokens l'ajoute à la fin de `build/tokens.css` (format personnalisé de style-dictionary, comme le thème sombre). L'enveloppe React la copie déjà avec les tokens.
- **La page « Thème »** n'est pas changée. Une page « Densité » est créée (FR-013).

## R8. Tests

**Decision** :
- **Captures de la spec 011** sans régénération : sans classe, rien ne change (FR-004, SC-004).
- **Playground** : une page `/densite` avec un écran « back-office » (barre de filtres, tableau, menu, pagination, alerte, carte, accordion) et un formulaire de paiement. Un sélecteur de densité pose la classe sur le conteneur.
- **`density.spec.ts`** :
  - hauteurs et marges en compact et en confortable ;
  - conteneur intérieur en normal ;
  - priorité d'une taille précisée et d'un bloc ;
  - le tableau hérite, puis le choix de la personne l'emporte ;
  - au moins 20 % de lignes et de champs en plus dans la hauteur de la fenêtre (SC-002).
- **`density-a11y.spec.ts`** :
  - taille des cibles en compact ;
  - contour de focus dans les trois densités ;
  - axe dans 3 densités × 2 thèmes (SC-005).
- **Vitest** : la densité effective du tableau (propriété, mémorisée, conteneur, défaut), dans une fonction pure.

## R9. Publication

**Decision** : un changeset `minor` pour `@cristal-ui/tokens` (classes de densité) et `@cristal-ui/core` (variables `--cr-option-height`, `--cr-palette-option-height`, `--cr-pagination-height`, `--cr-accordion-padding` ; densité du tableau héritée ; taille du bouton en variable publique). Aucune rupture.
