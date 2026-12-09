# Data model : composants d'affichage de données

## `cr-stat` (chiffre clé)

| Propriété | Type | Défaut | Règle |
|---|---|---|---|
| `label` | chaîne | — | Ce que mesure la carte, obligatoire ; nomme aussi la courbe ; sans lui, un avertissement s'affiche en console. |
| `value` | nombre | `0` | Passée à `cr-number`, formatée dans la langue de la page, animée à chaque changement. |
| `decimals` | nombre | `0` | Passé à `cr-number`. |
| `unit` | chaîne | — | Affichée après la valeur, séparée par une espace insécable. |
| `animation` | celle de `cr-number` | `'roll'` | Passée à `cr-number`. |
| `change` | nombre | — | Évolution en pour cent (12 pour +12 %). Absente : pas de zone d'évolution. |
| `period` | chaîne | — | Période de comparaison, affichée et annoncée après l'évolution. |
| `inverse` | booléen | `false` | La hausse est défavorable : inverse les couleurs, pas le signe ni la flèche. |
| `values` | nombre[] | `[]` | Série de la courbe (`cr-sparkline`, nommée par `label`). Vide : pas de courbe. |
| `loading` | booléen | `false` | Squelettes à la taille finale, `aria-busy="true"`, « Chargement… » masqué. |
| `error` | chaîne | — | Message affiché à la place de la valeur, de l'évolution et de la courbe ; l'emporte sur `loading`. |

**Sens de l'évolution** (logique pure, `utils/stat.ts`) : `changeTone(change, inverse)` renvoie :
- `'up'` ou `'down'` selon le signe, `'steady'` pour 0 ;
- `'good'` ou `'bad'` selon le signe et `inverse`, `'neutral'` pour 0.

**Textes** : `changeText(change, period, locale)` renvoie :
- l'affichage, par exemple « +12 % » (`Intl.NumberFormat`, `percent`, `signDisplay: 'exceptZero'`) ;
- l'annonce, par exemple « en hausse de 12 % par rapport au mois dernier » ou « stable ».

**Rendu** : une `cr-card` (part `card`) qui contient, dans cet ordre :
- le libellé (part `label`) ;
- la valeur (part `value` : `cr-number` et unité) ;
- l'évolution (part `change` : flèche, texte visible `aria-hidden`, puis phrase masquée) ;
- la courbe (part `sparkline`).

**Variables** :
- `--cr-stat-value-size` (`--cr-font-size-heading-2`) ;
- `--cr-stat-gap` (`--cr-spacing-xs`) ;
- `--cr-stat-sparkline-height` (32px).

## `cr-description-list` et `cr-description-item` (liste libellés/valeurs)

| Élément | Propriété | Type | Règle |
|---|---|---|---|
| `cr-description-item` | `label` | chaîne | Libellé de la paire, rendu en `<dt>` par la liste. |
| `cr-description-item` | contenu | texte ou éléments | La valeur ; un composant y garde son aspect et son comportement. |

**Lecture** (`slotItems`) : à la connexion, puis à chaque changement des enfants ou du contenu, la liste relit ses enfants directs `cr-description-item` et leur donne `slot="item-i"`.

**Rendu** : `<dl part="list">`, puis pour chaque enfant :
- `<dt part="term">` avec son `label` ;
- `<dd part="details">` avec le slot `item-i`.

Un enfant sans élément ni texte affiche à la place un tiret `aria-hidden` et `t().notProvided`, en texte masqué.

**Disposition** : deux colonnes au-delà de 30rem de conteneur, empilée en dessous.

**Variables** :
- `--cr-description-list-gap` (`--cr-spacing-sm`) ;
- `--cr-description-list-term-color` (`--cr-color-text-muted`).

## `cr-tree` et `cr-tree-item` (arborescence)

| Élément | Propriété | Type | Défaut | Règle |
|---|---|---|---|---|
| `cr-tree` | `label` | chaîne | — | Nom de l'arbre (`aria-label`), obligatoire ; sans lui, un avertissement s'affiche en console. |
| `cr-tree` | `selection` | `'single'` \| `'multiple'` | `'single'` | Multiple : cases à cocher, `aria-multiselectable`. |
| `cr-tree` | `value` | chaîne \| chaîne[] | — | Valeur(s) sélectionnée(s). Changée par le code : aucun signal. |
| `cr-tree-item` | `label` | chaîne | — | Libellé du nœud. |
| `cr-tree-item` | `value` | chaîne | — | Valeur renvoyée par `crChange`. |
| `cr-tree-item` | `expanded` | booléen | `false` | Reflété. Branche ouverte. Posé par l'arbre quand la personne l'ouvre ou la ferme. |
| `cr-tree-item` | `disabled` | booléen | `false` | Reflété. Visible, atteint aux flèches, jamais coché ni sélectionné. |

| Événement | Détail | Quand |
|---|---|---|
| `crChange` | chaîne (single) ou chaîne[] (multiple) | À chaque sélection faite par la personne, jamais par le code. |

**Modèle lu** (`readTree`, à partir de `el.children`, sans `:scope`), avec un `TreeNode` par nœud :

```ts
{
  value: string;
  label: string;
  level: number;        // 1, 2, 3…
  parent: number;       // index du parent, -1 à la racine
  children: number[];   // index des enfants
  expanded: boolean;
  disabled: boolean;
}
```

**Nœuds visibles** : `visibleNodes(nodes)` renvoie les nœuds dont tous les parents sont ouverts, dans l'ordre du document. Pour chacun, `aria-setsize` et `aria-posinset` se calculent parmi ses frères.

**Logique pure** (`utils/tree.ts`) :
- `treeKey(key, visible, active, typed)` renvoie l'une de ces actions :
  - `{kind: 'focus', index}` ;
  - `{kind: 'expand', index}` ou `{kind: 'collapse', index}` ;
  - `{kind: 'expandSiblings', index}` ;
  - `{kind: 'type', index, typed}` ;
  - `{kind: 'select', index}`.
- `treeCheck(nodes, checked: Set<string>, value)` renvoie le nouvel ensemble coché :
  - la branche et ses descendants actifs passent tous à l'état inverse ;
  - les branches dont toutes les feuilles actives sont cochées sont ajoutées.
- `checkState(nodes, checked, index)` renvoie `true`, `false` ou `'mixed'`.

**Rendu** :
- un conteneur `role="tree"` (part `tree`) ;
- pour chaque nœud visible, un `role="treeitem"` (part `item`), avec :
  - `aria-level`, `aria-setsize`, `aria-posinset` ;
  - `aria-expanded` sur les branches ;
  - `aria-selected` (single) ou `aria-checked` (multiple) ;
  - `aria-disabled` ;
  - `tabindex` mobile ;
  - un chevron pour les branches, une case dessinée en multiple, puis le libellé ;
- arbre vide : `t().treeEmpty`.

**Variables** :
- `--cr-tree-indent` (`--cr-spacing-lg`) ;
- `--cr-tree-item-height` (`--cr-control-s`).

## `cr-timeline` et `cr-timeline-item` (frise)

| Élément | Propriété | Type | Défaut | Règle |
|---|---|---|---|---|
| `cr-timeline` | `label` | chaîne | — | Nom facultatif de la liste (`aria-label`). |
| `cr-timeline-item` | `date` | chaîne ISO | — | Mise dans `<time datetime>` et formatée dans la langue de la page. |
| `cr-timeline-item` | `dateText` | chaîne | — | Affiché à la place de la date formatée ; `datetime` garde `date`. |
| `cr-timeline-item` | `heading` | chaîne | — | Titre de l'événement. |
| `cr-timeline-item` | `status` | `'neutral'` \| `'info'` \| `'success'` \| `'warning'` \| `'danger'` | `'neutral'` | Reflété. Icône et couleur, sauf `neutral` ; annoncé en texte (`alertPrefix`). |
| `cr-timeline-item` | contenu | texte ou éléments | — | Texte de l'événement. |

**Format** (`utils/timeline.ts`) : `formatEventDate(date, locale)` :
- `AAAA-MM-JJ` donne une date longue, calculée en UTC ;
- une date avec heure donne une date longue avec l'heure, dans le fuseau local ;
- une chaîne illisible est rendue telle quelle.

**Rendu** :
- **Frise** : `<ol part="list">`, puis un `<li>` par enfant avec le slot `item-i` (`slotItems`), et une ligne entre les pastilles ; frise vide : `t().timelineEmpty`.
- **Événement** :
  - pastille (part `marker`) ;
  - `<time part="date">` ;
  - préfixe d'état masqué, puis titre (part `heading`) ;
  - slot du texte (part `body`).

**Variables** :
- `--cr-timeline-line-color` (`--cr-color-border`) ;
- `--cr-timeline-gap` (`--cr-spacing-lg`).

## Partagé

- **`utils/slot-items.ts`** : `slotItems(host, tag)` renvoie les enfants directs du nom de balise donné, et leur donne `slot="item-i"`.
- **`utils/messages-data-{en,fr}.ts`** : les nouveaux textes, étalés dans `en` et `fr`.
  - `notProvided` : « non renseigné » / « not provided ».
  - `treeEmpty` : « Aucun élément » / « No items ».
  - `timelineEmpty` : « Aucun événement » / « No events ».
  - `changeUp(percent, period)` : « en hausse de 12 % par rapport au mois dernier ».
  - `changeDown(percent, period)` : la même phrase, en baisse.
  - `changeSteady(period)` : « stable ».
- **`icons/paths.ts`** : `iconArrowUp`, `iconArrowDown`.
