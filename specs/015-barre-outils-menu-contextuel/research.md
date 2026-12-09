# Research : barre d'outils et menu contextuel

Constat au démarrage du plan (branche principale après la spec 014) :

- **`cr-menu`** (176 lignes) :
  - lit ses actions dans les `option` qu'il contient (`readOptions`, `watchOptions`) ;
  - rend un bouton `part="trigger"` et un panneau `PopupPanel` (`popover`, au-dessus de la page) qui contient `role="menu"` et des `role="menuitem"` ;
  - clavier dans le panneau, dans `onMenuKeyDown` : flèches, Début, Fin (`keyMove`), Entrée et Espace, Échap, Tab, et recherche par lettres (`nextTyped`, `matchIndex`) ;
  - `createPopup` (`utils/popup.ts`) ouvre et ferme le panneau, joue les animations et ferme au clic hors de l'hôte (`pointerdown` hors de `composedPath()`) ;
  - `followAnchor` / `placeBelowOrAbove` (`utils/listbox.ts`) placent le panneau sous ou au-dessus d'un élément, en restant dans la fenêtre, et le replacent au défilement. Seul `getBoundingClientRect()` de l'élément est lu ;
  - signal `crSelect`, de détail la valeur de l'action.
- **Parcours aux flèches existant** : `cr-radio-group` et `cr-segmented` gèrent un seul arrêt de Tab (`tabIndex` 0 sur l'option cochée, -1 sur les autres) et les flèches, mais sur leurs propres éléments, dans leur shadow DOM. Rien n'est partagé pour des enfants écrits par l'application.
- **Contrôles candidats d'une barre** : `cr-button`, `cr-icon-button`, `cr-menu` et `cr-select`, tous en `delegatesFocus`. Leur `disabled` est reflété en attribut. `cr-segmented` gère déjà ses flèches gauche et droite (`preventDefault`). `cr-divider` existe (spec 014), avec `orientation="vertical"`.
- **Barres écrites à la main** : `role="toolbar"` dans `docs/demos/icon-button-toggle.tsx` et `docs/demos/en/icon-button-toggle.tsx`, dans `docs/components/home/hero-stage.tsx` et dans `playground/next/app/icon-button-demo.tsx`. Aucune ne gère les flèches.
- **Gestes du menu contextuel** : aucun code n'écoute `contextmenu`, la touche Menu ni Maj+F10.
- **Tests du menu** : `menu.spec.ts` (sur la page d'accueil du playground), `tokens-motion.spec.ts` et `component-variables.spec.ts`. Les captures ouvertes du menu sont dans `overlays.spec.ts`.

## R1. Deux composants : `cr-toolbar` et `cr-context-menu`

**Decision** : deux balises nouvelles. `cr-menu` reste le menu à bouton.

- `cr-toolbar` : groupe nommé de contrôles, enfants directs écrits par l'application.
- `cr-context-menu` : la zone (son contenu) et ses actions (ses `option` enfants directs) dans une seule balise.

**Rationale** : la spec veut les mêmes actions, le même clavier et le même signal que le menu (FR-010). Seule l'ouverture change, et ne pas avoir de bouton fait toute la différence. Un attribut `contextual` sur `cr-menu` mêlerait deux rendus et deux façons de fermer dans un fichier qui fait déjà 176 lignes.

**Alternatives considered** :
- `cr-menu` avec un attribut `for` qui vise la zone par son `id` : le lien par `id` ne traverse pas les shadow DOM, et la zone doit exister avant le menu.
- Un `cr-menu` caché dans le shadow DOM du menu contextuel : il faudrait recopier les `option` dans son DOM léger et relayer `crSelect`.

## R2. Le menu partagé, extrait de `cr-menu`

**Decision** : comme pour le bloc repliable (spec 014), le code commun sort de `cr-menu` sans changer son rendu ni son API.

- `utils/menu-keys.ts` : `menuKey(key, modifiers, items, active, typed)`, logique pure. Elle rend l'effet d'une touche dans le panneau : aller à une action, choisir, fermer en rendant le focus, fermer sans le rendre (Tab), ou chercher par lettres (nouvel état de la recherche). Elle est testée avec Vitest.
- `utils/menu-view.tsx` : `MenuPanel`, le `PopupPanel` qui contient la liste `role="menu"` et ses actions (id, `part="item"`, `aria-disabled`, `data-active`, survol et clic).
- `cr-menu` s'en sert, avec son bouton.
- `cr-context-menu` s'en sert, sans bouton : le menu est nommé par `label` (`aria-label`).

`menu.spec.ts`, `overlays.spec.ts` (menu ouvert) et leurs captures servent de garde-fou, lancés avant et après l'extraction.

**Rationale** : FR-010 et SC-003 demandent un menu qui réagit « exactement comme » celui de Cristal. Partager le code le garantit, alors que recopier les 7 lignes du tableau des touches finirait par les faire diverger.

## R3. Barre d'outils : un seul arrêt de Tab sur des enfants de l'application

**Decision** : un `tabindex` mobile, posé par la barre sur ses enfants directs.

- **Contrôles** : les enfants directs, sauf les séparateurs (`cr-divider` et `[role="separator"]`). Un contrôle est désactivé s'il a l'attribut `disabled` ou `aria-disabled="true"`.
- **Arrêt de Tab** : le contrôle courant n'a pas de `tabindex` posé par la barre ; les autres ont `tabindex="-1"`. Un hôte en `delegatesFocus` avec un `tabindex` négatif sort tout son shadow DOM de la tabulation (règle de navigation séquentielle de HTML : la zone d'un hôte à `tabindex` négatif est sautée). Un `<button>` natif est traité de la même façon.
- **Contrôle courant** : le dernier focalisé, repris de `focusin`. La première fois, ou s'il est retiré ou désactivé, c'est le premier contrôle actif. Sans contrôle actif, aucun arrêt de Tab.
- **Suivi des changements** : `slotchange` pour les ajouts et retraits ; un `MutationObserver` sur les attributs `disabled` et `aria-disabled` des enfants.
- **Flèches** : écoutées sur l'hôte, en bulle, après le contrôle. La barre ne les traite pas :
  - si le contrôle les a déjà traitées (`defaultPrevented`, cas de `cr-segmented`, et du bouton de `cr-menu` pour haut et bas) ;
  - si elles viennent d'un champ de saisie (`input`, `textarea`, `[contenteditable]`) ;
  - si elles viennent d'un panneau ouvert au-dessus de la page (`[popover]` dans le chemin de l'événement) : le menu ouvert dans la barre garde ses flèches.
- **Logique pure** : `utils/toolbar.ts`, `toolbarMove(key, orientation, disabled[], current)`, qui rend l'index suivant (bouclage, Début, Fin) ou `undefined` pour une autre touche. Elle est testée avec Vitest.

**Rationale** : c'est le modèle APG « Toolbar » (FR-002 à FR-005). Les contrôles sont des balises de l'application, glissées dans un slot : la barre ne peut agir que sur leurs attributs, comme le fait déjà l'accordéon pour le focus de ses sections (`items[…].focus()`).

**Alternatives considered** :
- Intercepter Tab dans la barre pour sauter les autres contrôles : il faudrait recalculer l'élément suivant de la page, ce que le navigateur fait mieux.
- `aria-activedescendant` : les contrôles sont dans des shadow DOM différents, que l'attribut ne peut pas viser.

## R4. Barre d'outils : rôle, nom et aspect

**Decision** :
- l'hôte porte `role="toolbar"`, `aria-label` (prop `label`, obligatoire, avec un avertissement en console sans elle) et `aria-orientation` ;
- `orientation` vaut `horizontal` par défaut, ou `vertical` ;
- l'hôte est en `display: flex`, avec `flex-wrap: wrap` en horizontal (FR, cas limite « barre plus large ») et une colonne en vertical ;
- l'écart vaut `var(--cr-toolbar-gap, var(--cr-spacing-xs))`, et le séparateur vertical garde ses propres marges (spec 014).

**Rationale** : le passage à la ligne garde l'ordre du DOM, donc l'ordre du parcours. Le rôle sur l'hôte est rendu par le serveur, comme pour `cr-divider`.

## R5. Menu contextuel : la zone et ses actions

**Decision** : `<cr-context-menu label="Actions de la commande">` contient la zone, et ses actions sont des `option` enfants directs.

- Les actions sont lues par `:scope > option`, pour qu'un `select` de la zone ne donne pas ses options au menu.
- Le slot par défaut affiche la zone. `::slotted(option) { display: none }` cache les actions.
- L'hôte est en `display: block` : c'est la zone.
- Le signal est `crSelect`, de détail `{ value, origin }`, où `origin` est l'élément d'origine (FR-011).

**Rationale** : les actions s'écrivent comme celles du menu (FR-010), et un seul menu sert toute une liste grâce à `origin`.

## R6. Les quatre gestes d'ouverture

**Decision** :

- **Clic droit** (`contextmenu` sur l'hôte) :
  - il ouvre le menu au point du pointeur et annule le menu du navigateur ;
  - il n'agit pas si l'événement vient d'un champ de saisie (FR-009), ni s'il est déjà annulé (`defaultPrevented`), ce qui couvre une zone plus proche dans une zone imbriquée.
- **Touche Menu et Maj+F10** (`keydown` sur l'hôte) :
  - ils ouvrent le menu contre l'élément focalisé, comme `cr-menu` sous son bouton ;
  - Chromium envoie ensuite lui-même un `contextmenu` pour ces touches. Celui qui suit de moins de 500 ms une ouverture au clavier est seulement annulé.
- **Appui long** (`pointerdown` d'un pointeur `touch`) :
  - un minuteur de 500 ms ouvre le menu au point du doigt ;
  - il est annulé par un déplacement de plus de 10 px, par `pointerup` ou par `pointercancel` (le défilement du navigateur envoie `pointercancel`) ;
  - le `click` qui suit l'ouverture est absorbé, pour ne pas activer l'élément ;
  - la sélection en cours est vidée ;
  - `-webkit-touch-callout: none` sur l'hôte retire la bulle du système sur iOS ;
  - le `contextmenu` qu'Android envoie à l'appui long est seulement annulé, comme au clavier.
- **Ctrl+clic sur macOS** : le navigateur envoie déjà un `contextmenu`, rien de plus à faire.

**Point d'ancrage** :
- au pointeur, un rectangle vide au point (`DOMRect(x, y, 0, 0)`) ;
- au clavier, l'élément d'origine.

`placeBelowOrAbove` ne lit que `getBoundingClientRect()` : son type d'ancre devient `{ getBoundingClientRect(): DOMRect }`, sans autre changement. Le menu reste ainsi dans la fenêtre (FR-014).

## R7. Élément d'origine, fermeture et focus

**Decision** :

- **Élément d'origine** : le premier élément du chemin de l'événement (`composedPath()`) qui appartient au DOM léger de la zone. Au pointeur, on remonte au premier focalisable (`tabIndex >= 0`, ou lien, bouton ou champ), s'il y en a un. On obtient ainsi la ligne cliquée, même si le clic tombe sur son texte, et l'hôte de `cr-button` plutôt que le bouton dans son shadow DOM.
- **Après un choix ou Échap**, le focus revient à l'élément d'origine (`origin.focus()`, FR-012) quand il est focalisable.
- **Fermeture sans choix** :
  - **clic ailleurs** : c'est la fermeture de `createPopup`, mais la cible du clic est comparée au panneau et non à l'hôte, sinon un clic dans la zone ne fermerait pas le menu. `createPopup` reçoit donc le panneau comme `host` ;
  - **défilement de la page** : un écouteur `scroll` sur la fenêtre, en capture, posé à l'ouverture. Le défilement de la liste dans son shadow DOM ne lui parvient pas (`scroll` ne sort pas d'un shadow DOM).
- **Zone sans élément focalisable** au premier rendu : un avertissement en console. Le clavier ne peut pas ouvrir le menu, puisque rien n'y a le focus.

**Rationale** : `createPopup` et `followAnchor` restent communs, et seuls l'ancre et la cible du clic extérieur changent.

## R8. Barres écrites à la main

**Decision** : les 4 fichiers de FR-016 passent à `cr-toolbar` (`CrToolbar` en React).
- La page d'accueil de la doc utilise les enveloppes React comme les démos.
- Le playground garde son `data-testid`.
- Aucun test e2e ne vise ces barres aujourd'hui ; la barre du playground est couverte par `toolbar.spec.ts`.

## R9. Tests

**Decision** :
- **Vitest** : `toolbarMove` (bouclage, sens, désactivés, Début et Fin, barre vide) et `menuKey` (les 7 lignes du tableau des touches).
- **Playwright e2e**, sur une page `/outils` du playground :
  - `toolbar.spec.ts` : une barre de 7 contrôles entre deux champs, une barre verticale, une barre toute désactivée et un contrôle ajouté puis retiré ;
  - `context-menu.spec.ts` : une liste de 5 lignes focalisables, 4 actions dont une indisponible, un champ de saisie dans la zone et deux zones imbriquées ;
  - **appui long** : un contexte `hasTouch`, et les événements tactiles envoyés par CDP (`Input.dispatchTouchEvent`) : appui tenu 600 ms, appui bref, et glissement (20 essais pour SC-005) ;
  - **SC-003** : les 7 lignes du tableau des touches, une boucle par geste d'ouverture, avec la même fonction de vérification qu'un menu à bouton ;
  - `tools-a11y.spec.ts` : axe sur les barres horizontale et verticale et sur le menu fermé et ouvert, dans les deux thèmes.
- `menu.spec.ts` est inchangé (SC-006).
- **Captures** : un cadre de barre d'outils, et le menu contextuel ouvert dans `overlays.spec.ts`.
- **Poids** : un seuil par composant.

## R10. Doc

**Decision** : les pages `barre-d-outils` et `menu-contextuel` (`.mdx` et `.fr.mdx`) contiennent :
- un tableau des touches ;
- pour la barre, le conseil de placer en dernier un contrôle qui utilise lui-même les flèches de l'axe (champ, curseur, contrôle segmenté) ;
- pour le menu contextuel, un rappel : ses actions doivent aussi être atteignables autrement, par un bouton ou un menu visible (FR-015).
