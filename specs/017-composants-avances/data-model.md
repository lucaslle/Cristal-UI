# Modèle de données : Composants avancés

L'API de chaque balise, puis la logique pure testée en Vitest. Les noms de props suivent ceux des composants existants.

## `cr-carousel` (US1)

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | — | Nom du carrousel, obligatoire (« Photos du produit »). |
| `indicators` | `boolean` | `false` | Affiche les indicateurs de position. |
| `autoplay` | `boolean` | `false` | Défilement automatique (R4). |
| `interval` | `number` | `5000` | Délai entre deux diapositives, en ms. |
| `index` | `number` (modifiable) | `0` | Diapositive affichée, à partir de 0. |

- **Événement** : `crChange`, detail = nouvel `index`. Émis à chaque changement venu de la personne ou du défilement automatique, jamais quand le code modifie `index`.
- **Parts** : `viewport`, `slide`, `controls`, `previous`, `next`, `indicators`, `indicator`, `pause`.
- **Variables CSS** : `--cr-carousel-gap`, `--cr-carousel-indicator-size`.
- **États internes** :
  - `stopped` (`'none' | 'hover' | 'hidden' | 'focus' | 'user'`) : seul `none` laisse tourner ;
  - `hover` et `hidden` repartent seuls ; `focus` et `user` attendent le bouton.

### `cr-carousel-item`

| Prop | Type | Rôle |
|---|---|---|
| `label` | `string?` | Titre de la diapositive, annoncé avant sa position. |

Une diapositive est du contenu seul : le carrousel lui pose `role`, `aria-roledescription`, `aria-label`, `slot` et `inert`.

## `cr-panel-group` et `cr-panel` (US2)

| Prop du groupe | Type | Défaut | Rôle |
|---|---|---|---|
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Panneaux côte à côte ou l'un au-dessus de l'autre. |

| Prop du panneau | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | — | Nom du panneau, repris par la barre qui le contrôle. |
| `size` | `number?` | part égale du reste | Taille de départ, en %. |
| `min` | `number` | `0` | Taille minimale, en %. |
| `max` | `number` | `100` | Taille maximale, en %. |
| `collapsible` | `boolean` | `false` | Le panneau peut se replier. |
| `collapsed` | `boolean` (modifiable, reflété) | `false` | Panneau replié. |

- **Événement** : `crResize` sur le groupe, detail = `number[]`, la taille de chaque panneau dans l'ordre. Émis à la fin d'un glissement, au relâchement d'une touche, et au repli ou au dépli.
- **Parts** : `panel`, `separator`.
- **Variables CSS** : `--cr-panel-separator-size` (1px), `--cr-panel-separator-color`.
- **Barre** : `role="separator"`, `aria-orientation` inverse du groupe, `aria-valuenow`, `aria-valuemin` et `aria-valuemax` du panneau contrôlé, `aria-controls`.

## `cr-color-picker` (US3)

Les réglages communs des champs (`fieldProps`) : `name`, `hint`, `error`, `required`, `disabled`, `readonly`, `size`, `errorAnimation`.

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | — | Libellé, obligatoire. |
| `value` | `string` (modifiable) | `''` | `#rrggbb` en minuscules, ou vide. |
| `swatches` | `string?` | — | Couleurs proposées, séparées par des virgules ; les invalides sont ignorées. |
| `contrastWith` | `string?` | — | Couleur de référence du contraste ; invalide, rien n'est affiché. |

- **Événements** :
  - `crInput` : à chaque mouvement dans le panneau ;
  - `crChange` : valeur validée (choix dans la palette, fin du glissement, Entrée ou sortie du champ texte).
  - Le detail est la valeur hexadécimale. Une valeur posée par le code n'émet rien.
- **Parts** : `label`, `control`, `button`, `panel`, `area`, `hue`, `swatch`, `contrast`, `hint`, `error`.
- **Variables CSS** : `--cr-color-picker-area-size`.
- **Validation** :
  - texte invalide quand on quitte le champ : `error` interne « Couleur hexadécimale attendue, par exemple #0f766e », et la valeur précédente est gardée ;
  - `required` vide : `valueMissing`.

## `cr-rich-text` (US4)

Les réglages communs des champs (`fieldProps`).

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | — | Libellé, obligatoire. |
| `value` | `string` (modifiable) | `''` | HTML limité aux formats permis ; nettoyé à l'entrée. |

- **Événements** : `crInput` à chaque modification, `crChange` à la sortie du champ si la valeur a changé ; le detail est le HTML nettoyé.
- **Parts** : `label`, `toolbar`, `control`, `link-form`, `hint`, `error`.
- **Variables CSS** : `--cr-rich-text-min-height`, `--cr-rich-text-max-height`.
- **Validation** : `required` et valeur vide (R10) donnent `valueMissing`.

## Logique pure (`utils/`, Vitest)

| Fonction | Fichier | Entrée → sortie |
|---|---|---|
| `carouselStep(index, count, step, loop)` | `carousel.ts` | Index voisin ; reste au bord sans `loop`, revient au début avec. |
| `slideLabel(position, count, title, m)` | `carousel.ts` | « Titre, 2 sur 5 » ou « 2 sur 5 ». |
| `canRun(stopped, reduced, autoplay, count)` | `carousel.ts` | Vrai seulement si `autoplay`, sans arrêt, sans « réduire les animations » et avec 2 diapositives ou plus. |
| `initialSizes(panels)` | `panels.ts` | Tailles de départ dans les limites, total à 100. |
| `resizeAt(sizes, limits, boundary, delta)` | `panels.ts` | Déplace la frontière `boundary` de `delta` % ; les deux voisins restent dans leurs limites. |
| `toggleAt(sizes, limits, index, previous)` | `panels.ts` | Replie à 0 et donne la place au voisin, ou rend `previous`. |
| `panelKey(key, shift, value, min, max)` | `panels.ts` | Nouvelle taille pour une touche, ou `undefined`. |
| `parseHex(text)` | `color.ts` | `#rrggbb` ou `undefined`. |
| `hexToHsv(hex)` / `hsvToHex(h, s, v)` | `color.ts` | Aller et retour sans perte au chiffre près. |
| `contrastRatio(a, b)` | `color.ts` | Ratio WCAG, de 1 à 21. |
| `colorWords(hex, m)` | `color.ts` | « cyan foncé » (8 teintes nommées). |
| `areaKey(key, shift, s, v)` | `color.ts` | Saturation et luminosité après une flèche (1, ou 10 avec Maj). |
| `safeHref(href)` | `rich-text.ts` | Adresse acceptée, ou `undefined`. |
| `isEmptyHtml(html)` | `rich-text.ts` | Vrai pour des paragraphes vides ou des espaces seuls. |

`cleanHtml` (R10) demande un DOM : il vit dans `rich-text-clean.ts` et se teste dans le navigateur.

## Relations

- `cr-carousel` contient 1 à n `cr-carousel-item`. Un autre enfant est ignoré, avec un avertissement en console.
- `cr-panel-group` contient 2 à n `cr-panel`. Un `cr-panel` peut contenir un `cr-panel-group` ; chaque groupe ne gère que ses enfants directs.
- `cr-color-picker` et `cr-rich-text` sont des champs associés au formulaire (`formAssociated`) et s'utilisent dans `cr-field` et `cr-fieldset`, comme les autres champs.
- `cr-rich-text` utilise `cr-toolbar`. `cr-carousel` utilise `PauseToggle`. Aucun des quatre n'utilise les trois autres.
