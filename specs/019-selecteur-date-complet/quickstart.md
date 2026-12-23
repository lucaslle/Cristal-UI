# Guide de validation : sélecteur de date plus complet

Prérequis : `pnpm install`, Docker pour Firefox et le moteur de Safari. Détails des réglages dans [le contrat](contracts/date-complete.md), règles dans [le modèle](data-model.md).

## 1. Logique pure

```bash
pnpm --filter @cristal-ui/core exec vitest run --maxWorkers=2 test/date.test.ts test/date-range.test.ts test/time.test.ts test/calendar-state.test.ts test/date-time.test.ts
```

Attendu : tout passe. Sont couverts les jours indisponibles, l'état du calendrier avec un et deux mois, les horaires d'un jour borné et l'ordre des problèmes.

## 2. Comportement dans les trois moteurs

```bash
pnpm --filter playground-next browser --project=e2e --project=firefox --project=webkit --workers=2 tests/date-unavailable.spec.ts tests/date-months.spec.ts tests/date-time.spec.ts
```

Attendu : zéro échec, aucun test écarté.

## 3. Rien n'a bougé dans l'existant

```bash
pnpm --filter playground-next browser --project=e2e --project=firefox --project=webkit --workers=2 tests/date-picker.spec.ts tests/date-range.spec.ts tests/time-picker.spec.ts tests/temporal-a11y.spec.ts
```

Attendu : zéro échec, et `git diff main` ne montre aucun test existant modifié dans les trois premiers fichiers (SC-007) ; `date-range.spec.ts` en gagne un, sur le message affiché trop tôt. Les captures existantes ne changent pas, sauf `cr-color-picker` et `cr-context-menu` ouverts, qui défilent autrement dans une page plus longue.

## 4. À la main

1. **Livraison** : ouvrir le sélecteur qui bloque les week-ends et le 25 décembre 2026. Aller du vendredi au samedi avec la flèche droite : le samedi prend le focus, Entrée ne fait rien. Taper `25/12/2026`, quitter : le message s'affiche.
2. **Congés** : plage sur deux mois, choisir le 20 mars puis le 10 avril en deux clics. Réduire la fenêtre sous 660 px, calendrier ouvert : un seul mois reste, le jour focalisé est visible.
3. **Rendez-vous** : taper `12/1/2027`, Tab deux fois (le bouton du calendrier, puis l'heure) : aucun message. Taper `14h30`, envoyer : `2027-01-12T14:30`. Effacer l'heure et envoyer : le message dit qu'elle manque, et le focus y va.
4. **Lecteur d'écran** (NVDA ou VoiceOver) : le samedi est annoncé comme indisponible ; les deux saisies sont annoncées « Rendez-vous date » et « Rendez-vous heure ».
