# Quickstart : valider `toast()` et `ask()`

## Prérequis

- Une seule suite lourde à la fois : `pgrep -fa 'pytest|vitest'` doit être vide.
- Node 22, pnpm.

## Tests

```bash
pnpm install --frozen-lockfile
pnpm --filter @cristal-ui/tokens --filter @cristal-ui/core --filter @cristal-ui/react build
pnpm --filter @cristal-ui/core exec vitest run --maxWorkers=2
cd playground/next && NODE_OPTIONS=--max-old-space-size=2048 pnpm build
npx playwright test --workers=2 tests/toast.spec.ts tests/ask.spec.ts tests/toast-action.spec.ts tests/toast-close.spec.ts
npx playwright test --workers=2
```

La dernière commande relance toute la suite. Les tests actuels du bandeau, de la zone de notifications, de la modale et de la confirmation en une ligne doivent passer sans modification (SC-006).

## Scénarios à voir passer (page `/notifications`)

| Scénario | Fichier | Résultat attendu |
|---|---|---|
| Un appel « réussite » sans zone dans la page | `toast.spec.ts` | Une zone est créée, vide avant le message, et la notification s'y affiche ; le focus n'a pas bougé |
| Notification « info » sans durée | `toast.spec.ts` | Fermée seule après 5 s (horloge simulée) |
| Notification « erreur » sans durée | `toast.spec.ts` | Toujours là après 10 s |
| 5 appels rapprochés | `toast.spec.ts` | 3 visibles, les 2 autres entrent à mesure des fermetures |
| Message `<img src=x onerror=…>` | `toast.spec.ts` | Affiché tel quel, aucun élément `img` créé |
| Zone déjà posée à la main | `toast.spec.ts` | La notification y arrive, à côté du bandeau de la page |
| Modale ouverte puis notification | `toast.spec.ts` | La notification est visible au-dessus du fond assombri, et son texte est dans la zone annoncée de la modale |
| `ask()` ouvert depuis un raccourci | `ask.spec.ts` | `role="alertdialog"`, nom = question, description = explication, focus sur Annuler |
| Confirmer / Annuler / Échap / clic à côté | `ask.spec.ts` | `true`, puis `false` trois fois ; le focus revient à l'élément d'avant |
| Deux `ask()` à la suite | `ask.spec.ts` | La seconde s'ouvre après la réponse à la première |
| Page en anglais | `ask.spec.ts` | « Confirm » et « Cancel » |
| Action « Annuler » activée au clavier | `toast-action.spec.ts` | `onAction` appelée une fois, fermeture avec `'action'`, annonce « Action disponible » |
| `close()` sur une notification affichée, puis sur une en attente | `toast-close.spec.ts` | `closed` résolu avec `'code'` une fois ; celle en attente ne s'affiche jamais |
| axe, 1 et 3 notifications, avec et sans action, confirmation ouverte, thèmes clair et sombre | `toast.spec.ts`, `ask.spec.ts` | Aucune violation |

## Vérification à la main

1. Lancer la doc (`NODE_OPTIONS=--max-old-space-size=2048`) et ouvrir les pages « Alerte » et « Confirmation » : les démos par code fonctionnent en français et en anglais.
2. Arrêter le serveur.

Le contrat détaillé est dans [contracts/toast-ask-api.md](contracts/toast-ask-api.md), et les états dans [data-model.md](data-model.md).
