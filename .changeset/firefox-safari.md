---
'@cristal-ui/core': patch
'@cristal-ui/react': patch
---

<!-- fr -->
Firefox et Safari : la suite de tests passe maintenant dans les trois moteurs (voir la page « Navigateurs » de la doc, qui donne aussi les versions minimales).

- Safari : le nombre animé en mode `roll` ne couvre plus les boutons placés au-dessus et au-dessous de lui, qui ne recevaient pas les clics.
- Safari : de droite à gauche, la flèche gauche augmente la valeur du curseur.
- Firefox : les animations d'erreur `zigzag`, `pop`, `echo` et `wobble` se jouent.
- Firefox : après un retour par l'historique, un champ ne reçoit plus la valeur d'un autre champ du formulaire. Il revient à sa valeur de départ quand le navigateur perd la sienne.
- Dépôt de fichiers : plus de transition de couleur quand la personne demande de réduire les animations.
- Tous les navigateurs : quitter un champ en cliquant sur un bouton ne fait plus perdre le clic. L'erreur du champ s'affiche au relâchement, au lieu de décaler le bouton pendant l'appui.

<!-- en -->
Firefox and Safari: the test suite now passes in all three engines (see the "Browsers" page of the docs, which also gives the minimum versions).

- Safari: the animated number in `roll` mode no longer covers the buttons above and below it, which did not receive clicks.
- Safari: right to left, the left arrow raises the slider value.
- Firefox: the `zigzag`, `pop`, `echo` and `wobble` error animations play.
- Firefox: after going back through history, a field no longer receives the value of another field in the form. It returns to its default value when the browser loses its own.
- File upload: no more color transition when the person asks to reduce motion.
- All browsers: leaving a field by clicking a button no longer loses the click. The field error appears on release instead of moving the button while it is pressed.
