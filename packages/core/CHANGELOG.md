# @cristal-ui/core

## 0.2.1

### Patch Changes

- 8e29296: <!-- fr -->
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

- @cristal-ui/tokens@0.2.1

## 0.2.0

### Minor Changes

- eccb60a: <!-- fr -->
  Champs de formulaire : les 16 champs se règlent de la même façon (voir la page « Formulaires » de la doc).

  - Mêmes réglages partout : `hint`, `error`, `required`, `disabled`, `readonly`, `name`, `size` et `errorAnimation`. L'aide, l'erreur et la marque obligatoire sont reliées au champ et annoncées ; un message `error` posé par le code rend maintenant le formulaire invalide.
  - `size` (`s`, `m`, `l`) aligne un champ sur un bouton de même taille ; la variable `--cr-field-height` posée sur un conteneur règle tout un formulaire. Sans taille, l'aspect ne change pas, sauf la ligne de la case à cocher et de l'interrupteur, qui fait au moins 24 px de haut.
  - `crInput` (modification en cours) et `crChange` (valeur validée) sur tous les champs, avec le `detail` déjà émis par chacun.
  - Zones stylables communes `label`, `control`, `hint` et `error`.
  - Lecture seule sur tous les champs : atteignable au clavier, valeur envoyée, hors validation.
  - Slots `start` et `end` dans la bordure du champ texte, de la zone de texte, de la liste déroulante, du sélecteur de date et de la recherche.

  `@cristal-ui/core` est désormais compilé en ES2022 : navigateurs à jour (Chrome, Edge, Firefox, Safari 16 ou plus).

  > **À faire :** un message `error` posé par le code bloque maintenant l'envoi du formulaire : videz-le quand la valeur est corrigée. Vérifiez aussi que les navigateurs de vos utilisateurs comprennent l'ES2022 (Safari 16 ou plus).

  <!-- en -->

  Form fields: the 16 fields are set up the same way (see the "Forms" page of the docs).

  - Same settings everywhere: `hint`, `error`, `required`, `disabled`, `readonly`, `name`, `size` and `errorAnimation`. The hint, the error and the required mark are linked to the field and announced; an `error` message set by code now makes the form invalid.
  - `size` (`s`, `m`, `l`) lines a field up with a button of the same size; the `--cr-field-height` variable set on a container sizes a whole form. Without a size, nothing changes, except the row of the checkbox and the switch, which is now at least 24 px high.
  - `crInput` (change in progress) and `crChange` (committed value) on every field, with the `detail` each one already emitted.
  - Shared CSS parts `label`, `control`, `hint` and `error`.
  - Read-only on every field: reachable from the keyboard, value submitted, left out of validation.
  - `start` and `end` slots inside the border of the text field, text area, select, date picker and search.

  `@cristal-ui/core` is now compiled to ES2022: up-to-date browsers (Chrome, Edge, Firefox, Safari 16 or later).

  > **To do:** an `error` message set by code now blocks form submission: clear it once the value is fixed. Also check that your users' browsers support ES2022 (Safari 16 or later).

- 4cae6e1: <!-- fr -->
  Arborescence : `cr-tree` et `cr-tree-item` affichent des éléments imbriqués à déplier, selon le modèle « Tree View » des ARIA Authoring Practices : un seul arrêt de Tab, flèches, Début, Fin, lettres et `*`. Sélection simple, ou multiple par cases à cocher avec état partiel ; `crChange` donne la ou les valeurs choisies. L'arbre s'affiche dès le rendu serveur.

  <!-- en -->

  Tree view: `cr-tree` and `cr-tree-item` show nested items to expand, following the ARIA Authoring Practices "Tree View" pattern: a single Tab stop, arrow keys, Home, End, letters and `*`. Single selection, or multiple selection with checkboxes and a partial state; `crChange` gives the chosen value or values. The tree shows from the server render.

- abeea82: <!-- fr -->
  Barre d'outils et menu contextuel.

  - `cr-toolbar` : barre d'outils nommée (`label`), horizontale ou verticale (`orientation`). Elle forme un seul arrêt de Tab ; les flèches passent d'un contrôle à l'autre, Début et Fin vont aux extrémités, les contrôles désactivés sont sautés, et l'on revient sur le dernier contrôle focalisé.
  - `cr-context-menu` : le menu de Cristal sur une zone, ouvert au clic droit, à la touche Menu, à Maj+F10 et à l'appui long. Ses actions s'écrivent comme celles de `cr-menu` ; `crSelect` donne la valeur choisie et l'élément d'origine (`origin`), qui reprend le focus.

  <!-- en -->

  Toolbar and context menu.

  - `cr-toolbar`: a named toolbar (`label`), horizontal or vertical (`orientation`). It is a single Tab stop; arrow keys move from one control to the next, Home and End go to the ends, disabled controls are skipped, and focus comes back to the last focused control.
  - `cr-context-menu`: the Cristal menu on an area, opened by right click, the Menu key, Shift+F10 and a long press. Its actions are written like those of `cr-menu`; `crSelect` gives the chosen value and the element it was opened on (`origin`), which gets the focus back.

- b65bb5e: <!-- fr -->
  Carrousel : `cr-carousel` et `cr-carousel-item` montrent une diapositive à la fois, avec des boutons « précédente » et « suivante », des indicateurs (`indicators`) et le glissement au toucher (modèle APG « Carousel »). Chaque diapositive est annoncée avec son titre et sa position (« Face, 2 sur 5 ») ; seuls les liens de la diapositive affichée sont atteignables. Rien ne défile seul par défaut : `autoplay` ajoute un bouton pause en premier, s'arrête au survol, au focus et quand l'onglet est masqué, et ne démarre jamais avec « réduire les animations ».

  <!-- en -->

  Carousel: `cr-carousel` and `cr-carousel-item` show one slide at a time, with "previous" and "next" buttons, indicators (`indicators`) and touch swipe (APG "Carousel" pattern). Each slide is announced with its title and position ("Front, 2 of 5"); only the links of the visible slide can be reached. Nothing rotates on its own by default: `autoplay` adds a pause button first, stops on hover, on focus and while the tab is hidden, and never starts with "reduce motion".

- 32f4509: <!-- fr -->
  Champ générique, groupe de champs et récapitulatif des erreurs.

  - `cr-field` habille un contrôle natif ou d'une autre bibliothèque avec le libellé, l'aide, l'erreur et la marque obligatoire des 16 champs, reliés au contrôle pour les lecteurs d'écran ; un contrôle natif suit la validation de Cristal.
  - `cr-fieldset` regroupe des champs sous un titre annoncé, avec une aide, une erreur commune et la marque obligatoire ; désactivé, il désactive tous les champs qu'il contient.
  - `cr-error-summary`, placé dans un formulaire, liste les erreurs à l'envoi refusé avec un lien vers chaque champ et prend le focus ; `show()` présente les erreurs renvoyées par le serveur.
  - Les 16 champs exposent `validity` et `validationMessage` en lecture, comme les champs natifs.

  <!-- en -->

  Generic field, field group and error summary.

  - `cr-field` wraps a native or third-party control with the label, hint, error and required mark of the 16 fields, linked to the control for screen readers; a native control follows Cristal's validation.
  - `cr-fieldset` groups fields under an announced title, with a hint, a shared error and the required mark; when disabled, it disables every field it contains.
  - `cr-error-summary`, placed in a form, lists the errors when a submission is refused, with a link to each field, and takes focus; `show()` presents errors returned by the server.
  - The 16 fields expose `validity` and `validationMessage` as read-only, like native fields.

- 4cae6e1: <!-- fr -->
  Chiffre clé : `cr-stat` affiche un libellé, une valeur animée (`cr-number`) avec son unité, une évolution et une courbe (`cr-sparkline`) dans une carte. L'évolution montre une flèche, un signe et une couleur, et elle est annoncée en une phrase (« en hausse de 12 % par rapport au mois dernier ») ; `inverse` change la couleur quand la hausse est défavorable. `loading` garde la taille finale, `error` affiche un message.

  <!-- en -->

  Key figure: `cr-stat` shows a label, an animated value (`cr-number`) with its unit, a change and a line (`cr-sparkline`) in a card. The change shows an arrow, a sign and a color, and is announced as a sentence ("up 12% compared to last month"); `inverse` swaps the color when a rise is bad news. `loading` keeps the final size, `error` shows a message.

- a20505f: <!-- fr -->
  Composants de texte et de structure.

  - `cr-link` : lien de texte, souligné, à la taille du texte autour. Avec `external` ou `target="_blank"`, il s'ouvre dans un nouvel onglet, l'icône de sortie suit son texte et son nom se termine par « (s'ouvre dans un nouvel onglet) ».
  - `cr-heading` : titre de niveau `level` (1 à 6, 2 par défaut), avec une taille `size` (1 à 6) réglable à part.
  - `cr-text` : paragraphe en tailles `s`, `m` et `l`, et `muted` pour un texte secondaire.
  - `cr-collapsible` : bloc repliable seul, avec l'aspect, l'animation et les noms de `cr-accordion-item`, et un niveau de titre réglable (`headingLevel`).
  - `cr-divider` : séparateur horizontal ou vertical (`orientation`), annoncé comme tel.
  - Tokens : six tailles de titre, `--cr-font-size-heading-1` à `--cr-font-size-heading-6` (32, 24, 20, 18, 16 et 14 px).

  <!-- en -->

  Text and structure components.

  - `cr-link`: a text link, underlined, at the size of the text around it. With `external` or `target="_blank"`, it opens in a new tab, the external icon follows its text and its name ends with "(opens in a new tab)".
  - `cr-heading`: a heading of level `level` (1 to 6, 2 by default), with a `size` (1 to 6) set on its own.
  - `cr-text`: a paragraph in sizes `s`, `m` and `l`, and `muted` for secondary text.
  - `cr-collapsible`: a standalone collapsible block, with the look, motion and names of `cr-accordion-item`, and a settable heading level (`headingLevel`).
  - `cr-divider`: a horizontal or vertical divider (`orientation`), announced as such.
  - Tokens: six heading sizes, `--cr-font-size-heading-1` to `--cr-font-size-heading-6` (32, 24, 20, 18, 16 and 14 px).

- 307a51d: <!-- fr -->
  Éditeur de texte riche : `cr-rich-text` met en forme un texte avec six formats seulement (paragraphes, gras, italique, listes à puces et numérotées, liens), par une barre d'outils ou au clavier (Ctrl ou Cmd + B, I, K, et + Maj + 8 ou 7). Sa valeur est du HTML réduit à ces formats : la valeur donnée, le collage (Word, Google Docs, pages web) et le dépôt sont nettoyés, les adresses de lien hors http, https, mailto, tel et relatives sont refusées. Il suit les formulaires comme les autres champs et se rend côté serveur. Nouvelles icônes : `bold`, `italic`, `list`, `list-ordered`.

  Le rendu serveur échappe maintenant les guillemets des props : `@stencil/react-output-target` passe en 1.9.0, la version 1.7.0 laissait une valeur contenant `"` sortir de son attribut.

  <!-- en -->

  Rich text editor: `cr-rich-text` formats text with six formats only (paragraphs, bold, italic, bulleted and numbered lists, links), from a toolbar or the keyboard (Ctrl or Cmd + B, I, K, and + Shift + 8 or 7). Its value is HTML reduced to these formats: the given value, pasting (Word, Google Docs, web pages) and dropping are cleaned, and link addresses other than http, https, mailto, tel and relative ones are refused. It joins forms like the other fields and renders on the server. New icons: `bold`, `italic`, `list`, `list-ordered`.

  Server rendering now escapes quotes in props: `@stencil/react-output-target` moves to 1.9.0, since 1.7.0 let a value holding `"` break out of its attribute.

- 4cae6e1: <!-- fr -->
  Frise chronologique : `cr-timeline` et `cr-timeline-item` affichent une liste ordonnée d'événements, chacun avec sa date (formatée dans la langue de la page et lisible par les machines), son titre, son texte et un état (information, succès, avertissement, erreur) visible par une icône et une couleur, et annoncé en texte.

  <!-- en -->

  Timeline: `cr-timeline` and `cr-timeline-item` show an ordered list of events, each with its date (formatted in the page language and machine-readable), its heading, its text and a status (information, success, warning, error) shown by an icon and a color, and announced as text.

- 45e87be: <!-- fr -->
  Icônes : 39 icônes SVG au trait, une par composant React (`CrIconSearch`, `CrIconClose`…) et en éléments HTML (`cr-icon-search`… via `defineIcons()`). `size` en pixels ou en longueur CSS (sinon `--cr-icon-size`, 24 px par défaut), `color` (sinon la couleur du texte), `label` pour une icône porteuse de sens. Les icônes sont aussi exportées par `@cristal-ui/react/ssr`.

  <!-- en -->

  Icons: 39 outlined SVG icons, one React component each (`CrIconSearch`, `CrIconClose`…) and as HTML elements (`cr-icon-search`… through `defineIcons()`). `size` in pixels or as a CSS length (otherwise `--cr-icon-size`, 24 px by default), `color` (otherwise the text colour), `label` for an icon that carries meaning. The icons are also exported by `@cristal-ui/react/ssr`.

- 84d7241: <!-- fr -->
  Lecture de droite à gauche : dans une page ou un conteneur `dir="rtl"`, chaque composant se met en miroir, sans réglage. Les flèches du clavier suivent le sens de lecture là où elles passent au précédent ou au suivant, les icônes directionnelles se retournent, les menus et infobulles s'alignent du bon côté, et les nombres, dates et codes restent lisibles dans l'ordre. Rien ne change de gauche à droite.

  <!-- en -->

  Right-to-left reading: in a page or container with `dir="rtl"`, every component mirrors itself, with no setting. Arrow keys follow the reading direction where they move to the previous or next item, directional icons flip, menus and tooltips align on the right side, and numbers, dates and codes stay readable in order. Nothing changes left to right.

- 4cae6e1: <!-- fr -->
  Liste libellés/valeurs : `cr-description-list` et `cr-description-item` rendent une vraie liste de descriptions (`<dl>`), en deux colonnes ou empilée selon la largeur de son conteneur. Une valeur peut contenir n'importe quel composant ; une valeur vide affiche un tiret, annoncé « non renseigné ».

  <!-- en -->

  Description list: `cr-description-list` and `cr-description-item` render a real description list (`<dl>`), in two columns or stacked depending on the width of its container. A value can hold any component; an empty value shows a dash, announced as "not provided".

- 2ebd563: <!-- fr -->
  Mode densité.

  - Trois classes, `cr-density-compact`, `cr-density-normal` et `cr-density-comfortable`, livrées avec les tokens : posée sur un conteneur, une classe resserre ou aère d'un cran les champs, boutons, options, lignes de tableau et marges des cartes, modales, tiroirs, alertes, accordéons et fenêtres contextuelles qu'il contient. La plus proche l'emporte ; une taille précisée sur un composant l'emporte sur la densité.
  - Nouvelles variables : `--cr-option-height`, `--cr-palette-option-height`, `--cr-pagination-height`, `--cr-accordion-padding`.
  - Le tableau sans `density` prend la densité de son conteneur ; une densité n'est plus mémorisée qu'après un choix dans la barre d'outils.

  <!-- en -->

  Density mode.

  - Three classes, `cr-density-compact`, `cr-density-normal` and `cr-density-comfortable`, shipped with the tokens: set on a container, a class tightens or loosens by one step the fields, buttons, options, table rows and the padding of cards, dialogs, drawers, alerts, accordions and popovers it contains. The nearest one wins; a size set on a component wins over the density.
  - New variables: `--cr-option-height`, `--cr-palette-option-height`, `--cr-pagination-height`, `--cr-accordion-padding`.
  - A table without `density` takes its container's density; a density is only remembered after a choice in the toolbar.

- 6307bc3: <!-- fr -->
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

- f84e887: <!-- fr -->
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

- 1e23d07: <!-- fr -->
  Autocomplétion dans l'éditeur et poids des composants.

  - Le paquet contient `custom-elements.json`, la description standard des éléments (balises, attributs, valeurs, événements, zones stylables, variables CSS), déclarée par le champ `customElements`.
  - Il contient aussi `vscode-data.json` : avec `"html.customData": ["./node_modules/@cristal-ui/core/vscode-data.json"]` dans `.vscode/settings.json`, VS Code propose les balises `cr-*`, leurs attributs et leurs valeurs, avec un lien vers la documentation, en HTML, en Vue et dans les templates Angular.
  - La documentation indique le poids compressé de chaque composant.

  <!-- en -->

  Editor autocompletion and component sizes.

  - The package contains `custom-elements.json`, the standard description of the elements (tags, attributes, values, events, styling parts, CSS variables), declared by the `customElements` field.
  - It also contains `vscode-data.json`: with `"html.customData": ["./node_modules/@cristal-ui/core/vscode-data.json"]` in `.vscode/settings.json`, VS Code suggests the `cr-*` tags, their attributes and their values, with a link to the documentation, in HTML, Vue and Angular templates.
  - The documentation gives the compressed size of each component.

- 0b15551: <!-- fr -->
  Panneaux redimensionnables : `cr-panel-group` partage une zone entre ses `cr-panel`, côte à côte ou l'un au-dessus de l'autre, séparés par une barre que l'on déplace à la souris, au toucher ou au clavier (modèle APG « Window Splitter » : flèches, Maj + flèches, Début, Fin). Les tailles sont en pourcentage, dans les limites `min` et `max`, posées dès le rendu serveur ; `crResize` les donne à la fin de chaque geste pour que l'application les garde. Un panneau `collapsible` se replie par Entrée sur sa barre ou par `collapsed`. Les groupes s'imbriquent.

  <!-- en -->

  Resizable panels: `cr-panel-group` shares an area between its `cr-panel`, side by side or one above the other, split by a bar you move with the mouse, by touch or from the keyboard (APG "Window Splitter" pattern: arrows, Shift + arrows, Home, End). Sizes are percentages, within `min` and `max`, set from the server render; `crResize` gives them at the end of each gesture so the application can keep them. A `collapsible` panel folds with Enter on its bar or through `collapsed`. Groups can be nested.

- 663bae7: <!-- fr -->
  Plage de dates et sélecteur d'heure.

  - `cr-date-range` : une période (`start`, `end` en ISO), tapée dans le format de la langue ou choisie au calendrier (premier jour, puis dernier), avec des raccourcis prêts à l'emploi (`presets`) ou propres (`<option value="début/fin">`) ; envoyée sous `name-start` et `name-end`.
  - `cr-time-picker` : une heure (HH:MM sur 24 heures), affichée en 24 h en français et en 12 h en anglais, tapée librement (« 14h30 », « 2:30 pm ») ou choisie dans une liste d'horaires bornée.
  - Les deux champs suivent les réglages communs des champs, la réinitialisation et la restauration.
  - `cr-date-picker` : une date retapée autrement (« 01.03.2025 » après « 01/03/2025 ») puis quittée aussitôt est bien remise au format.

  <!-- en -->

  Date range and time picker.

  - `cr-date-range`: a period (`start`, `end` in ISO), typed in the language format or picked in the calendar (first day, then last), with ready-made (`presets`) or custom (`<option value="start/end">`) shortcuts; sent as `name-start` and `name-end`.
  - `cr-time-picker`: a time (HH:MM, 24-hour), shown as 24-hour in French and 12-hour in English, typed freely ("14h30", "2:30 pm") or picked in a bounded list of times.
  - Both fields follow the common field settings, reset and restore.
  - `cr-date-picker`: a date typed again another way ("03.01.2025" after "03/01/2025") and left at once is formatted again.

- 3c846d5: <!-- fr -->
  Sélecteur de couleur : `cr-color-picker` prend une couleur hexadécimale, tapée dans le champ (`#0f766e`, `0F766E`, `#0f7`) ou choisie dans un panneau (zone de nuances au pointeur et au clavier, barre de teintes, palette `swatches`). La couleur est annoncée en mots. `contrast-with` affiche le contraste avec une couleur de référence et sa conformité au seuil AA. Le champ suit les formulaires comme les autres.

  <!-- en -->

  Color picker: `cr-color-picker` takes a hexadecimal color, typed in the field (`#0f766e`, `0F766E`, `#0f7`) or chosen in a panel (shade area by pointer and keyboard, hue bar, `swatches` palette). The color is announced in words. `contrast-with` shows the contrast with a reference color and whether it meets the AA threshold. The field joins forms like the others.

- d616235: <!-- fr -->
  Tokens complets et variables CSS documentées, sans changement de rendu par défaut.

  - Nouveaux tokens : rayons `--cr-radius-s` et `--cr-radius-pill`, ombres `--cr-shadow-s` et `--cr-shadow-l`, empilement `--cr-z-tooltip` et `--cr-z-toast`, durées `--cr-duration-*` et courbes `--cr-ease-*`, tailles `--cr-font-size-xs` et `--cr-font-size-xl`, hauteurs de ligne `--cr-line-height-*`, couleur `--cr-color-warning`.
  - Les formes pilule, les ombres portées, les transitions standard et les tailles de texte des composants suivent ces tokens.
  - Les champs, le bouton, le bouton-icône, la carte, la modale, le tiroir, les menus et fenêtres contextuelles, l'infobulle, l'alerte, la pastille et le tableau exposent des variables de fond, bordure, rayon et marge intérieure, réglables aussi depuis un conteneur.
  - La référence d'API de chaque composant a une section « Variables CSS ».

  <!-- en -->

  Complete tokens and documented CSS variables, with no change to the default rendering.

  - New tokens: radii `--cr-radius-s` and `--cr-radius-pill`, shadows `--cr-shadow-s` and `--cr-shadow-l`, stacking `--cr-z-tooltip` and `--cr-z-toast`, durations `--cr-duration-*` and easings `--cr-ease-*`, font sizes `--cr-font-size-xs` and `--cr-font-size-xl`, line heights `--cr-line-height-*`, colour `--cr-color-warning`.
  - The components' pill shapes, drop shadows, standard transitions and text sizes follow these tokens.
  - Fields, button, icon button, card, dialog, drawer, menu and popover panels, tooltip, alert, badge and table expose background, border, radius and padding variables, which can also be set on a container.
  - Each component's API reference has a "CSS variables" section.

- c25b8ff: <!-- fr -->
  Zones et états stylables.

  - États ciblables depuis la page avec `:state()` : `invalid`, `user-invalid`, `required`, `disabled`, `readonly` et `empty` sur les 16 champs ; `checked` et `indeterminate` sur la case à cocher et l'interrupteur ; `open` sur la liste déroulante, le sélecteur de date, le menu, la fenêtre contextuelle, la carte au survol, la modale, le tiroir, la palette de commandes et l'élément d'accordéon ; `disabled`, `loading` et `pressed` sur les boutons ; `drag-over` sur le dépôt de fichiers et `dragging` sur la grille déplaçable.
  - Nouvelles zones (`::part()`) : barre d'outils, titre, en-têtes, lignes, cellules, statuts, pied et sélection du tableau ; grille, cases et empreinte de la grille déplaçable ; chiffres et marqueur du nombre animé ; liste, étapes, coche et indicateur des étapes de traitement.
  - La référence d'API de chaque composant liste ses états.

  <!-- en -->

  Stylable parts and states.

  - States targetable from the page with `:state()`: `invalid`, `user-invalid`, `required`, `disabled`, `readonly` and `empty` on the 16 fields; `checked` and `indeterminate` on checkbox and switch; `open` on select, date picker, menu, popover, hover card, dialog, drawer, command palette and accordion item; `disabled`, `loading` and `pressed` on buttons; `drag-over` on file upload and `dragging` on the draggable grid.
  - New parts (`::part()`): toolbar, title, headers, rows, cells, statuses, footer and selection of the table; grid, slots and placeholder of the draggable grid; digits and trend marker of the animated number; list, steps, check and spinner of the processing steps.
  - Each component's API reference lists its states.

### Patch Changes

- e81a948: <!-- fr -->
  Champs de formulaire : réinitialisation et restauration fiables.

  - La recherche revient à sa valeur de départ quand le formulaire est réinitialisé, et se désactive avec son groupe de champs (`fieldset disabled`).
  - Les 16 champs se réactivent quand leur groupe de champs est réactivé (ils restaient désactivés).
  - La valeur de départ suit la même règle sur les 16 champs : la dernière valeur posée par la page, jamais une saisie. La réinitialisation y revient, efface les erreurs automatiques et les indications de saisie, et n'émet aucun événement ; le code à usage unique revient à sa valeur de départ au lieu de se vider.
  - Au retour par l'historique, 13 champs retrouvent la valeur saisie, comme des champs natifs. La carte bancaire, le code à usage unique, le mot de passe et les fichiers ne sont jamais confiés au navigateur. En React, un champ qui reçoit `value` ou `checked` suit la page.

  <!-- en -->

  Form fields: reliable reset and restore.

  - The search field goes back to its default value when the form is reset, and is disabled with its field group (`fieldset disabled`).
  - The 16 fields are enabled again when their field group is enabled again (they used to stay disabled).
  - The default value follows the same rule on the 16 fields: the last value set by the page, never something typed. A reset goes back to it, clears automatic errors and typing hints, and emits no event; the one-time code goes back to its default value instead of emptying.
  - When coming back through history, 13 fields get back what was typed, like native fields. The card, the one-time code, the password and the files are never handed to the browser. In React, a field that receives `value` or `checked` follows the page.

- 7f454eb: <!-- fr -->
  Icônes des composants tirées du jeu d'icônes.

  - Les chevrons, croix et coches des composants viennent du jeu d'icônes : même dessin, dessiné à un seul endroit, sans poids de plus.
  - Nouvelle icône `grip` (`CrIconGrip`, `cr-icon-grip`) : la poignée de déplacement du tiroir et des tuiles de grille.
  - Changements visibles, pour un seul dessin par idée :
    - recherches récentes : l'horloge du jeu, cercle tracé en deux arcs (quelques pixels d'anticrénelage) ;
    - palette de commandes : la loupe du jeu, décalée d'un demi-pixel ;
    - sélecteur de date : le calendrier du jeu, cadre d'un pixel plus haut, anneaux plus écartés ;
    - bloc de code : l'icône « copier » du jeu, feuilles un peu plus petites ;
    - dépôt de fichiers : la flèche du jeu au-dessus d'un trait, au lieu d'un plateau ;
    - notation : l'étoile du jeu, un peu plus petite ;
    - alerte : les pictogrammes du jeu, cercle un peu plus petit, signes redessinés ; ils se tracent toujours, contour puis signe ;
    - fil d'Ariane : le séparateur est le chevron du jeu, à la place d'un angle de bordures ;
    - tiroir et tuile de grille : la poignée du jeu, points un peu plus gros, identique dans les deux.

  > **À faire :** si vos tests comparent des captures d'écran, régénérez celles des composants cités ci-dessus.

  <!-- en -->

  Component icons taken from the icon set.

  - The chevrons, crosses and checkmarks of the components come from the icon set: same drawing, drawn in one place, no extra weight.
  - New `grip` icon (`CrIconGrip`, `cr-icon-grip`): the drag handle of the drawer and grid tiles.
  - Visible changes, for one drawing per idea:
    - recent searches: the set's clock, its circle drawn as two arcs (a few anti-aliasing pixels);
    - command palette: the set's magnifier, shifted by half a pixel;
    - date picker: the set's calendar, frame one pixel taller, rings further apart;
    - code block: the set's copy icon, slightly smaller sheets;
    - file upload: the set's arrow above a line, instead of a tray;
    - rating: the set's star, slightly smaller;
    - alert: the set's pictograms, slightly smaller circle, redrawn signs; they still draw themselves, outline then sign;
    - breadcrumb: the separator is the set's chevron, instead of a bordered corner;
    - drawer and grid tile: the set's handle, slightly bigger dots, identical in both.

  > **To do:** if your tests compare screenshots, update those of the components listed above.

- a7232a7: <!-- fr -->
  Rendu serveur : le menu, le menu contextuel, la confirmation, l'état vide et l'alerte se rendent sans erreur côté serveur. Ils lisaient leurs enfants avec le sélecteur `:scope`, que le rendu serveur ne connaît pas. Aucun changement dans le navigateur.

  <!-- en -->

  Server rendering: the menu, context menu, confirm, empty state and alert now render on the server without errors. They read their children with the `:scope` selector, which server rendering does not support. Nothing changes in the browser.

- Updated dependencies [a20505f]
- Updated dependencies [2ebd563]
- Updated dependencies [d616235]
  - @cristal-ui/tokens@0.2.0

## 0.1.1

### Patch Changes

- fa28e2d: Server rendering (`@cristal-ui/react/ssr`) now works in Next.js apps with `cacheComponents` enabled, the create-next-app default. The hydrate script read the clock and `Math.random()` on every render (Stencil's mock document and some components), which made `next build` fail while prerendering. It now reads time from `performance` and uses a seeded random, so the server HTML is a fixed snapshot that the components refresh in the browser.
- @cristal-ui/tokens@0.1.1

## 0.1.0

### Minor Changes

- a3aaf6a: Add cr-accordion and cr-accordion-item following the W3C accordion pattern: single or multiple open sections, "Tout ouvrir / Tout fermer" with staggered opening, side-by-side panels variant, numbered headers, and slide, accent-bar and cascade (staggered lines, count-up numbers, growing bars) animations, all reduced to no motion when requested.
- f4648c1: Built-in texts (validation messages, stepper buttons, table and grid layout announcements, close labels, search and card captions) now come in English and French. English is the default; French is used when the component or an ancestor has lang="fr". closeLabel (cr-dialog, cr-drawer) and label (cr-stepper, cr-grid-layout) no longer default to French text: when unset they use the translated default.
- 7b9d0e4: Add cr-avatar and cr-avatar-group. cr-avatar shows a photo, or initials on a colour derived from the name (hue shifts of the primary colour, white text kept at 4.5:1 or more) when there is no photo or it fails to load; it is an image named by the person, with an optional status (online, away, busy, offline) added to the name and shown by a badge whose shape changes with the status. The online badge pulses three times then stops. cr-avatar-group overlaps its avatars, fans them out on hover or focus, and sums up those beyond max with a "+N" named "N more people".
- c50d2d4: Add cr-alert and cr-toaster: a message with info, success, warning and danger variants, an optional heading, and a crClose event on every close; where it is placed decides how it behaves. In the page it is an inline banner: it unfolds in height when inserted after page load, and an optional Close button folds it away. Inside a cr-toaster (a fixed area at the bottom right that stacks messages) it is a toast: it slides in from the corner, closes after duration (5000 ms by default, 0 to keep it) with a remaining-time bar that pauses on hover and focus, and closes with its Close button, Escape or a sideways swipe. In both places the message is a status region (an alert region for danger), its type is shown by a distinct icon that draws itself and a prefix read by screen readers ("Error: "), not by colour alone, and the text never fades in; motion is removed when less motion is requested.
- 908064c: Add cr-theme-toggle (React CrThemeToggle): a round button whose sun morphs into a moon (rays tuck in, a disc slides over to carve the crescent). A click sets data-theme on <html> and emits crChange with the new theme; the initial theme comes from data-theme, otherwise prefers-color-scheme, and later changes of data-theme made elsewhere are followed. transition animates the whole page with the View Transitions API: circle (default, from the button), curtain, blinds, flip, eclipse, sweep or none; the switch is instant where the API is missing or when less motion is requested. It is a real button with aria-pressed and a translated name ("Dark theme" / "Thème sombre"), a 40 px target, a visible focus, a 3:1 icon in both themes and system colours in forced colours. Keeping the choice is left to the application.

  variant chooses the shape: icon (round button, default), switch (a real switch whose thumb slides carrying the icon, over a light day track with a sun glow or a dark night track with stars; role="switch" with aria-checked) or label (a pill with the icon and the visible "Dark theme" / "Thème sombre" text, which is the whole accessible name). icon chooses the icon animation in all three variants: morph (default), rotate (the sun spins out as the moon spins in), rise (the sun sets below a horizon, the moon rises), flip (a 3D coin flip) or eclipse (a disc slides across the sun, its rays turn into stars). No icon animation and no thumb slide when less motion is requested; the page transition starts from the switch thumb.

- 67ca3c9: Add cr-icon-button: icon-only button named by a required label shown as a tooltip on hover and keyboard focus (Escape hides it), ghost/primary/secondary/outline variants, square or round shape, xs to l sizes, toggle mode with aria-pressed and crToggle, badge added to the accessible name, loading and disabled states.
- 66829f4: cr-button and cr-icon-button gain href and target: with href they render a real link, so Ctrl/Cmd+click, middle click and "Open in new tab" are native. A disabled or loading link loses its href; target="_blank" adds rel="noopener noreferrer".
- 5411fe5: Add cr-radio-group, a form-associated radio group following the W3C pattern (visible title, single Tab stop, arrow keys that wrap and skip disabled options, required validation): the dot flows from the old circle to the new one, and simply appears when less motion is requested.
- 3714bf3: Add cr-otp (one-time code boxes with a completion wave), cr-card-input (grouped card number, Luhn check, sliding expiry and CVC, optional realistic card preview with network colours, chip, embossed digits, magnetic stripe and flip for the CVC, optional cardholder field, and variant="card" to type everything directly on the drawn card), cr-textarea (grows a line at a time), cr-tag-input (removable chips) and cr-box (layout div replacement with theme spacing). cr-input gains a password strength meter and inline ghost completion. Fix element methods shadowed by private fields in cr-table (before), cr-stepper (focus) and cr-menu (focus).
- 8d359ef: Add loading components: cr-skeleton (pulsing placeholder), cr-progress (indeterminate gliding bar, or filled bar with an optional counting percentage), cr-progress-steps (checked steps and a spinner on the current one), cr-loader (spinner or bouncing ball) and cr-image (blur-up image).
- 0b8113e: Add cr-input, cr-select and cr-checkbox form fields, cr-dialog and cr-drawer built on the native dialog element, and cr-card. New tokens for border, muted text, overlay, shadow and large radius.
- a8c3473: Add four components: cr-confirm (a risky action's button turns into an inline question with Confirm and Cancel, focus on Cancel, Escape restores the button), cr-hover-card (link preview opened on hover after a delay or on keyboard focus, hoverable, closed with Escape), cr-code-block (code with a Copy button announced to screen readers, keyboard-scrollable) and cr-kbd (keys and shortcuts, Mod shown as ⌘ on Mac and Ctrl elsewhere). New token `--cr-font-mono`.
- 8cd5b6d: cr-segmented gains a tabs mode: with cr-tab-panel children instead of option elements, it renders the W3C tabs pattern with automatic activation (arrow keys, Home, End, single Tab stop) and shows the chosen panel, which slides in from the side of the change (no slide when less motion is requested). `value` and `crChange` name the chosen tab by its panel's `value`, or else its position as a string; in this mode the control sends nothing with a form. All four variants and `fit` work in both modes, `underline` giving the classic tabs look. Other panels are hidden from the shadow DOM, so server rendering shows the right panel without a flash. Adds cr-tab-panel (`label`, `value`, default slot).
- d601588: Add cr-segmented, a segmented control (radio group) with a spring-sliding thumb and four variants (thumb, clip text where labels turn white only under the thumb, underline, outline), optional counts that count up and pop when picked, and a fit mode where segments hug their labels and the thumb resizes.
- a2377f2: Add cr-button with primary, secondary, outline and link variants, sizes (xs, s, m, l), disabled and loading states, start/end icon slots, full-width option and native form submit/reset.
- 5ce06c8: Add cr-slider, a form-associated range input built on a native input type="range" (keyboard and slider role for free) with a visible label, min, max, step, crInput while dragging and crChange on release. The filled part of the track follows the value, and a value bubble follows the thumb and grows while dragging or focused, without transition when less motion is requested.
- 6fc5857: Add cr-file-upload, a form-associated drop zone laid over a real native file input (click, Enter, Space, Tab), with a visible label, hint, accept also enforced on dropped files, multiple to add files up or replace the single one, and a list of chosen files with their size and a Remove button that hands focus to the next file. Each file is submitted under name, crChange gives the File[], and additions, removals and rejections are announced. The zone breathes while files are dragged over it and each file slides into the list; with less motion, only colours change.
- 099835c: Add an `error-animation` prop to every form field with an error message (cr-input, cr-textarea, cr-otp, cr-select, cr-tag-input, cr-card-input, cr-checkbox, cr-radio-group, cr-date-picker, cr-file-upload). It animates the error when it appears and again on every rejected submit: none (default, unchanged), zigzag (the bottom edge buzzes as a red zigzag, then settles flat), pop (a red "!" badge springs out with a few sparks), drop (the message drops in and swings like a hanging sign), echo (the border flashes red twice and sends out two widening echoes), jitter (the letters of the message hop one after another; screen readers still get one sentence) and wobble (the field rocks like jelly). The message is never faded in, nothing moves when less motion is requested, and in forced colors mode the field in error gets a system-coloured outline.
- 79a598f: Add cr-stepper and cr-step: progression through steps with Précédent / Suivant navigation, next(), previous(), goTo(), crStepChange and crComplete, and six styles: line (glowing bead), number (split-flap number), path (zigzag), blocks (rising stairs with a hopping ball), gauge (springing needle) and timeline (vertical). Step changes are announced and focus follows the current step.
- 6195a47: Add cr-empty-state for screens with nothing to show: a heading, a description as content, an actions slot for the way out, and an optional decorative illustration (search, inbox, error). The search illustration is the "no results" magnifier of cr-search, now shared. The illustration floats gently three times (under 5 seconds) then stops; it stays still when less motion is requested.
- 4049891: Add cr-popover, a small non-modal panel (role="dialog") anchored to its button, for interactive content: aria-expanded and aria-controls on the button, focus moved into the panel on opening and back to the button on closing, closed by Escape, a click outside, tabbing out or setting open to false, with crToggle for user changes. It scales out of the button with a spring, and simply appears when less motion is requested.
- 2d9366e: cr-dialog and cr-drawer now close when the dimmed background next to them is clicked; set closeOnBackdrop to false to prevent it. The press must also start outside, so a text selection that ends outside or a keyboard click does not close it.
- a6c4f33: Add cr-breadcrumb: write the levels as plain children (`<a href>` links, then the current page), and the component puts them in an ordered list inside a navigation landmark named "Breadcrumb", marks the last one with aria-current="page" and draws decorative separators. Links stay native light-DOM links. Beyond max levels (4 by default) the middle ones collapse behind a "…" button with aria-expanded; revealing them moves focus to the first revealed link, and they slide out of the ellipsis one after the other (no slide when less motion is requested).
- c4838f5: Add cr-background, a container that shows its content on top of a decorative animated background in the theme colours: aurora (default), gradient, grid, dots and waves in CSS, particles in a canvas, which move away from the pointer and link to it (interactive={false} turns it off). The colours derive from the primary colour and can be overridden with --cr-background-color-1/2/3 and --cr-background-base. The animated layer is hidden from screen readers and in forced colours; a pause button (aria-pressed, hidden with controls={false}) and the paused prop stop it, it starts paused when less motion is requested, and it stops off screen or in a hidden tab. The server HTML already shows a still frame.
- 523e0a0: Add cr-chart: grouped columns, horizontal bars, lines, areas and donut, with a colour-blind-checked palette (`--cr-color-chart-1` to `8`, light and dark), a legend from two series, hover and keyboard tooltips announced to screen readers, a "Show data" table, value formatting through `Intl.NumberFormat` options, and growing/drawing animations that stop when reduced motion is requested.
- 703ca97: Add cr-tooltip, a short text hint around a button, a link or a cr-button following the W3C tooltip pattern: shown on keyboard focus and after a short hover delay, hoverable, closed with Escape from anywhere, and exposed as the trigger's description. It grows out of the trigger side with a slight spring, at full size straight away when less motion is requested. The cr-icon-button tooltip now shares the same styles and motion.
- 5a6f085: Add cr-switch, a form-associated on/off switch built on a native checkbox with role="switch": the knob stretches while it slides and its cross morphs into a check mark, with no motion when less is requested.
- d3e1938: cr-select gains opt-in multiple selection (values array, checkbox options, list stays open, every value sent with the form) and an opt-in search field that filters options ignoring accents and case. Without these props it stays a simple list.
- 5db93c0: Add cr-menu (W3C menu button pattern) and an animation prop shared by cr-menu and cr-select: fade, anchor-pop, turn-over, card-deal, drum-roll, outline-trace and tile-build, with a plain fade under reduced motion.
- 77f34e1: Add cr-weather (React CrWeather), a frosted glass card where the weather happens on the glass, behind the application's content: condition is clear (default, a soft sun and a glint sweeping the glass), rain (drops bead, merge and run down leaving trails), storm (heavy rain, no lightning), fog (condensation the pointer wipes away, which slowly fogs over again), frost (ice crystals growing in from the edges), heat (a rising warm glow and shimmering highlights) or wind (streaks, specks and leaves blown across); changing it cross-fades between effects. Everything is drawn in one canvas, only while the card is on screen, the tab visible and the animation not paused. The glass is opaque enough, and its backdrop filter narrows what is behind it, for text in --cr-color-text to keep 4.5:1 on every frame, in the light and dark themes; colours can be changed with --cr-weather-glass, --cr-weather-tint and --cr-weather-warm. The weather layer is hidden from screen readers; the same pause button as cr-background (now shared) and the paused prop stop it, it starts paused on a still frame when less motion is requested, and in forced colours the glass becomes a plain Canvas panel without the effect.
- f043e97: Add cr-sparkline, a small inline line chart (line or area) drawn at its real pixel size. It is an image named by its required label and a summary of the values in the page language (last value, minimum, maximum, trend). The line draws itself on first display and, when values change, morphs point by point to the new ones (interpolated in JavaScript, so it works in every browser); no drawing and no morph when less motion is requested.
- 87c19a1: Add cr-number, an inline number that animates when its value changes: roll (odometer, default), flap (split-flap board), blur (the number slides away with a motion blur), stagger (changed digits swap one by one with a spring), decode (digits scramble then lock in) and count (counts to the new value, tinted green or red with a fading arrow). It is formatted with Intl.NumberFormat in the component language with decimals digits; separators stay still and only digits animate. It inherits the font size, weight and colour around it. The server HTML already shows the formatted value, nothing moves on first render or when less motion is requested, and screen readers and copy read a hidden final value, never the intermediate digits.
- 5ac45e5: Add cr-rating, a form-associated star rating built as a radio group (single Tab stop, arrow keys that wrap, Home and End), each star named "3 stars out of 5", with a visible label, value, max, disabled and readonly (shown as an image named "Rating: 4 out of 5"). Stars fill in a wave up to the chosen one, which bounces, and hovering previews a rating; no motion when less motion is requested.
- 5a24a6f: Add an `animation` prop to cr-otp: pop (default, unchanged), bounce (the digit drops in, the box squashes and bounces back, boxes hop when complete), stretch (a single focus ring stretches from box to box, then wraps the whole code), spin (digits roll in like a slot-machine reel and spin again in a wave when complete), merge (when complete, the boxes slide together into one rounded success bar), zoom (the digit zooms in from big, a shine sweeps across when complete) and tint (the box fills with colour from the bottom, turning green when complete). A pasted code arrives as a quick cascade, Backspace undoes the complete state, nothing moves when less motion is requested, and the single real input stays the only control screen readers see.
- fd486d6: Add cr-pagination: a navigation landmark named "Pagination" with previous and next arrows, page numbers named "Page 4", the current one marked with aria-current="page", and an ellipsis for long ranges (1 … 4 5 6 … 20). With an href template ("/products?page={page}") every page is a real link, so Ctrl/Cmd+click and middle click are native; without it, buttons emit crChange. The ringed highlight of the current page slides to the new number; no slide when less motion is requested.
- a3e2104: Add cr-command-palette: a modal dialog (native dialog) opened with Ctrl+K / ⌘K (shortcut, on by default) or open, holding a combobox that filters child option elements, accent and case insensitive, grouped under headings with data-group. Up/Down (skipping disabled commands), Enter and Escape follow the APG combobox pattern with aria-activedescendant; "No results" reuses cr-empty-state in a status region; focus goes back to where it was on close. Emits crSelect and crClose. The dialog drops in with a spring and the active highlight slides between rows; neither moves when less motion is requested. readOptions now also reads data-group.
- 0ad3dbd: cr-command-palette: the letters that match the search turn bold and coloured, like in cr-select (`match` part).
- 35da46a: Add cr-badge, a small status or count pill: slotted text, neutral, primary, success and danger variants (tinted background and same-hue text at 4.5:1 or more), and an optional count that rolls through the numbers in between like an odometer when it changes (jumping straight to the value when less motion is requested). Screen readers read the final number only; with live, the badge becomes a polite status region that announces each change. countUp (shared with cr-segmented counters) can now start from a given number.
- dc4e9f0: Add cr-quantity, a form-associated quantity picker: a number between round − and + buttons in a pill, following the APG spinbutton pattern (arrows, Page Up/Down, Home/End, typed numbers committed on Enter or blur and clamped). Props: label, name, value, min, max, step, hint, error, required, disabled, error-animation and animation: press (default, the button squishes and the number pops up), slide (the number slides in from the tapped side), ripple (a ripple from the button reveals the number), stretch (the pill stretches toward the button, the number wobbles), spin (the glyph turns half a turn, the number flips over) or halo (a glow ring bursts, the number zooms down). Range, step and required errors are translated; the buttons are named after the label, stay focusable with aria-disabled at the bounds, and button changes are announced through a polite live region. crInput fires on every new value, crChange on every committed one. Nothing moves when less motion is requested, and numbers never fade in from transparent.
- 628f8e0: cr-select gains opt-in server-side search: with `remote` (alongside `searchable`) the list no longer filters locally and emits `crSearch` 300 ms after the last keystroke; `loading` shows and announces "Recherche en cours…". Chosen options keep their label in the button when they leave the results.
- 9b7280f: cr-select with searchable highlights the letters of each option that match the search (bold, theme colour, ignoring accents and case like the filter), exposed as ::part(match).
- 82d4cc2: Add cr-search, an animated search field with four variants (outline, filled, underline, and expand where a round magnifier button stretches into the field): the magnifier morphs into a clear arrow on focus, placeholder words roll (at most four times), recent searches show as chips that fly into the field, and a "no results" state where the magnifier shakes and a "?" pops up. cr-loader gains variant="search", a gliding magnifier.
- 0b52a64: Add cr-date-picker, a form-associated date field: typing in the page language format (DD/MM/YYYY in French, MM/DD/YYYY in English, shown as a hint) or picking from a calendar dialog following the WAI-ARIA APG Date Picker Dialog pattern (arrows by day and week, Page Up/Down by month, Shift for a year, Home/End within the week, Escape returns focus to the button). ISO value, min, max and required with built-in validation messages; month and weekday names come from Intl, weeks start on Monday in French. Months slide in from the side of navigation and the selected day pops, without motion when less motion is requested.
- 9e586dd: Add cr-grid-layout and cr-grid-item: a grid of items users rearrange by dragging a handle (or by holding the click anywhere on a card) and resize from the corner, with grid cells and a drop placeholder shown while dragging, other items moving aside then compacting upwards, keyboard moves and resizes with announcements, localStorage persistence, reset(), first-free placement for new items, removable items and full-width stacking on narrow screens.
- 09cec26: cr-table: column sorting (`sortable`, S key, `sort` prop, `crSortChange`), row selection (`selectable`, `selected`, `rowKey`, `crSelectionChange`), clickable rows through a real button in the `primary` column (`crRowClick`), value formatting that keeps raw values for sorting (`format`), and custom cells filled by `slot="<key>-<id>"` children (`slot` columns).
- 1011ebb: Add cr-table: a real table whose columns each user can reorder (drag or Alt + arrows), resize (handle, Shift + arrows, Enter or double-click to fit), pin to the left and hide, with three row densities, a reset button, a layout summary, announced actions and optional localStorage persistence (storageKey, crLayoutChange). Five styles (default, striped, cards, minimal, grid), sticky header and coloured status badges per column.
- a88b956: Theming takes one variable: --cr-color-primary. Hover, subtle background, readable text, focus and the text color on primary are derived in CSS, and the cr-theme class scopes a theme to one area. Components use the readable text shade for text, borders and focus.
- 6c1fc4d: Add an opt-in dark theme. `@cristal-ui/tokens/tokens-dark.css` (also shipped as `@cristal-ui/react/tokens-dark.css`) gives dark values to surface, text, muted text, borders, disabled states, danger, success, overlay and shadow, and sets `color-scheme: dark`, under `:root[data-theme='dark']` and the `cr-theme-dark` class; nothing changes without them, whatever the system preference. The primary colour stays the brand colour; primary-text, focus and the new primary-indicator token (stars, slider, switch, radio, checkbox, loader, sparkline, drop zones) switch to a light shade of it, and primary-subtle mixes with the dark surface. Status texts of badges, chips, inputs, numbers and codes now use the new text-lightness tokens, so they stay readable in both themes, and the icon button badge text follows the danger colour. Text keeps 4.5:1 and borders, focus and indicators 3:1 in dark.
- 7fcf1ec: cr-drawer gets `variant="floating"`: the panel floats away from the screen edges with rounded corners. With `movable`, users move it by dragging its header, or with the arrow keys on its handle (Shift for bigger steps); with `resizable`, they resize it from its bottom corner on the page side, with the pointer or the arrow keys (minimum 280 × 200 px). It stays on screen and gets back its edge and size when it closes.
- 4fe8735: Form fields show French validation messages automatically and focus the first invalid field on submit. cr-select is now a custom accessible listbox (W3C combobox pattern) shown above the page. Violet is the default primary color.

### Patch Changes

- ee59d15: cr-drawer slides in from its edge when it opens and back out when it closes, with a fading backdrop (no motion with reduced motion).
- 6303cc3: cr-table renders large row sets 100 rows at a time and adds more while scrolling, with aria-rowcount announcing the total. cr-grid-item makes its body focusable (region named by the item label) when the content overflows, so it can be scrolled from the keyboard.
- Updated dependencies [0b8113e]
- Updated dependencies [a8c3473]
- Updated dependencies [a2377f2]
- Updated dependencies [523e0a0]
- Updated dependencies [a88b956]
- Updated dependencies [6c1fc4d]
- Updated dependencies [4fe8735]
  - @cristal-ui/tokens@0.1.0
