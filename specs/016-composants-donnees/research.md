# Research: Composants d'affichage de données

Les décisions prises avant la conception, à partir du code existant. Chaque décision donne ce qui est retenu, pourquoi, et les autres pistes.

## R1. Quatre familles de balises, sans paquet nouveau

- **Décision** :
  - `cr-stat` (chiffre clé) ;
  - `cr-description-list` et `cr-description-item` (liste libellés/valeurs) ;
  - `cr-tree` et `cr-tree-item` (arborescence) ;
  - `cr-timeline` et `cr-timeline-item` (frise).
- **Pourquoi** : les noms suivent ceux du HTML (`dl`, liste de descriptions) et des modèles APG (« Tree View »). Les éléments enfants (`-item`) se décrivent dans la page, comme `cr-accordion-item` ou `cr-grid-item`.
- **Écarté** : `cr-kpi` (sigle peu lisible) ; `cr-key-value` (ne dit pas qu'il s'agit d'une liste) ; des tableaux de données passés en propriété (pas de rendu sans script, et pas de composant dans une valeur).

## R2. Livrables séparément : une histoire, un changeset, des fichiers à part

- **Décision** : les quatre composants ne partagent aucun fichier de composant ni de CSS. Chacun a son changeset `minor`, ses tests, sa page de doc et son seuil de poids. Ils ne partagent qu'un petit utilitaire (R4) et les textes intégrés (R11). La spec est livrée dans une seule PR, mais chaque histoire peut être retirée sans toucher aux autres (SC-007).
- **Pourquoi** : c'est le cycle habituel du dépôt (une PR par spec), et la publication passe par changesets, qui regroupe les versions de toute façon.
- **Écarté** : quatre PR. Elles feraient quatre cycles de revue pour des composants indépendants et petits.

## R3. Chiffre clé : assembler `cr-card`, `cr-number` et `cr-sparkline`

- **Décision** : `cr-stat` rend dans son shadow DOM une `cr-card`, avec, dans l'ordre :
  - le libellé ;
  - la valeur (`cr-number`, plus une unité facultative) ;
  - l'évolution ;
  - la courbe (`cr-sparkline`, nommée par le libellé).

  Les composants imbriqués dans un shadow DOM existent déjà : `cr-stepper` rend des `cr-button`.
- **Pourquoi** : la spec le demande (hypothèses), et le formatage, l'animation, « réduire les animations » et le résumé de la courbe s'appliquent sans être refaits (FR-002, FR-005).
- **Unité** : une seule propriété `unit`, affichée après la valeur avec une espace insécable (« 48 230 € », « 12 jours »).
  - Une devise placée avant la valeur (« $48,230 ») n'est pas couverte.
  - C'est noté dans la doc, et laissé à une demande réelle.
- **Écarté** : `Intl.NumberFormat` en mode devise. Il faudrait changer `cr-number`, qui formate chiffre par chiffre pour animer.

## R4. Liste libellés/valeurs et frise : les enfants rangés dans des slots nommés

- **Décision** : comme `cr-breadcrumb`, le parent donne à chaque enfant `slot="item-i"` et rend lui-même la structure native.
  - **Liste libellés/valeurs** : `<dl>`, avec pour chaque enfant un `<dt>` (son `label`) puis un `<dd>` qui contient le slot de l'enfant.
  - **Frise** : `<ol>`, avec un `<li>` qui contient le slot de chaque événement.

  Un utilitaire `slotItems(host, tag)` lit les enfants directs d'un nom de balise, leur donne leur slot et les renvoie. Il est partagé par les deux.
- **Pourquoi** :
  - un `<dt>` ou un `<li>` doit être dans le même arbre que son `<dl>` ou son `<ol>` ;
  - des rôles posés sur les hôtes ne suffisent pas : l'ARIA n'a ni liste ordonnée ni rôle de conteneur pour les paires libellé/valeur (FR-007, US4-4) ;
  - le slot garde chaque valeur dans le DOM léger : un composant placé dedans garde son aspect et son comportement (FR-010).
- **Écarté** : un shadow DOM par enfant, avec `role="term"` et `role="definition"`, qui n'annonce pas de liste ; `shadow: false`, qui obligerait à déplacer le DOM de l'application.

## R5. Arborescence : décrite par des `cr-tree-item` imbriqués, rendue à plat par `cr-tree`

- **Décision** :
  - l'application écrit des `cr-tree-item` imbriqués (`label`, `value`, `expanded`, `disabled`) ;
  - `cr-tree` les lit et rend, dans un seul shadow DOM, la liste à plat des nœuds visibles : `role="tree"`, puis des `role="treeitem"` avec `aria-level`, `aria-setsize` et `aria-posinset` explicites, indentés par niveau ;
  - les `cr-tree-item` ne sont pas rendus (pas de slot) : ce sont des données, comme les `<option>` du menu.
- **Pourquoi** :
  - un seul arbre ARIA, sans frontière de shadow DOM entre `tree`, `treeitem` et `group` ;
  - le nom d'un nœud est son libellé seul, sans le texte de ses enfants ;
  - le focus parcourt un simple tableau des nœuds visibles ;
  - les branches fermées ne sont pas rendues, ce qui garde l'ouverture rapide sur 500 nœuds ;
  - APG autorise la forme à plat si `aria-level`, `aria-setsize` et `aria-posinset` sont fournis (FR-011, FR-012).
- **Source de vérité** : les attributs du DOM léger. Ouvrir une branche pose `expanded` sur son `cr-tree-item`. Un `MutationObserver` (`childList`, `subtree`, attributs `label`, `value`, `expanded`, `disabled`) relit l'arbre. Le rendu serveur montre donc les branches demandées ouvertes (FR-015).
- **Lecture sans `:scope`** : les enfants sont lus par `el.children` filtré sur le nom de balise. Le DOM simulé du rendu serveur de Stencil ne connaît pas `:scope` : un essai de `renderToString` sur `cr-menu` le montre (spec 015).
- **Écarté** :
  - des `<ul>`/`<li>` imbriqués dans le DOM léger : il faudrait en extraire libellé et valeur, et le texte du nœud contiendrait celui des enfants ;
  - un `cr-tree-item` rendu dans son propre shadow DOM : `group` et `treeitem` seraient alors séparés par des hôtes.

## R6. Arborescence : clavier et focus

- **Décision** : `tabindex` mobile sur les `treeitem` du shadow DOM. Un utilitaire pur `treeKey(key, nodes, active, typed)` renvoie l'action à faire :
  - aller au nœud visible suivant ou précédent, au premier ou au dernier ;
  - flèche droite : ouvrir la branche, ou aller au premier enfant si elle est ouverte ;
  - flèche gauche : fermer la branche ouverte, ou aller au parent ;
  - `*` : ouvrir les branches sœurs ;
  - une lettre : chercher le libellé (`matchIndex` et `nextTyped`, comme le menu) ;
  - Entrée ou Espace : sélectionner.

  Les nœuds désactivés sont atteints aux flèches (FR-016). Refermer une branche qui contient le nœud focalisé ramène le focus sur la branche. En arrivant par Tab, le focus va au nœud sélectionné, ou au premier.
- **Pourquoi** : la même forme que `toolbarMove` et `menuKey` (spec 015), testable en Vitest sans navigateur.
- **Écarté** : `aria-activedescendant`. Le `tabindex` mobile est le choix de Cristal partout ailleurs, et suit mieux le défilement.

## R7. Arborescence : sélection simple et multiple

- **Décision** :
  - **Propriétés** : `selection: 'single' | 'multiple'` (single par défaut) et `value` (`string` en simple, `string[]` en multiple), comme `cr-select`.
  - **Simple** : `aria-selected` sur le nœud choisi.
  - **Multiple** : `aria-multiselectable="true"`, et `aria-checked` (`true`, `false`, `mixed`) avec une case dessinée (`iconCheck`, `iconMinus`). Une case `cr-checkbox` imbriquée ajouterait des arrêts de focus.
  - **Calcul des coches** : un utilitaire pur `treeCheck(nodes, checked, value)` coche ou décoche une branche avec ses descendants actifs. L'état d'une branche est calculé sur ses feuilles actives : toutes cochées, aucune, ou `mixed`.
  - **Valeur** : `value` contient les valeurs cochées, branches comprises quand toutes leurs feuilles le sont.
  - **Signal** : `crChange` (chaîne ou tableau) n'est émis qu'à une action de la personne (FR-014).
- **Pourquoi** : APG accepte `aria-checked` sur un `treeitem` pour les arbres à cases. Ce sont les noms et la forme de signal de `cr-select` (spec 001).
- **Écarté** :
  - la participation aux formulaires : la spec ne la demande pas, et `crChange` suffit pour un filtre ;
  - les enfants chargés à la demande : hors périmètre.

## R8. Frise : un événement rend sa date, son titre et son état

- **Décision** :
  - **Élément** : chaque `cr-timeline-item` rend dans son shadow DOM la pastille d'état, `<time datetime>`, le titre, l'état en texte et le slot du texte.
  - **Propriétés** : `date` (ISO), `dateText` (texte affiché à la place) et `heading`. `title` est écarté, car l'attribut HTML afficherait une infobulle.
  - **État** : `status` vaut `neutral` (par défaut), `info`, `success`, `warning` ou `danger`.
  - **Rendu de l'état** : il réutilise `AlertIcon` et `alertPrefix` de l'alerte, annoncé en texte masqué (« Erreur : »). `neutral` n'a ni icône d'état ni préfixe, seulement le point de la ligne.
  - **Format des dates** :
    - une date seule (`2026-12-03`) est lue en UTC et formatée en UTC, pour ne pas changer de jour selon le fuseau ;
    - une date avec heure est formatée avec l'heure, dans le fuseau de la page ;
    - le format est `dateStyle: 'long'` (`timeStyle: 'short'` en plus pour une date avec heure), dans la langue de la page.
  - **Frise** : `cr-timeline` range les événements dans `<ol>` (R4) et dessine la ligne qui les relie.
- **Pourquoi** : FR-017 à FR-019 et US4-4 ; la pastille et l'icône restent avec leur texte. Les états sont ceux de l'alerte et de la pastille (hypothèses de la spec).
- **Écarté** : un titre en `<h3>` imposé, qui casserait la hiérarchie des titres de la page. Le titre est un texte en gras.

## R9. Chiffre clé : évolution et sens favorable

- **Décision** :
  - **Propriétés** : `change` est le pourcentage fourni (12 pour +12 %), `period` le texte de comparaison (« par rapport au mois dernier »), et `inverse` dit que la hausse est défavorable (retours, délais).
  - **Affichage** : flèche, signe et pourcentage (`Intl.NumberFormat`, `style: 'percent'`, `signDisplay: 'exceptZero'`) suivis de la période. Ce bloc est `aria-hidden`.
  - **Annonce** : une phrase masquée la remplace, de la forme « en hausse de 12 % par rapport au mois dernier » (FR-004).
  - **Couleur** : succès ou danger selon le signe et `inverse`, éclaircie ou foncée comme le texte des pastilles (`--cr-text-lightness-min/max`) pour garder le contraste.
  - **Zéro** : « 0 % », sans flèche, couleur du texte secondaire, annoncé « stable ».
  - **Flèches** : `iconArrowUp` et `iconArrowDown` s'ajoutent à `icons/paths.ts` (spec 013), à côté des flèches gauche et droite.
- **Pourquoi** : FR-003, FR-004 et SC-002 ; le signe et la flèche ne changent pas avec `inverse`, seule la couleur change.
- **Écarté** : le calcul de l'évolution à partir de `values` : seule l'application sait à quoi comparer (hypothèses de la spec).

## R10. Chiffre clé : chargement et erreur à taille finale

- **Décision** :
  - **Chargement** : avec `loading`, la valeur, l'évolution et la courbe sont remplacées par des `cr-skeleton` de mêmes hauteurs (taille de la valeur, ligne de l'évolution, hauteur de la courbe), et la carte porte `aria-busy="true"` avec « Chargement… » en texte masqué (`t().loading`).
  - **Erreur** : avec `error` (un texte), le message remplace la valeur, l'évolution et la courbe, avec l'icône d'erreur.
  - **Hauteur** : la carte garde une hauteur minimale égale à celle de l'état prêt. Le test compare la hauteur de la carte en chargement et une fois prête.
- **Pourquoi** : FR-006 et US1-5 : pas de décalage à l'arrivée des données.
- **Écarté** : une propriété `state` à trois valeurs. `loading` et `error` se lisent mieux dans le JSX et suivent `cr-button` (`loading`) et les champs (`error`).

## R11. Textes intégrés : un fichier à part pour les données

- **Décision** :
  - **Nouveaux textes** : « non renseigné », « Aucun élément », « Aucun événement », et la phrase d'évolution (en hausse, en baisse, stable).
  - **Fichiers** : les nouveaux textes vont dans `utils/messages-data-en.ts` et `utils/messages-data-fr.ts`, étalés dans `en` et `fr`. Le type `Messages` reste dérivé de `en`.
  - **Repris** : `alertPrefix` et `loading` existent déjà.
- **Pourquoi** : `messages-en.ts` et `messages-fr.ts` font 195 et 196 lignes, et la limite est de 200 (spec 011).
- **Écarté** : raccourcir les fichiers existants, ce qui toucherait sans raison les textes des autres composants.

## R12. Liste libellés/valeurs : disposition selon la largeur du conteneur

- **Décision** :
  - **Disposition** : l'hôte est un conteneur de requête (`container-type: inline-size`). Au-delà de 30rem, `<dl>` est une grille à deux colonnes (`fit-content(40%)` et `1fr`) ; en dessous, chaque libellé passe au-dessus de sa valeur. Les libellés longs passent à la ligne (`overflow-wrap: anywhere`).
  - **Valeur vide** : un enfant sans élément et sans texte affiche un tiret `aria-hidden` et « non renseigné » en texte masqué.
- **Pourquoi** : FR-008, FR-009, SC-004 ; dans une carte ou un drawer, c'est la largeur du conteneur qui compte (hypothèses de la spec).
- **Seuil** : il est fixe, car une requête de conteneur ne lit pas de variable CSS. Il est documenté.
- **Écarté** : une `media query`, qui ne voit que la largeur de l'écran.

## R13. Démo « carte météo »

- **Décision** : le `<dl>` en style en ligne de `docs/demos/weather-card.tsx` (et de sa version anglaise) passe à `CrDescriptionList` (SC-006). La démo du playground écrit une phrase, pas une liste : elle reste.
