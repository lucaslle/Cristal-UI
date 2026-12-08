---
'@cristal-ui/core': minor
'@cristal-ui/react': minor
---

<!-- fr -->
Navigation d'application.

- `cr-sidebar` et `cr-sidebar-group` : barre latérale de rubriques et de sous-rubriques, écrites en liens par l'application (`aria-current="page"` marque la page courante) ; panneau modal sous 768 px ; repli en icônes avec infobulles, mémorisable grâce à `crCollapse`.
- `cr-topbar` : barre du haut avec titre, actions, zone utilisateur et bouton « Menu » relié à la barre latérale.
- `cr-skip-link` : lien « Aller au contenu », visible au focus.
- `cr-menu` : slot `trigger` pour montrer un avatar et un nom dans le bouton.
- `cr-avatar` : les initiales sont dessinées en contenu généré (`::before`) et non plus en texte ; même rendu, même nom pour les lecteurs d'écran.

> **À faire :** si votre code ou vos tests lisent les initiales de `cr-avatar` dans `textContent`, lisez plutôt son nom accessible, par exemple avec `getByRole('img', { name })`.

<!-- en -->
App navigation.

- `cr-sidebar` and `cr-sidebar-group`: a sidebar of sections and sub-sections, written as links by the application (`aria-current="page"` marks the current page); a modal panel under 768 px; collapse to icons with tooltips, rememberable thanks to `crCollapse`.
- `cr-topbar`: a top bar with title, actions, user area and a "Menu" button linked to the sidebar.
- `cr-skip-link`: a "Skip to content" link, visible on focus.
- `cr-menu`: a `trigger` slot to show an avatar and a name in the button.
- `cr-avatar`: the initials are drawn as generated content (`::before`) instead of text; same look, same name for screen readers.

> **To do:** if your code or tests read the initials of `cr-avatar` from `textContent`, read its accessible name instead, for example with `getByRole('img', { name })`.
