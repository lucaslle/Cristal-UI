# Data model : barre d'outils et menu contextuel

## `cr-toolbar`

| Propriété | Type | Défaut | Règle |
|---|---|---|---|
| `label` | chaîne | — | Nom de la barre (`aria-label`), obligatoire ; avertissement en console sans lui. |
| `orientation` | `'horizontal'` \| `'vertical'` | `'horizontal'` | Reflété ; donne `aria-orientation` et l'axe des flèches. |

Rendu : hôte `role="toolbar"`, `aria-label`, `aria-orientation` ; slot par défaut.

Contrôles : enfants directs, sauf `cr-divider` et `[role="separator"]`. Désactivé : attribut `disabled` ou `aria-disabled="true"`.

État interne : `current`, index du contrôle qui porte l'arrêt de Tab.

| Événement | Effet |
|---|---|
| premier rendu, `slotchange`, `disabled` changé | `current` reste s'il est toujours actif, sinon premier contrôle actif ; `tabindex="-1"` sur les autres ; aucun arrêt sans contrôle actif |
| `focusin` sur un contrôle | il devient `current` |
| flèche de l'axe, Début, Fin (non traitée par le contrôle, hors champ et hors panneau ouvert) | `toolbarMove` → `focus()` du contrôle visé, qui devient `current` |

Logique pure (`utils/toolbar.ts`) : `toolbarMove(key, orientation, disabled: boolean[], current)` → index suivant ou `undefined`.
- Horizontal : `ArrowRight` +1, `ArrowLeft` -1 ; vertical : `ArrowDown` +1, `ArrowUp` -1.
- Bouclage aux extrémités, désactivés sautés ; `Home` / `End` : premier / dernier actif.
- Aucun contrôle actif → `undefined`.

Variable : `--cr-toolbar-gap` (`--cr-spacing-xs`).

## `cr-context-menu`

| Membre | Type | Défaut | Règle |
|---|---|---|---|
| `label` | chaîne | — | Nom du menu (`aria-label` de `role="menu"`), obligatoire. |
| `animation` | `PopupAnimation` | `'fade'` | Comme `cr-menu`. |
| `crSelect` | événement `{ value: string; origin: HTMLElement }` | — | Action choisie et élément d'origine. |

Actions : `option` enfants directs (`value`, texte, `disabled`), lues comme dans `cr-menu`.

Slots : défaut (la zone ; les `option` y sont cachées). Zones : `menu`, `item` (comme `cr-menu`). États : `open`.

| De | Événement | Vers | Effet |
|---|---|---|---|
| fermé | `contextmenu` hors champ de saisie, non annulé | ouvert au point | `preventDefault`, focus sur la première action |
| fermé | `ContextMenu` ou Maj+F10 sur un élément de la zone | ouvert contre l'élément | idem ; le `contextmenu` qui suit (< 500 ms) est seulement annulé |
| fermé | `touch` tenu 500 ms, moins de 10 px de déplacement | ouvert au point | `click` suivant absorbé, sélection vidée |
| ouvert | touches du menu (`menuKey`) | — | comme `cr-menu` |
| ouvert | Entrée, Espace ou clic sur une action active | fermé | `crSelect({ value, origin })`, focus à `origin` |
| ouvert | Échap | fermé | focus à `origin` |
| ouvert | Tab | fermé | focus suit Tab |
| ouvert | clic hors du panneau, défilement de la page | fermé | aucun choix, focus inchangé |

Élément d'origine : premier élément de `composedPath()` dans le DOM léger de la zone ; au pointeur, son premier ancêtre focalisable dans la zone s'il y en a un.

## Menu partagé (`utils/menu-keys.ts`, `utils/menu-view.tsx`)

`menuKey(key, modifiers, items, active, typed)` → une des actions :
- `{ move: index }` : flèches, Début, Fin, ou lettre trouvée (avec le nouvel état `typed`) ;
- `{ pick: true }` : Entrée, Espace ;
- `{ close: 'focus' }` : Échap ;
- `{ close: 'tab' }` : Tab ;
- `undefined` : autre touche, ou lettre avec Ctrl, Cmd ou Alt.

`MenuPanel` : `PopupPanel` (`part="menu"`) > `role="menu"` (nommé par `aria-labelledby` ou `aria-label`) > actions `role="menuitem"` (`id="item-<i>"`, `part="item"`, `tabindex="-1"`, `aria-disabled`, `data-active`).
