# Quickstart : valider l'outillage qualité

## Prérequis

- Une seule suite lourde à la fois : `pgrep -fa 'pytest|vitest'` doit être vide.
- Node 22, pnpm, Docker (pour les captures).

## Build et tests

```bash
pnpm install --frozen-lockfile
pnpm check:lines
pnpm build
pnpm --filter @cristal-ui/core exec vitest run --maxWorkers=2
pnpm --filter @cristal-ui/core sizes
pnpm --filter playground-next test:visual
cd playground/next && npx playwright test --workers=2
```

## Scénarios à voir passer

| Scénario | Comment | Résultat attendu |
|---|---|---|
| Captures stables | `test:visual` lancé 10 fois sans changement | 0 échec (SC-003) |
| Couleur de token changée | Essai jetable : changer `--cr-color-border`, rebuild, `test:visual` | Échec de chaque composant à bordure, images attendue, obtenue et différence dans `test-results` (SC-002) |
| Bordure décalée d'un pixel | Essai jetable sur un champ | Échec de ce champ |
| Nouveau composant sans capture | Essai jetable : retirer un cadre de `/captures` | Le test de couverture nomme la balise |
| Changement voulu | `visual:update`, puis `test:visual` | Passe ; les nouvelles images sont dans le diff |
| Seuil dépassé | Essai jetable : abaisser le seuil d'un composant sous son poids | `sizes` échoue en nommant le composant, son poids et son seuil |
| Composant sans seuil | Retirer une clé, `sizes`, puis `sizes --update` | Échec, puis la clé revient avec le poids + 10 % |
| Rapport dans la PR | Ouvrir la PR | Commentaire et résumé du job avec les poids, l'écart avec `main` et les seuils |
| Fichier trop long | Essai jetable : porter un fichier CSS à 200 lignes | `check:lines` le nomme avec son nombre de lignes |
| Découpage CSS | Après le découpage, `test:visual` sans régénération | 0 image différente (SC-006) |
| Données pour l'éditeur | Test Vitest sur `vscode-data.json` | Toutes les balises et icônes, descriptions, deux liens, valeurs `s`, `m`, `l` sur `cr-input[size]` |
| Poids dans la doc | Build de la doc avec le réseau | La ligne « Poids » apparaît sur une page de composant, en français et en anglais |

## Vérification à la main

1. **Éditeur** (SC-005) : dans un projet vierge, `npm i @cristal-ui/core`, puis suivre la section « Autocomplétion » de la page « Installation ». Dans VS Code, taper `<cr-` successivement dans :
   - un fichier `.html` ;
   - un fichier `.vue` ;
   - un template Angular en `.html`.

   Attendu : les balises sont proposées, puis les attributs, puis les valeurs de `size`. Chaque proposition a sa description et ses liens.
2. **Durée de la CI** (SC-007) : comparer la durée de la PR à celle de la PR #59 (environ 9 minutes). L'écart doit rester sous 5 minutes.

Le contrat est dans [contracts/outils.md](contracts/outils.md), et les formats de fichiers dans [data-model.md](data-model.md).
