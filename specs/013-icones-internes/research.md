# Research : icônes internes tirées du jeu d'icônes

Constat au démarrage du plan (branche principale après la spec 009, PR #52 fusionnée) :

- **Le jeu** : `packages/core/src/icons/paths.ts`, 39 icônes, une exportation par icône (`iconClose = ['M6 6l12 12', 'M18 6L6 18']`), réexportées par `src/index.ts`. `define.ts` déclare les éléments `cr-icon-*`. `packages/react/src/icons.tsx` a un composant par icône (vérifié par `test/icons.test.ts`). L'autocomplétion (`scripts/editor-data.ts`) lit les `export const icon…` de `paths.ts`.
- **Les composants** : 49 dessins SVG dans 37 fichiers, plus le séparateur du fil d'Ariane en CSS. Le décompte de la spec est juste (voir [data-model.md](data-model.md)).
- **Le poids** : `scripts/sizes.mjs` compresse à part chaque fichier de `dist/components` qu'un composant importe, puis additionne. Un module partagé de plus coûte donc son propre en-tête de compression à chaque composant qui l'importe.
- **Filet** : les 194 captures de la spec 011, au seuil 0.

## R1. Comment un composant prend un tracé du jeu sans prendre de poids

**Decision** : le composant importe le tracé depuis `icons/paths` comme n'importe quel module, et une **transformation au build** remplace l'import par sa valeur. Le fichier publié contient le tracé en dur, comme aujourd'hui ; la source n'en a qu'une copie, dans le jeu.

- `packages/core/scripts/inline-icons.ts` : une extension Rollup (environ 15 lignes) branchée par `rollupPlugins.before` dans `stencil.config.ts`. Elle s'applique aux trois sorties (composants, chargement différé, rendu serveur).
- Elle remplace `iconX.join('')` par la chaîne jointe, puis chaque `iconX` restant par le tableau, et retire l'import. Terser ne replie pas toujours `.join('')` tout seul (mesuré : replié dans l'étiquette, pas dans la modale).
- Les tests Vitest et tout outil qui lit les sources sans le build voient un import ordinaire : le comportement est le même, seule la taille change.

Mesures, la croix migrée à ses quatre endroits (modale, tiroir et palette par `overlay.tsx`, alerte, tuile de grille, étiquettes) :

| Approche | `sizes.mjs` (par fichier) | Un seul bundle par composant |
|---|---|---|
| Fonction `Icon` partagée + tracé partagé | + 185 à + 207 octets | + 86 à + 121 |
| Tracé partagé, `<svg>` gardé dans chaque composant | + 68 à + 76 | + 23 à + 35 |
| **Tracé remplacé au build** | **− 5 à + 11** (bruit des noms de fichiers) | **− 9 à + 10** |

Avec `.join('')` remplacé aussi, la modale retrouve octet pour octet son fichier d'aujourd'hui.

**Alternatives considered** :
- **Fonction `Icon` partagée** (`<Icon d={iconClose} size={14} />`) : la plus lisible, mais elle crée un module partagé et son code ; viole FR-013 sur chaque composant qui l'utilise.
- **Tracé partagé sans transformation** : chaque icône utilisée par plusieurs composants devient un petit fichier partagé ; viole FR-013 de 25 à 75 octets par composant.
- **Un fichier par icône** : même coût que le précédent, et 18 fichiers de plus.
- **Assouplir FR-013** (le total baisse, chaque composant reste sous son seuil) : possible, mais la spec demande « sans augmenter le poids », et la transformation coûte 15 lignes.

## R2. Ce qui vient du jeu, ce qui reste au composant

**Decision** : le jeu donne la **forme** (le tracé). Le composant garde son `<svg>` et ses **réglages de rendu** : taille, épaisseur, jointures, classe, zone stylable, `aria-hidden`. C'est l'hypothèse de la spec (« la forme vient toujours du jeu ; la taille et l'épaisseur restent réglées par chaque composant »).

- **US1** : seul l'attribut `d` change, et le tracé joint est la même chaîne qu'aujourd'hui (croix, chevrons, coches). Les captures doivent rester identiques (SC-003).
- **Jointures** : les chevrons bas et les coches des listes et des étapes sont dessinés aujourd'hui sans `stroke-linejoin="round"`, alors que les `cr-icon-*` l'ont. On garde la jointure d'aujourd'hui en US1 : l'ajouter arrondirait la pointe et changerait des pixels, contre SC-003. Les icônes de l'US2, qui changent de toute façon, prennent les réglages du jeu (jointures rondes).
- **Un seul `<path>`** : le tracé est joint en un seul chemin (`iconClose.join('')`), comme aujourd'hui. Deux chemins superposés doublent l'anticrénelage au croisement de la croix.
- **Exception, l'alerte** : chaque tracé garde son propre `<path pathLength="1">`, pour l'animation qui dessine le contour puis le signe (R4).

**Alternatives considered** : prendre aussi les réglages du jeu en US1 (jointures rondes partout) : un seul rendu dans toute la librairie, mais 8 captures changent pour un arrondi de pointe à peine visible, ce qui contredit SC-003. Écarté : le mainteneur garde les pointes d'aujourd'hui.

## R3. L'horloge et les tracés en arc

**Decision** : `iconClock` dessine son cercle en deux arcs (`circle()` dans `paths.ts`), la recherche récente avec `<circle r="9">`. La géométrie est identique ; si une capture montre un pixel de différence, l'horloge passe dans la liste des harmonisations du changeset.

## R4. Les pictogrammes de l'alerte

**Decision** : `info`, `success`, `warning`, `danger` prennent `iconInfo`, `iconSuccess`, `iconWarning`, `iconError`. Un `<path pathLength="1">` par tracé (`iconInfo.map(…)`). Le CSS d'animation passe de `:last-child` (le signe) à `:not(:first-child)` (tous les tracés après le contour) : contour d'abord, puis le signe, comme aujourd'hui (FR-007). Le repli « moins d'animations » est inchangé.

- Écart visible : le cercle passe d'un rayon de 10 à 9, le point et la barre du signe changent de longueur. À lister dans le changeset.

## R5. Le séparateur du fil d'Ariane

**Decision** : le pseudo-élément CSS (carré de 6 px à deux bordures, tourné de 45°) devient un `<svg class="separator" aria-hidden="true">` avec `iconChevronRight`, devant le contenu de chaque élément de liste sauf le premier, comme le sélecteur `li + li` d'aujourd'hui.

- Taille et épaisseur visibles proches d'aujourd'hui (environ 8 px de large, trait d'environ 1,5 px), réglées en comparant les captures.
- Couleur : `currentColor` sur `--cr-color-text-muted` ; en mode contraste élevé, le trait suit la couleur du texte forcée, la règle `forced-colors` sur la bordure disparaît.
- Poids : le JSX ajouté est compensé en partie par le CSS retiré. À mesurer ; c'est le composant le plus exposé à FR-013 (voir Risques du plan).

## R6. La poignée de déplacement (US3)

**Decision** : `iconGrip` est ajoutée au jeu : six points (`dot()`), colonnes 9 et 15, lignes 6, 12 et 18. Le tiroir (20 px) et la tuile de grille (16 px) l'affichent avec les réglages du jeu.

- Elle suit le jeu partout : élément `cr-icon-grip`, composant React `CrIconGrip`, autocomplétion, page « Icônes » (« 40 icônes »).
- Écart visible : les points sont dessinés par le trait (rayon visible 2 sur la grille de 24), contre des disques pleins de rayon 1,5 (tiroir) et 1,6 (tuile). Les deux poignées deviennent identiques.

## R7. Garder la source unique

**Decision** : un test Vitest (`icons.test.ts`) parcourt `src/` hors `icons/` et échoue si un tracé du jeu y est écrit en dur (SC-001). Les tracés trop courts pour être propres à une icône (moins de 10 caractères, comme `M5 12h14`) sont ignorés pour éviter les faux positifs. Un second test vérifie la transformation de R1 sur un extrait de code.

## R8. Ce qui reste dans les composants

**Decision** : les 8 pictogrammes sans équivalent et les 17 dessins qui ne sont pas des icônes restent où ils sont (FR-004). La liste, avec la raison, est dans [data-model.md](data-model.md).
