# Quickstart : valider les tokens complets et les variables documentées

## Prérequis

- Une seule suite lourde à la fois : `pgrep -fa 'pytest|vitest'` doit être vide, en ignorant les boucles d'attente.
- Node 22, pnpm, Docker (captures de la spec 011).

## Build et tests

```bash
pnpm install --frozen-lockfile
pnpm check:lines
pnpm build
pnpm --filter @cristal-ui/core exec vitest run --maxWorkers=2
pnpm --filter @cristal-ui/core sizes
pnpm --filter playground-next visual        # sans --update-snapshots : aucune image ne doit changer
cd playground/next && npx playwright test --project=e2e --workers=2
```

## Scénarios à voir passer

| Scénario | Où | Résultat attendu |
|---|---|---|
| Rendu par défaut | captures de la spec 011 | 194 images identiques, sans régénération (SC-001) |
| Rayons à 0 | `tokens.spec.ts` sur `/captures` | plus aucun coin arrondi, sauf `50%` et les détails listés (SC-003) |
| Rayon pilule changé | idem | pastilles, étiquettes, contrôle segmenté… suivent |
| Ombres changées | idem, deux thèmes | toutes les ombres portées neutres suivent (SC-002) |
| Durées doublées | `tokens.spec.ts` | les transitions du bouton, d'un champ, du menu, de la liste et du tiroir durent le double (SC-006) |
| Animations réduites | idem | aucune transition, quelle que soit la durée réglée |
| Empilement | `tokens.spec.ts` | infobulle et notifications sous un en-tête de `z-index` 1500, puis devant lui après `--cr-z-toast: 2000` |
| Variables sur un conteneur | `component-variables.spec.ts` | les 27 composants suivent dans le conteneur, pas en dehors (SC-005) |
| Variable de composant et token | idem | la variable du composant l'emporte |
| Variables documentées | test Vitest sur `docs-json` | chaque variable réglable a son `@prop`, aucune interne (SC-004) |
| Avertissement | `grep` | plus de `--cr-color-warning, #` dans les styles |
| Pilule en dur | `grep` | zéro `999px` dans les styles des composants (SC-002) |

## Vérification à la main

1. Lancer la doc (`NODE_OPTIONS=--max-old-space-size=2048`) et ouvrir :
   - la page « Thème » : les nouvelles familles de tokens, dans les deux thèmes ;
   - les pages Bouton, Carte, Modale, Tableau et Champ texte : la section « Variables CSS ».

   En français et en anglais.
2. Arrêter le serveur.

Le contrat est dans [contracts/tokens-et-variables.md](contracts/tokens-et-variables.md), et l'inventaire dans [data-model.md](data-model.md).
