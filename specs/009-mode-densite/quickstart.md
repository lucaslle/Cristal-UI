# Quickstart : valider le mode densité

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

## Scénarios à voir passer (page `/densite`)

| Scénario | Fichier | Résultat attendu |
|---|---|---|
| Sans classe | captures | 194 images identiques |
| Back-office en compact | `density.spec.ts` | champs et boutons à 36 px, options à 30, lignes du tableau à 4 px de marge, cartes et alertes un cran plus serrées |
| Paiement en confortable | `density.spec.ts` | champs et boutons à 48 px, marges un cran plus grandes |
| Partie intérieure en normal | `density.spec.ts` | valeurs d'aujourd'hui |
| Bouton `size="l"`, champ `size="m"`, bloc de champs | `density.spec.ts` | gardent leur taille |
| Tableau sans densité, puis choix « confortable » | `density.spec.ts` | compact, puis confortable mémorisé |
| Lignes visibles | `density.spec.ts` | au moins 20 % de lignes et de champs en plus en compact (SC-002) |
| Cibles en compact | `density-a11y.spec.ts` | toutes à 24 × 24 px ou espacées (SC-003) |
| Contour de focus | `density-a11y.spec.ts` | entier dans les 3 densités |
| axe | `density-a11y.spec.ts` | 0 violation, 3 densités × 2 thèmes |
| Densité effective du tableau | Vitest | propriété, puis choix mémorisé, puis conteneur, puis normal |

## Vérification à la main

1. Lancer la doc et ouvrir la page « Densité » en français et en anglais : la démonstration bascule entre les trois niveaux.
2. Arrêter le serveur.

Le contrat est dans [contracts/densite.md](contracts/densite.md), et les crans dans [data-model.md](data-model.md).
