# Research: Lecture de droite à gauche

Les décisions prises avant la conception, à partir du code au 2026-12-10 (après la spec 016). Chaque décision donne ce qui est retenu, pourquoi, et les autres pistes.

## État des lieux, recompté

La spec a été écrite avant les specs 014 à 016. Recompté sur `main` :

- **Styles** : 87 déclarations physiques (gauche, droite) dans 36 fichiers de composants, plus 17 dans 5 fichiers partagés (`global/`). 24 fichiers utilisent déjà des propriétés logiques.
- **Mouvements** : 21 fichiers de style déplacent des éléments par `translate`.
- **Clavier** : 12 endroits lisent les flèches gauche et droite, dont deux venus après la spec, la barre d'outils (`utils/toolbar.ts`) et l'arborescence (`utils/tree.ts`).
- **Positions calculées** : un seul placement pour tous les panneaux (`placeBelowOrAbove`, `utils/listbox.ts`). Le redimensionnement de colonne, la grille déplaçable et le tiroir déplaçable calculent en pixels d'écran.
- **Seul existant** : le tiroir, avec `:dir(rtl)` dans son style, et un `shortcut:` sur son coin de redimensionnement.

## R1. Le sens est lu par le navigateur, jamais déclaré au composant

- **Décision** : aucune propriété `dir` sur les composants. Le style suit le sens hérité (propriétés logiques, `:dir(rtl)`, `:host(:dir(rtl))`). Le code lit `getComputedStyle(el).direction` au moment d'une touche ou d'un placement.
- **Pourquoi** :
  - vérifié dans Chromium 158 : `:dir(rtl)` et `:host(:dir(rtl))` répondent dans un shadow DOM, même imbriqué, quand un ancêtre de l'hôte porte `dir="rtl"` ;
  - le changement de `dir` en cours de route est pris tout de suite par le style, et à la touche suivante par le code (cas limite de la spec) ;
  - le rendu serveur est juste dès le premier affichage : tout passe par le style, rien par le script.
- **Écarté** :
  - une propriété `dir` par composant, contraire à FR-001 ;
  - lire `document.dir`, qui ignore un conteneur de droite à gauche ;
  - un `MutationObserver` sur `dir`, inutile puisque le style suit seul.

## R2. Propriétés logiques dans tous les styles

- **Décision** : `margin-inline-*`, `padding-inline-*`, `inset-inline-*`, `border-inline-*`, `border-start-start-radius` et ses voisines, `text-align: start | end` remplacent leurs équivalents physiques, fichier par fichier.
- **Pourquoi** : en gauche à droite, une propriété logique vaut exactement son équivalent physique. Le rendu ne bouge pas d'un pixel (FR-002, SC-005), et les captures existantes le prouvent.
- **Écarté** : des règles `:dir(rtl)` qui recopient chaque déclaration en miroir, deux fois plus de code à tenir.

## R3. Mouvements horizontaux : un signe, posé par le sens

- **Décision** : chaque composant qui déplace un élément à l'horizontale pose `--_dir: 1`, et `-1` sous `:host(:dir(rtl))`. Ses `translate` et ses `@keyframes` multiplient le déplacement par `var(--_dir)`.
- **Pourquoi** : une seule déclaration par composant, et des animations inchangées en gauche à droite. Une variable se lit dans des `@keyframes`.
- **Écarté** : dupliquer chaque animation en version droite à gauche.

## R4. Clavier : flèches logiques et flèches physiques

- **Décision** : un utilitaire `utils/dir.ts` :
  - `isRtl(el)` lit le sens calculé ;
  - `logicalKey(key, el)` échange `ArrowLeft` et `ArrowRight` quand le sens est de droite à gauche, et rend toute autre touche telle quelle.
- **Flèches logiques** (elles s'échangent, FR-006 et FR-009), appelées avant la logique existante :
  - contrôle segmenté et onglets, boutons radio, notation, calendrier, accordéon ;
  - en-têtes du tableau (déplacement et redimensionnement de colonne) ;
  - barre d'outils et arborescence, venues après la spec, comme le prévoient leurs modèles APG ;
  - acceptation d'une suggestion du champ texte.
- **Flèches physiques** (elles ne s'échangent pas, FR-007) :
  - graphique : son axe du temps reste de gauche à droite ;
  - tiroir déplaçable : il est placé en pixels d'écran, rien à changer ;
  - grille déplaçable : la grille CSS se met en miroir, donc la colonne suivante est à gauche. La flèche gauche y ajoute une colonne en droite à gauche, pour que l'élément aille à gauche de l'écran.
- **Pourquoi** : les fonctions de clavier existantes restent pures et testées telles quelles. Un seul point d'entrée par composant.
- **Écarté** : passer le sens à chaque fonction de clavier, qui toucherait toutes leurs signatures et leurs tests.

## R5. Pointeur : les calculs en pixels

- **Décision** :
  - **redimensionnement de colonne** (`table-pointer.ts`) : en droite à gauche, glisser vers la gauche élargit la colonne ;
  - **grille déplaçable** (`grid-drag.ts`, `grid-layout.ts`) : le décalage horizontal en colonnes change de signe ;
  - **tiroir** : le coin de redimensionnement suit le bord intérieur réel, ce qui retire le `shortcut:` de `cr-drawer.tsx` ;
  - **menu contextuel** : ouvert au pointeur, il s'étend vers la gauche du point en droite à gauche, comme les menus des systèmes.
- **Pourquoi** : FR-005, les éléments suivent le pointeur à l'écran dans les deux sens.

## R6. Icônes directionnelles : retournées par le style

- **Décision** : les icônes qui disent « avant / après » portent `data-dir-icon`. Une règle partagée, `global/dir-icon.css`, les retourne (`scale: -1 1`) sous `:dir(rtl)`. Elle est ajoutée aux `styleUrls` des composants concernés.
  - **Retournées** : chevrons gauche et droite de la pagination et du calendrier, séparateur du fil d'Ariane, chevron de repli de la barre latérale, chevron d'une branche fermée de l'arborescence.
  - **Flèche de retour de la recherche** (US3, scénario 2) : la loupe ouverte devient une flèche vers la gauche, dessinée dans `utils/search-views.tsx` et animée par `search-arrow.css`. Seul l'état ouvert est retourné : la loupe, non directionnelle, ne l'est jamais.
  - **Jeu public** : `iconArrowLeft` et `iconArrowRight` n'ont pas d'autre usage interne. Une application qui les affiche les retourne elle-même, et la doc donne la règle.
  - **Jamais retournées** : chevrons vers le bas, flèches de tri et de tendance, flèches haut et bas du chiffre clé, et toutes les icônes non directionnelles (FR-011).
- **Pourquoi** : le jeu d'icônes public ne change pas. Le retournement se voit dès le rendu serveur.
- **Écarté** : des icônes « début / fin » nouvelles, qui doubleraient les chevrons du jeu public.

## R7. Panneaux et infobulles

- **Décision** :
  - `placeBelowOrAbove` aligne le panneau sur le bord droit de l'ancre quand le panneau est de droite à gauche. Le panneau reste ramené dans l'écran des deux côtés, comme aujourd'hui (FR-012). Listes, menus, fenêtres contextuelles, cartes au survol et calendrier en profitent d'un coup.
  - `global/tooltip.css` : « début » et « fin » passent à `inset-inline-*`, et leur `translate` prend le signe de R3 (FR-013).
- **Pourquoi** : un seul placement, déjà partagé.

## R8. Nombres et dates isolés

- **Décision** :
  - les chiffres animés de `cr-number` sont forcés de gauche à droite (`direction: ltr`). Sinon leurs cases, en `inline-flex`, s'inverseraient ;
  - les nombres, montants, pourcentages et dates affichés au milieu d'un texte sont isolés (`unicode-bidi: isolate`). Cela vaut pour le chiffre clé, la frise, la progression, la pagination, la quantité et les étiquettes du graphique.
- **Pourquoi** : FR-014. Le signe, le pourcentage et l'unité restent dans l'ordre du format français ou anglais.
- **Écarté** : insérer des caractères de contrôle bidirectionnels dans les textes, invisibles et copiés avec le texte.

## R9. Saisies de gauche à droite

- **Décision** :
  - en droite à gauche, les champs de date, d'heure, de carte bancaire, de code à usage unique et de quantité passent en `direction: ltr`, avec `text-align: end` ;
  - les cases du code se remplissent de gauche à droite ;
  - le calendrier, une grille, se met en miroir seul (FR-015).
- **Pourquoi** : l'usage des applications arabes et hébraïques courantes (hypothèse de la spec).

## R10. Vérifier le miroir par la géométrie

- **Décision** : `rtl-mirror.spec.ts` ouvre `/captures` en gauche à droite puis avec `?dir=rtl`.
  - Pour chaque cadre, il relève la boîte de chaque élément de ses shadow DOM, relative au cadre.
  - Il vérifie que `x` en droite à gauche vaut `largeur − x − w` en gauche à droite, à 1 px près.
  - Une liste d'exceptions nommées couvre les chiffres, les saisies de gauche à droite et l'intérieur des graphiques.
- **En plus** :
  - des captures de référence en droite à gauche (thème clair seul : le sens ne dépend pas du thème), relues à l'œil ;
  - un test de clavier par composant de R4 (SC-003) ;
  - axe en droite à gauche dans les deux thèmes (SC-004) ;
  - quatre animations vérifiées par leur point de départ ;
  - les panneaux vérifiés près des deux bords.
- **Pourquoi** : SC-001 compare au miroir « hors textes et chiffres ». Une image retournée ne se compare pas au pixel près, à cause des glyphes. Les boîtes, elles, se comparent exactement et désignent l'élément fautif.
- **Écarté** : une comparaison d'images retournées avec un seuil, qui ne dirait pas quel élément est faux.

## R11. Une règle, vérifiée par un script

- **Décision** :
  - `scripts/check-rtl.mjs` (`pnpm check:rtl`, en CI) échoue sur toute propriété physique gauche ou droite dans les styles de `packages/core/src`. Il passe les fichiers d'une liste d'exceptions, chacune avec sa raison (graphiques, saisies de chiffres) ;
  - la règle entre dans la constitution (contraintes techniques, version 1.1.0), qui sert de critères de revue (FR-019).
- **Pourquoi** : SC-002 devient mesurable, et les composants à venir (carrousel, spec 017) ne peuvent pas l'oublier.
- **Écarté** : une règle de lint CSS ; le dépôt n'a pas de linter CSS, et en ajouter un pour une règle serait plus lourd que quinze lignes de script.

## R12. Langues et textes : rien à faire

- **Décision** : `langOf` rend déjà l'anglais pour toute langue autre que le français. Une page en arabe ou en hébreu reçoit les textes et formats anglais (FR-016).

## R13. Livraison

- **Décision** :
  - **Livraison** : une PR, un changeset `minor` pour `@cristal-ui/core` seul (les enveloppes React ne changent pas), et un commit par histoire.
  - **Doc** : une page « Lecture de droite à gauche » dans la rubrique de démarrage, après « Densité », en français et en anglais (FR-017).
  - **Playground** : `?dir=rtl` sur `/captures` et sur les pages e2e existantes, pas de page nouvelle.
- **Risque de poids** : `cr-date-picker` n'a que 103 octets de marge sous son seuil. L'utilitaire R4 tient en quelques lignes. S'il le dépasse quand même, le seuil est relevé dans la PR, avec la mesure et la raison.
