---
'@cristal-ui/core': minor
'@cristal-ui/react': minor
---

<!-- fr -->
Panneaux redimensionnables : `cr-panel-group` partage une zone entre ses `cr-panel`, côte à côte ou l'un au-dessus de l'autre, séparés par une barre que l'on déplace à la souris, au toucher ou au clavier (modèle APG « Window Splitter » : flèches, Maj + flèches, Début, Fin). Les tailles sont en pourcentage, dans les limites `min` et `max`, posées dès le rendu serveur ; `crResize` les donne à la fin de chaque geste pour que l'application les garde. Un panneau `collapsible` se replie par Entrée sur sa barre ou par `collapsed`. Les groupes s'imbriquent.

<!-- en -->
Resizable panels: `cr-panel-group` shares an area between its `cr-panel`, side by side or one above the other, split by a bar you move with the mouse, by touch or from the keyboard (APG "Window Splitter" pattern: arrows, Shift + arrows, Home, End). Sizes are percentages, within `min` and `max`, set from the server render; `crResize` gives them at the end of each gesture so the application can keep them. A `collapsible` panel folds with Enter on its bar or through `collapsed`. Groups can be nested.
