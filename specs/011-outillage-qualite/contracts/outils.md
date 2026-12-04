# Contrat : commandes, fichiers publiés et étapes de CI

## Commandes

| Commande | Effet | Code de sortie |
|---|---|---|
| `pnpm check:lines` | Vérifie la règle des 200 lignes ([data-model](../data-model.md#règle-des-200-lignes)). | 1 si un fichier atteint 200 lignes, avec la liste |
| `pnpm --filter @cristal-ui/core sizes` | Mesure, affiche le rapport, compare aux seuils. Avec `--json <fichier>` : écrit les mesures. Avec `--report <fichier>` : écrit aussi le rapport Markdown. Avec `--baseline <sizes.json>` : ajoute l'écart. | 1 si un composant dépasse son seuil ou n'en a pas |
| `pnpm --filter @cristal-ui/core sizes --update` | Ajoute les seuils manquants (poids + 10 %). | 0 |
| `pnpm --filter playground-next test:visual` | Compare les captures dans le conteneur Playwright. | 1 au premier écart |
| `pnpm --filter playground-next visual:update` | Régénère les références dans le même conteneur. | 0 |

`test:e2e` reste inchangé : il ne lance pas les captures.

## Fichiers publiés par `@cristal-ui/core`

| Fichier | Format | Champ de `package.json` |
|---|---|---|
| `custom-elements.json` | Custom Elements Manifest (sortie Stencil) | `"customElements"` |
| `vscode-data.json` | HTML Custom Data 1.1 | aucun : référencé par `html.customData` |

Les deux sont produits par `stencil build`. Ils ne sont pas versionnés dans le dépôt (comme `dist`), mais ils sont présents dans l'archive npm.

**Garantie pour la développeuse** (FR-014 à FR-017) : avec

```json
{ "html.customData": ["./node_modules/@cristal-ui/core/vscode-data.json"] }
```

dans `.vscode/settings.json`, la saisie de `<cr-` propose dans VS Code :
- toutes les balises publiques et les icônes ;
- puis leurs attributs ;
- puis les valeurs permises.

C'est vrai dans un fichier `.html`, un template Vue et un template Angular en fichier séparé. Chaque proposition a une description et deux liens vers la doc.

## Étapes de CI (`.github/workflows/ci.yml`)

| Job | Étape | Quand | Échec si |
|---|---|---|---|
| `build` | `pnpm check:lines` | toujours, en premier | un fichier ≥ 200 lignes |
| `build` | `sizes`, rapport dans le résumé et dans un commentaire de la PR | après `pnpm build` | un seuil dépassé ou manquant |
| `build` | envoi de `sizes.json` en artefact | sur `main` | — |
| `visual` (conteneur `mcr.microsoft.com/playwright:v1.65.0-noble`) | installation, build, `test:visual` | en parallèle de `build` | une image diffère, une référence manque, une balise n'est pas couverte |
| `visual` | envoi de `test-results` en artefact | en cas d'échec | — |

Droits du workflow : `contents: read`, `pull-requests: write` (commentaire), `actions: read` (artefact de `main`).

## Documentation

| Page | Ajout |
|---|---|
| Chaque page de composant (`ApiReference`) | Ligne « Poids » : compressé, version publiée |
| « Formulaires » | `ApiReference` de `cr-field`, `cr-fieldset`, `cr-error-summary` (pour le lien de l'éditeur) |
| « Installation » | Section « Autocomplétion dans l'éditeur » : la ligne `html.customData`, pour HTML, Vue et Angular |
| `README.md`, section « Développement » | Captures : quand et comment régénérer ; poids : relever un seuil ; limite de 200 lignes |

Les pages de la doc existent en français et en anglais ; le README est en français, comme aujourd'hui.
