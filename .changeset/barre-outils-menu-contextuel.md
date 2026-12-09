---
'@cristal-ui/core': minor
'@cristal-ui/react': minor
---

<!-- fr -->
Barre d'outils et menu contextuel.

- `cr-toolbar` : barre d'outils nommée (`label`), horizontale ou verticale (`orientation`). Elle forme un seul arrêt de Tab ; les flèches passent d'un contrôle à l'autre, Début et Fin vont aux extrémités, les contrôles désactivés sont sautés, et l'on revient sur le dernier contrôle focalisé.
- `cr-context-menu` : le menu de Cristal sur une zone, ouvert au clic droit, à la touche Menu, à Maj+F10 et à l'appui long. Ses actions s'écrivent comme celles de `cr-menu` ; `crSelect` donne la valeur choisie et l'élément d'origine (`origin`), qui reprend le focus.

<!-- en -->
Toolbar and context menu.

- `cr-toolbar`: a named toolbar (`label`), horizontal or vertical (`orientation`). It is a single Tab stop; arrow keys move from one control to the next, Home and End go to the ends, disabled controls are skipped, and focus comes back to the last focused control.
- `cr-context-menu`: the Cristal menu on an area, opened by right click, the Menu key, Shift+F10 and a long press. Its actions are written like those of `cr-menu`; `crSelect` gives the chosen value and the element it was opened on (`origin`), which gets the focus back.
