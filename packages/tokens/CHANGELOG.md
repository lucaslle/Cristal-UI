# @cristal-ui/tokens

## 0.2.1

No changes in this release.

## 0.2.0

### Minor Changes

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

## 0.1.1

No changes in this release.

## 0.1.0

### Minor Changes

- 0b8113e: Add cr-input, cr-select and cr-checkbox form fields, cr-dialog and cr-drawer built on the native dialog element, and cr-card. New tokens for border, muted text, overlay, shadow and large radius.
- a8c3473: Add four components: cr-confirm (a risky action's button turns into an inline question with Confirm and Cancel, focus on Cancel, Escape restores the button), cr-hover-card (link preview opened on hover after a delay or on keyboard focus, hoverable, closed with Escape), cr-code-block (code with a Copy button announced to screen readers, keyboard-scrollable) and cr-kbd (keys and shortcuts, Mod shown as ⌘ on Mac and Ctrl elsewhere). New token `--cr-font-mono`.
- a2377f2: Add cr-button with primary, secondary, outline and link variants, sizes (xs, s, m, l), disabled and loading states, start/end icon slots, full-width option and native form submit/reset.
- 523e0a0: Add cr-chart: grouped columns, horizontal bars, lines, areas and donut, with a colour-blind-checked palette (`--cr-color-chart-1` to `8`, light and dark), a legend from two series, hover and keyboard tooltips announced to screen readers, a "Show data" table, value formatting through `Intl.NumberFormat` options, and growing/drawing animations that stop when reduced motion is requested.
- a88b956: Theming takes one variable: --cr-color-primary. Hover, subtle background, readable text, focus and the text color on primary are derived in CSS, and the cr-theme class scopes a theme to one area. Components use the readable text shade for text, borders and focus.
- 6c1fc4d: Add an opt-in dark theme. `@cristal-ui/tokens/tokens-dark.css` (also shipped as `@cristal-ui/react/tokens-dark.css`) gives dark values to surface, text, muted text, borders, disabled states, danger, success, overlay and shadow, and sets `color-scheme: dark`, under `:root[data-theme='dark']` and the `cr-theme-dark` class; nothing changes without them, whatever the system preference. The primary colour stays the brand colour; primary-text, focus and the new primary-indicator token (stars, slider, switch, radio, checkbox, loader, sparkline, drop zones) switch to a light shade of it, and primary-subtle mixes with the dark surface. Status texts of badges, chips, inputs, numbers and codes now use the new text-lightness tokens, so they stay readable in both themes, and the icon button badge text follows the danger colour. Text keeps 4.5:1 and borders, focus and indicators 3:1 in dark.
- 4fe8735: Form fields show French validation messages automatically and focus the first invalid field on submit. cr-select is now a custom accessible listbox (W3C combobox pattern) shown above the page. Violet is the default primary color.
