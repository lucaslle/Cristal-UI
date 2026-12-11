# Recherche : Composants avancés

Décisions prises avant la conception. Chacune donne le choix, la raison et les autres options regardées.

## R1. Livrer chaque composant seul

- **Décision** :
  - aucun des quatre composants n'importe un autre des quatre ;
  - chacun a son seuil de poids, sa page de démo, ses fichiers de test et son changeset `minor` ;
  - une user story donne un commit, qui touche seulement ses propres fichiers, plus les fichiers partagés en ajout seul : textes, icônes, seuils, enveloppes React, `meta.json`.
- **Raison** :
  - FR-001 et SC-007. Stencil découpe déjà le code par balise : une application qui n'importe pas une balise n'en charge rien (FR-002, SC-006).
  - Une seule PR suit le cycle habituel. Si une version propre est voulue pour un composant, chaque commit peut partir dans sa propre PR sans retouche.
- **Autres options** : quatre specs ou quatre PR imposées. Écartées : le découpage par commit donne la même indépendance sans quadrupler le cycle.

## R2. Carrousel : un défileur natif à accroche

- **Décision** :
  - `cr-carousel` range ses `cr-carousel-item` dans un conteneur `overflow-x: auto` avec `scroll-snap-type: x mandatory`, une diapositive par largeur ;
  - le glissement au toucher (FR-011) et la molette horizontale sont ceux du navigateur ;
  - « précédente » et « suivante » appellent `scrollTo`. La position se lit à `scrollend` : `Math.round(|scrollLeft| / clientWidth)`, valable aussi en droite à gauche, où `scrollLeft` est négatif.
- **Raison** :
  - pas de code de geste ;
  - rendu serveur : le défileur est à 0, donc la première diapositive est visible sans JavaScript (scénario 8) ;
  - la rangée prend la hauteur de la plus haute diapositive (étirement flex), donc la page ne saute pas.
- **Autres options** :
  - des transformations CSS et un suivi du pointeur à la main : plus de code, pas de glissement natif ;
  - `scrollIntoView` : il fait aussi défiler la page verticalement.

## R3. Carrousel : motif APG « Carousel », variante à boutons

- **Décision** :
  - l'hôte a `role="region"`, `aria-roledescription="carrousel"` et `label` ;
  - chaque diapositive a `role="group"`, `aria-roledescription="diapositive"` et le nom « 2 sur 5 », précédé du titre (`label`) s'il existe ;
  - les diapositives cachées reçoivent `inert`, donc leurs liens ne sont pas atteignables (FR-011) ;
  - les indicateurs sont des boutons « Diapositive 3 ». Le courant porte `aria-current="true"` et une forme plus large, en plus de la couleur (scénario 3) ;
  - aux extrémités, sans défilement automatique, « précédente » et « suivante » sont `disabled`.
- **Raison** : le modèle à boutons est le plus simple à comprendre. `inert` règle le focus en une ligne.
- **Autres options** : la variante à onglets (`tablist`) n'a qu'un arrêt de Tab, mais elle oblige à mélanger les rôles `tabpanel` et diapositive. Écartée.

## R4. Carrousel : défilement automatique

- **Décision** :
  - `autoplay` (faux par défaut) et `interval` (5000 ms) ;
  - le bouton pause est le premier élément du carrousel. Il reprend `PauseToggle` (`utils/pause-toggle.tsx`), qui reçoit en plus un libellé : « Arrêter le défilement » ;
  - les états :
    - **survol** : arrêt temporaire, reprise à la sortie ;
    - **focus dans le carrousel** : arrêt qui dure jusqu'à un clic sur le bouton ;
    - **bouton** : pause qui dure jusqu'au clic suivant (FR-010) ;
    - **onglet masqué** (`visibilitychange`) : arrêt temporaire ;
    - **« réduire les animations »** : rien ne démarre, et les passages se font sans animation (`behavior: 'auto'`).
  - la zone des diapositives a `aria-live="off"` pendant la rotation, `polite` sinon : seuls les changements demandés sont annoncés ;
  - après la dernière diapositive, le défilement revient à la première.
- **Raison** : APG, WCAG 2.2.2 ; même règle de démarrage en pause que `cr-weather`. Un état pur (`carouselTick`) se teste en Vitest.

## R5. Panneaux : `cr-panel-group` et `cr-panel`, tailles en pourcentage

- **Décision** :
  - le groupe range ses `cr-panel` par `slotItems` (spec 016) et rend une barre entre deux panneaux ;
  - chaque panneau est enveloppé d'un `div` qui reçoit `flex-basis` en pourcentage dès le rendu, donc les tailles redonnées par l'application s'affichent sans saut au rendu serveur (scénario 5) ;
  - `size`, `min`, `max` sont des pourcentages. Les tailles chargées sont ramenées dans les limites, puis à 100 % au total ;
  - chaque panneau fait défiler son propre contenu : rien ne chevauche quand la fenêtre est étroite ;
  - pour un minimum en pixels, l'application pose `min-inline-size` sur le contenu du panneau : la zone défile alors.
- **Raison** : hypothèse de la spec (tailles en pourcentage). Un pourcentage se rend côté serveur sans mesure.
- **Autres options** :
  - des minimums en pixels, convertis à chaque glissement : plus de code, et rien à mesurer au rendu serveur ;
  - une prop `sizes` (tableau) sur le groupe : un tableau passe mal en attribut HTML.

## R6. Panneaux : la barre suit le motif APG « Window Splitter »

- **Décision** :
  - la barre est un `div` avec `role="separator"`, `tabindex="0"`, `aria-orientation`, et un nom tiré du `label` du panneau contrôlé ;
  - elle porte `aria-controls` vers l'enveloppe de ce panneau et `aria-valuenow/min/max` en pourcentage ;
  - le panneau contrôlé est celui d'avant, sauf si seul celui d'après est repliable (le journal en bas) ;
  - les touches : flèches 1 %, Maj + flèches 10 %, Début et Fin vers les limites, Entrée pour replier ou déplier. Les flèches horizontales passent par `logicalKey` (spec 010) ;
  - le pointeur reprend `followPointer` (`utils/drawer-move.ts`) ; le delta est converti en pourcentage de la zone et inversé en droite à gauche ;
  - zone de saisie : la barre fait 1 px à l'écran, et un pseudo-élément de 24 px l'élargit au pointeur ;
  - `crResize` (detail : la taille de chaque panneau) part à `lostpointercapture` et au relâchement de la touche, jamais pendant le glissement ;
  - un panneau replié vaut 0 % et retrouve sa taille d'avant. `collapsed` est une prop modifiable, ce qui permet aussi à un bouton de l'application de le replier.
- **Raison** : motif connu (FR-003), et les fonctions de déplacement existent déjà. Le calcul des tailles est une fonction pure (`resizeAt`), testée en Vitest.

## R7. Couleur : un champ avec un panneau comme le sélecteur de date

- **Décision** :
  - `cr-color-picker` reprend `fieldProps`, `FieldHeader`, `setFieldValidity` et `createPopup` (`utils/popup.ts`), comme `cr-date-picker` ;
  - le champ texte et un bouton aperçu ouvrent le panneau ;
  - dans le panneau :
    - la **zone de nuances** est un `div` `role="slider"` : `aria-valuenow` donne la saturation, `aria-valuetext` la couleur en mots, sa saturation, sa luminosité et sa valeur hexadécimale ;
    - la **barre de teintes** est un `<input type="range">` natif (0–359), avec `aria-valuetext` ;
    - la **palette** (`swatches`, liste séparée par des virgules) est une rangée de boutons `aria-pressed` nommés par la couleur en mots et en hexadécimal ;
  - la zone garde le sens de gauche à droite en droite à gauche : c'est un dégradé de couleur, pas une mise en page. L'exception est nommée dans `check-rtl.mjs`, comme le graphique.
- **Raison** : un champ texte reste la voie la plus rapide (SC-004). Le natif `<input type="color">` ne permet ni palette, ni contraste, ni style.
- **Autres options** : deux sliders pour la zone. Écartée : la zone est un seul geste au pointeur, et deux arrêts de Tab pour un carré sont déroutants.

## R8. Couleur : conversions et contraste en fonctions pures

- **Décision** : `utils/color.ts` regroupe :
  - `parseHex` : 3 ou 6 chiffres, avec ou sans `#`, toute casse, vers `#rrggbb` ; la transparence est refusée ;
  - `hexToHsv` et `hsvToHex` ;
  - `contrastRatio`, formule WCAG 2 sur les valeurs sRGB ;
  - `colorWords` : teinte en 8 secteurs nommés, plus « clair », « foncé » ou « grisé ».
- **Affichage** : ratio arrondi à une décimale dans la langue (« 4,8:1 »). La conformité AA se juge sur la valeur exacte (≥ 4,5).
- **Annonce** : une région `polite` mise à jour 500 ms après la dernière modification (scénario 5). Une couleur de référence invalide n'affiche rien.
- **Raison** : testable en Vitest sans DOM, même formule que `docs/lib/contrast.ts`, sans canvas.
- **Hors plan** : faire passer le générateur de thème de la doc sur ce champ ; ce sera une modification de la doc seule, plus tard.

## R9. Éditeur : moteur maison sur `contenteditable` et `execCommand`

- **Décision** :
  - une zone `contenteditable` dans le shadow DOM ;
  - les formats passent par `document.execCommand` (`bold`, `italic`, `insertUnorderedList`, `insertOrderedList`, `createLink`, `unlink`), avec `defaultParagraphSeparator` réglé sur `p` et `styleWithCSS` désactivé ;
  - le navigateur gère alors l'annulation et le rétablissement (FR-026), et Entrée dans une liste (scénario 2) ;
  - l'état des boutons se lit par `queryCommandState` à `selectionchange`.
- **Raison** :
  - principe III : quelques Ko de code maison, contre plusieurs dizaines de Ko pour ProseMirror, Tiptap ou Lexical avec leurs greffons de liste et de lien ;
  - le périmètre est volontairement réduit à six formats.
- **Risques** :
  - `execCommand` est déclaré obsolète, sans remplaçant, mais il est présent partout ;
  - la sélection dans un shadow DOM diffère selon le navigateur (`shadowRoot.getSelection` dans Chromium, `getComposedRanges` dans Safari). Seul Chromium est testé.
  - Si Firefox ou Safari échouent, la zone passera dans le DOM léger de l'hôte. Voir le plan, « Risques ».

## R10. Éditeur : nettoyage par liste blanche

- **Décision** : `cleanHtml(html)` lit le HTML dans un `<template>`, qui n'exécute rien, puis reconstruit l'arbre :
  - **gardés** : `p`, `br`, `strong`, `em`, `ul`, `ol`, `li`, et `a` avec `href` seulement ;
  - **convertis** : `b` en `strong`, `i` en `em`, `div` en `p` ;
  - **retirés avec tout leur contenu** : `script`, `style`, `template`, `iframe`, `object` ;
  - **toute autre balise** est retirée, son texte gardé ;
  - **attributs** : tous retirés, sauf `href` s'il passe `safeHref` ;
  - **vide** : la sortie vide, ou faite seulement d'espaces et de paragraphes vides, donne `''`.
- **Liens** : `safeHref` accepte `http`, `https`, `mailto`, `tel` et les adresses relatives. Tout autre protocole est refusé : `javascript:`, `data:`, avec ou sans espaces ou majuscules (FR-024).
- **Où il sert** :
  - à la valeur donnée par l'application, avant affichage ;
  - au collage, qui passe ensuite par `insertHTML` et reste annulable ;
  - à chaque valeur émise.
- **Raison** : FR-023, SC-005, cas limites. La valeur reste à nettoyer côté serveur par l'application ; la doc le dit.
- **Tests** : dans le navigateur, avec Playwright. Vitest tourne sans DOM, et une analyse HTML maison serait moins sûre que celle du navigateur. Un corpus de collages (Word, Google Docs, page web) et d'attaques connues est passé à `cleanHtml`.

## R11. Éditeur : barre d'outils et lien

- **Décision** :
  - la barre est un `cr-toolbar` (spec 015) dans le shadow DOM. Ses boutons « Gras », « Italique », « Liste à puces », « Liste numérotée » et « Lien » portent `aria-pressed` ;
  - Ctrl/Cmd+B, I, K sont interceptés sur la zone, et les listes s'obtiennent par Ctrl/Cmd+Maj+8 et +7 ;
  - « Lien » ouvre un petit formulaire sous la barre : adresse, « Appliquer » et, sur un lien existant, « Retirer le lien » ;
  - une adresse refusée affiche son message dans la langue de la page.
- **Raison** : le motif de barre d'outils est acquis (FR-025). Une boîte `prompt()` ne se met pas en forme et ne se traduit pas.

## R12. Rendu serveur

- **Décision** :
  - le carrousel, les panneaux et l'éditeur se rendent entièrement au rendu serveur (`@cristal-ui/react/ssr`) : diapositive 1, tailles, contenu nettoyé ;
  - la page `/avances/serveur` du playground est testée JavaScript coupé ;
  - le DOM simulé de Stencil sait analyser `innerHTML`. `cleanHtml` y est vérifié dès le socle ; s'il échoue, le contenu serveur est la valeur affichée telle quelle dans un conteneur sans script, puis nettoyée au chargement.
- **Raison** : FR-004. Le DOM simulé refuse `:scope` (spec 016), donc les enfants se lisent par `children`.

## R13. Textes intégrés

- **Décision** : `messages-advanced-{fr,en}.ts`, lus par `tAdvanced`, sur le modèle de `messages-data-*` et `tData`.
- **Raison** : fichiers de moins de 200 lignes ; FR-005.

## R14. Icônes

- **Décision** : six tracés ajoutés à `icons/paths.ts`, dans le style du jeu (24 × 24, trait 2) : `iconPause`, `iconPlay`, `iconBold`, `iconItalic`, `iconList`, `iconListOrdered`.
- **Réutilisés** : `iconChevronLeft` et `iconChevronRight` (avec `data-dir-icon`), et `iconLink`.
- **Raison** : principe III, spec 013. `icons.test.ts` les contrôle déjà.
