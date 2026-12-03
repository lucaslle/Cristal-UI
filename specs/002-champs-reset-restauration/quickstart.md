# Quickstart : valider la réinitialisation et la restauration

## Prérequis

- Une seule suite lourde à la fois : `pgrep -fa 'pytest|vitest'` doit être vide.
- Node 22, pnpm.

## Tests

```bash
pnpm install --frozen-lockfile
pnpm --filter @cristal-ui/tokens --filter @cristal-ui/core --filter @cristal-ui/react build
pnpm --filter @cristal-ui/core exec vitest run --maxWorkers=2
cd playground/next && NODE_OPTIONS=--max-old-space-size=2048 pnpm build
npx playwright test --workers=2 tests/fields-reset.spec.ts tests/fields-restore.spec.ts
npx playwright test --workers=2
```

La dernière commande relance toute la suite : les tests de la spec 001 doivent passer sans modification (SC-006).

## Scénarios à voir passer

| Scénario | Fichier | Résultat attendu |
|---|---|---|
| Recherche saisie puis formulaire réinitialisé | `fields-reset.spec.ts` | Champ et valeur envoyée vides, texte indicatif visible |
| Valeur posée par la page après l'affichage, saisie, réinitialisation, sur les 16 champs | `fields-reset.spec.ts` | Retour à la valeur posée par la page, sans erreur ni signal |
| Erreur `error` posée par le code, puis réinitialisation | `fields-reset.spec.ts` | L'erreur reste |
| `cr-search` dans un `fieldset disabled` | `fields-reset.spec.ts` | Non atteignable au Tab, valeur non envoyée |
| 16 champs remplis, lien vers une autre page, retour | `fields-restore.spec.ts` | 13 champs retrouvent leur valeur (affichée et envoyée), les 4 cas sensibles sont vides, aucune erreur visible |
| Restauration puis réinitialisation | `fields-restore.spec.ts` | Retour à la valeur de départ, pas à la valeur restaurée |

## Vérification à la main

1. Lancer le playground (`NODE_OPTIONS=--max-old-space-size=2048`), ouvrir `/champs/restauration`.
2. Remplir quelques champs, cliquer le lien, revenir avec « Précédent » : les valeurs sont là.
3. Arrêter le serveur.

La restauration au rechargement (`goBack` sans cache de pages) est celle que Playwright exerce. Dans un navigateur ordinaire, le retour peut passer par le cache de pages, qui garde tout sans restauration.

Le contrat détaillé est dans [contracts/field-reset-restore.md](contracts/field-reset-restore.md), et les règles par champ dans [data-model.md](data-model.md).
