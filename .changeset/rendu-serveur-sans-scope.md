---
'@cristal-ui/core': patch
---

<!-- fr -->
Rendu serveur : le menu, le menu contextuel, la confirmation, l'état vide et l'alerte se rendent sans erreur côté serveur. Ils lisaient leurs enfants avec le sélecteur `:scope`, que le rendu serveur ne connaît pas. Aucun changement dans le navigateur.

<!-- en -->
Server rendering: the menu, context menu, confirm, empty state and alert now render on the server without errors. They read their children with the `:scope` selector, which server rendering does not support. Nothing changes in the browser.
