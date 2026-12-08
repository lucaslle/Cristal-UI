# Quickstart : valider la plage de dates et le sélecteur d'heure

## Prérequis

- Une seule suite lourde à la fois : `pgrep -fa 'pytest|vitest'` doit être vide, en ignorant les boucles d'attente. Le conteneur des captures compte comme une suite lourde.
- Node 22, pnpm, Docker (captures de la spec 011).
- Build local du playground en mode compile (`next build --experimental-build-mode=compile`) si `next build` échoue à la génération statique (constaté depuis la spec 013).

## Build et tests

```bash
pnpm install --frozen-lockfile
pnpm check:lines
pnpm build
pnpm --filter @cristal-ui/core exec vitest run --maxWorkers=2
pnpm --filter @cristal-ui/core sizes
pnpm --filter playground-next visual
cd playground/next && npx playwright test --project=e2e --workers=2
```

## Scénarios à voir passer

| Scénario | Fichier | Résultat attendu |
|---|---|---|
| Saisie fr | `date-range.spec.ts` | « 1/3/2025 » et « 15/03/2025 » → « 01/03/2025 », « 15/03/2025 » ; envoi `-start=2025-03-01`, `-end=2025-03-15` |
| Calendrier | `date-range.spec.ts` | 1er puis 15 : début, fin et jours compris marqués (`aria-selected`, forme), fermeture ; 15 puis 1er : remis dans l'ordre |
| Bornes | `date-range.spec.ts` | jours hors bornes barrés et désactivés |
| Erreurs | `date-range.spec.ts` | fin manquante, fin avant début : envoi bloqué, message sur la saisie fautive |
| Noms | `date-range.spec.ts` | « Période de commande, du » et « …, au », format décrit |
| Mêmes dates que le sélecteur | `date-range.spec.ts` | un jeu de saisies fr et en donne le même affichage dans les deux champs (SC-004) |
| Raccourcis | `date-range.spec.ts` | horloge au 10 mars 2025 : « 7 derniers jours » = 4–10 mars, en deux actions ; raccourci propre ; choisi marqué ; hors bornes désactivé ; libellés anglais |
| Heure fr / en | `time-picker.spec.ts` | « 14h30 » → « 14:30 » ; « 2:30 pm » → « 2:30 PM », envoi `14:30` |
| Liste | `time-picker.spec.ts` | flèches puis Entrée choisit, focus dans la saisie ; horaire le plus proche mis en avant ; bornes 9–19 h |
| Erreurs heure | `time-picker.spec.ts` | « 20:00 » : message des bornes ; « 25:10 » : message de format |
| Réglages communs, reset, restauration | suites `fields-*`, `field-*` | les 18 champs passent |
| Accessibilité | `temporal-a11y.spec.ts` | axe sans violation, 6 états, ouvert, 2 thèmes |
| Sélecteur de date inchangé | `date-picker.spec.ts`, captures | sans modification, identiques |
| Logique | Vitest | `date-range.test.ts`, `time.test.ts` |

## Vérification à la main

1. Lancer la doc : pages « Plage de dates » et « Sélecteur d'heure », en français et en anglais ; la page « Formulaires » compte 18 champs.
2. Arrêter le serveur.

Le contrat est dans [contracts/champs-temporels.md](contracts/champs-temporels.md), les règles dans [data-model.md](data-model.md).
