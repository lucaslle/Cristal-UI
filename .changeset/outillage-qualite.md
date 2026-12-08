---
'@cristal-ui/core': minor
---

<!-- fr -->
Autocomplétion dans l'éditeur et poids des composants.

- Le paquet contient `custom-elements.json`, la description standard des éléments (balises, attributs, valeurs, événements, zones stylables, variables CSS), déclarée par le champ `customElements`.
- Il contient aussi `vscode-data.json` : avec `"html.customData": ["./node_modules/@cristal-ui/core/vscode-data.json"]` dans `.vscode/settings.json`, VS Code propose les balises `cr-*`, leurs attributs et leurs valeurs, avec un lien vers la documentation, en HTML, en Vue et dans les templates Angular.
- La documentation indique le poids compressé de chaque composant.

<!-- en -->
Editor autocompletion and component sizes.

- The package contains `custom-elements.json`, the standard description of the elements (tags, attributes, values, events, styling parts, CSS variables), declared by the `customElements` field.
- It also contains `vscode-data.json`: with `"html.customData": ["./node_modules/@cristal-ui/core/vscode-data.json"]` in `.vscode/settings.json`, VS Code suggests the `cr-*` tags, their attributes and their values, with a link to the documentation, in HTML, Vue and Angular templates.
- The documentation gives the compressed size of each component.
