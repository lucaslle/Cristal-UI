---
'@cristal-ui/core': minor
'@cristal-ui/react': minor
---

<!-- fr -->
Notifications et confirmation appelables depuis le code.

- `toast({ heading, message, variant, duration, action })` affiche une notification en un appel, sans zone à poser ni état à tenir, et renvoie `{ close(), closed }`. Trois au plus sont visibles ; les erreurs et les notifications avec action restent jusqu'à leur fermeture.
- `ask({ question, description, confirmLabel, cancelLabel })` ouvre une modale de confirmation et répond `true` ou `false` ; le focus revient où il était.
- `cr-alert` : emplacement `action`, annoncé aux lecteurs d'écran, et raison de la fermeture dans le `detail` de `crClose` (`timeout`, `dismiss`, `code`).
- `cr-dialog` : propriétés `alert` (annoncée comme une demande de confirmation) et `description`.
- `cr-toaster` : repère « Notifications », et passe au-dessus d'une modale ouverte.

<!-- en -->
Notifications and confirmation callable from code.

- `toast({ heading, message, variant, duration, action })` shows a notification in one call, with no region to place and no state to keep, and returns `{ close(), closed }`. At most three are visible; errors and notifications with an action stay until they are closed.
- `ask({ question, description, confirmLabel, cancelLabel })` opens a confirmation dialog and answers `true` or `false`; focus goes back where it was.
- `cr-alert`: `action` slot, announced to screen readers, and the reason for closing in the `detail` of `crClose` (`timeout`, `dismiss`, `code`).
- `cr-dialog`: `alert` (announced as a confirmation request) and `description` properties.
- `cr-toaster`: "Notifications" landmark, and shows above an open modal.
