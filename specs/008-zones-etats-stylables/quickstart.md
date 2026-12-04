# Quickstart : valider les zones et états stylables

## Prérequis

- **Une seule suite lourde à la fois** : `pgrep -fa 'pytest|vitest'` doit être vide, en ignorant les boucles d'attente.
- **Outils** : Node 22, pnpm, Docker (captures de la spec 011).
- **Branche** : la PR #61 (spec 007) est fusionnée, et la branche est rebasée sur `main`.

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

| Scénario | Fichier | Résultat attendu |
|---|---|---|
| Champ obligatoire vide, jamais touché | `field-states.spec.ts` | `invalid`, `required`, `empty`, sans `user-invalid` |
| Sortie après modification, envoi refusé | idem | `user-invalid` en plus |
| Erreur du code posée puis retirée | idem | entre puis quitte `invalid` et `user-invalid` |
| Saisie dans un champ vide | idem | quitte `empty` |
| `reset` du formulaire | idem | quitte `user-invalid` |
| Désactivé, en lecture seule | idem | `disabled`, `readonly` ; lecture seule jamais `invalid` |
| Une règle `:state(user-invalid)` | idem | tous les champs en erreur la prennent après un envoi refusé (SC-004) |
| 9 panneaux ouverts (souris, clavier, code) | `component-states.spec.ts` | `open`, puis plus `open` après Échap, choix ou clic dehors |
| Case cochée, indéterminée ; interrupteur | idem | `checked` ; `indeterminate` sans `checked` |
| Bouton en chargement, bouton-icône pressé | idem | `loading`, `pressed`, `disabled` |
| Fichier glissé, élément de grille déplacé | idem | `drag-over`, `dragging` |
| Zones du tableau, de la grille, du nombre, des étapes | `parts.spec.ts` | chaque règle `::part()` s'applique à sa partie seulement, y compris les en-têtes épinglés et les lignes chargées ensuite |
| Rendu par défaut | captures de la spec 011 | 194 images identiques (SC-005) |
| Documentation | build de la doc | sections « États » et nouvelles zones, en français et en anglais (SC-006) |

## Vérification à la main

1. Lancer la doc et ouvrir dans les deux langues :
   - la page « Thème » (section des états) ;
   - les pages Champ texte, Liste déroulante, Case à cocher, Tableau et Grille.

   Vérifier les sections « États » et les zones.
2. Arrêter le serveur.

Le contrat est dans [contracts/etats-et-zones.md](contracts/etats-et-zones.md), et le détail dans [data-model.md](data-model.md).
