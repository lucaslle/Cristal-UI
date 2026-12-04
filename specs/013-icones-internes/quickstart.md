# Quickstart : valider les icônes internes

## Prérequis

- Une seule suite lourde à la fois : `pgrep -fa 'pytest|vitest'` doit être vide, en ignorant les boucles d'attente. Le conteneur des captures compte comme une suite lourde.
- Node 22, pnpm, Docker (captures de la spec 011).

## Build et tests

```bash
pnpm install --frozen-lockfile
pnpm check:lines
pnpm build
pnpm --filter @cristal-ui/core exec vitest run --maxWorkers=2
pnpm --filter @cristal-ui/core exec node scripts/sizes.mjs --baseline mesures-de-main.json --report rapport.md
pnpm --filter playground-next visual
cd playground/next && npx playwright test --project=e2e --workers=2
```

Les mesures de main se prennent avant la première modification : `node scripts/sizes.mjs --json mesures-de-main.json` après un build de main.

## Scénarios à voir passer

| Scénario | Où | Résultat attendu |
|---|---|---|
| US1 migrée | captures | 194 images identiques, sans régénération |
| Aucune copie | Vitest `icons.test.ts` | aucun tracé du jeu écrit hors de `src/icons/` |
| Transformation | Vitest `inline-icons.test.ts` | import retiré, `.join('')` remplacé par la chaîne, tableau sinon |
| Une modification, partout | à la main | changer `iconClose` dans le jeu, rebuild : la modale, le tiroir, la palette, l'alerte, la tuile et l'étiquette changent ; annuler |
| US2 et US3 | captures | seules les images des composants listés dans [data-model.md](data-model.md) changent, chacune décrite dans le changeset |
| Poids | `sizes.mjs --baseline` | aucun composant au-dessus de sa mesure de main ; total inférieur ou égal |
| Rendu serveur | e2e existants (`ssr.spec.ts`) | icônes présentes avant les scripts |
| Animations | e2e et à la main | l'alerte trace son contour puis son signe ; rien avec « réduire les animations » ; les étoiles se remplissent |
| Accessibilité | e2e existants (axe) | 0 violation, noms des boutons inchangés |
| Poignée | démo des icônes du playground (`icon-demo.tsx`, `icons.spec.ts`) | `cr-icon-grip`, la poignée du tiroir et celle de la tuile sont identiques |

## Mise à jour des captures (US2 et US3 seulement)

Régénérer uniquement les fichiers de captures des composants concernés, jamais toute la suite, puis relire chaque image modifiée avant de committer.
