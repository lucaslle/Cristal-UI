# Data model : navigation d'application

## Rubrique

Un `<a href>` enfant de `cr-sidebar` ou de `cr-sidebar-group`, écrit par l'application.

| Champ | Où | Règle |
|---|---|---|
| Libellé | texte du lien | obligatoire ; passe à la ligne dépliée, entier dans l'infobulle repliée |
| Destination | `href` | obligatoire (vrai lien, FR-002) |
| Icône | premier enfant du lien (`cr-icon-*`, `CrIcon*`, `svg`) | facultative ; sans elle, initiale du libellé en barre repliée |
| Page courante | `aria-current="page"` | une seule ; les suivantes sont retirées avec un avertissement |

## Groupe : `cr-sidebar-group`

| Propriété, slot | Type | Défaut | Règle |
|---|---|---|---|
| `label` | string | obligatoire | texte de l'en-tête |
| `open` | boolean, reflété, modifiable | `false` | `true` au chargement s'il contient la page courante |
| slot `icon` | élément | — | icône de l'en-tête, seule visible en barre repliée |
| slot par défaut | `<a>` | — | les sous-rubriques ; un seul niveau |

**États** : fermé → ouvert (bouton, Entrée, Espace) → fermé. En barre repliée : fermé → panneau flottant ouvert → fermé (Échap, clic dehors, choix d'un lien), focus rendu à l'en-tête.

## Barre latérale : `cr-sidebar`

| Propriété | Type | Défaut | Règle |
|---|---|---|---|
| `label` | string | « Navigation principale » / « Main navigation » | nom du bloc de navigation (FR-003) |
| `breakpoint` | number (px) | 768 | sous cette largeur d'écran : panneau |
| `collapsed` | boolean, reflété, modifiable | `false` | sans effet sous le seuil |
| `open` | boolean, reflété, modifiable | `false` | panneau ouvert, sous le seuil seulement |
| `toggle()` | méthode | — | ouvre ou ferme le panneau |
| `crCollapse` | événement, detail boolean | — | à chaque changement de `collapsed` |
| `crClose` | événement | — | à chaque fermeture du panneau |

**Modes** :

| Mode | Condition | `<dialog>` | Place dans la page |
|---|---|---|---|
| Dépliée | écran ≥ seuil, `collapsed` faux | ouvert, non modal | largeur de la barre (`--cr-sidebar-width`, 240 px) |
| Repliée | écran ≥ seuil, `collapsed` vrai | ouvert, non modal | largeur d'une icône (`--cr-sidebar-collapsed-width`, 56 px) |
| Masquée | écran < seuil, `open` faux | fermé | aucune |
| Panneau | écran < seuil, `open` vrai | modal (`showModal`) | aucune (au-dessus de la page) |

Transitions : passage du seuil vers le haut en mode panneau → fermeture (`crClose`) puis dépliée ou repliée ; choix d'un lien en mode panneau → fermeture.

## Barre du haut : `cr-topbar`

| Propriété, slot | Type | Défaut | Règle |
|---|---|---|---|
| slot par défaut | titre, logo | — | tronqué avec points de suspension |
| slot `actions` | boutons, bouton-icône, bascule de thème, menu | — | après le titre |
| slot `user` | `cr-menu` de compte | — | à la fin |
| `sidebar` | string (id) | — | affiche le bouton « Menu » sous le seuil de cette barre |
| `menuLabel` | string | « Menu » | nom du bouton « Menu » |

## Zone utilisateur : `cr-menu` (ajout)

| Ajout | Règle |
|---|---|
| slot `trigger` | remplace le libellé visible du bouton ; `label` et `accessible-label` restent son nom |
| dans une barre du haut < 480 px | seul `cr-avatar` reste visible dans le bouton |

## Lien d'évitement : `cr-skip-link`

| Propriété | Type | Défaut | Règle |
|---|---|---|---|
| `target` | string (id) | premier `main` | cible absente : rien, avertissement en console |
| `label` | string | « Aller au contenu » / « Skip to content » | texte du lien |

## Textes intégrés (fr, en)

`sidebarLabel` (Navigation principale, Main navigation), `sidebarCollapse` (Replier la navigation, Collapse navigation), `sidebarExpand` (Déplier la navigation, Expand navigation), `menu` (Menu, Menu), `skipToContent` (Aller au contenu, Skip to content).
