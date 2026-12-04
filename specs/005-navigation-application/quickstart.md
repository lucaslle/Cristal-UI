# Quickstart : valider la navigation d'application

## Prérequis

- Une seule suite lourde à la fois : `pgrep -fa 'pytest|vitest'` doit être vide, en ignorant les boucles d'attente. Le conteneur des captures compte comme une suite lourde.
- Node 22, pnpm, Docker (captures de la spec 011).
- Build local du playground : `next build --experimental-build-mode=compile` si `next build` échoue à la génération statique (constaté pendant la spec 013, sur main aussi).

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

## Scénarios à voir passer (page `/cadre`)

| Scénario | Fichier | Résultat attendu |
|---|---|---|
| Rubriques et page courante | `sidebar.spec.ts` | « Tableau de bord » annoncé page courante, distinct sans la couleur ; un seul `aria-current` |
| Sous-rubrique courante | `sidebar.spec.ts` | « Commandes » ouvert dès le HTML serveur, aucun saut de mise en page |
| Groupe au clavier | `sidebar.spec.ts` | Entrée et Espace ouvrent et ferment, `aria-expanded` suit |
| Tab | `sidebar.spec.ts` | rubriques et en-têtes dans l'ordre, focus visible |
| Lien d'évitement | `skip-link.spec.ts` | caché, visible au premier Tab ; Entrée focalise `main` ; Tab suivant dans le contenu ; texte fr et en |
| 375 px | `sidebar-mobile.spec.ts` | barre masquée, bouton « Menu » `aria-expanded="false"` ; panneau modal, focus piégé, Échap rend le focus ; un lien ferme ; rotation à 1024 px ferme ; aucun défilement horizontal |
| Barre du haut | `topbar.spec.ts` | titre, actions, compte alignés ; menu de compte au clavier, `crSelect` ; « Compte de Mia Laurent » ; nom masqué et titre tronqué en étroit |
| Repli | `sidebar-collapse.spec.ts` | icônes seules, contenu élargi, bouton annonce son état ; infobulle au survol et au focus ; groupe en panneau flottant, Échap rend le focus ; `crCollapse` ; état initial sans flash |
| Accessibilité | `frame-a11y.spec.ts` | axe sans violation : déplié, replié, panneau, menu de compte ouvert × 2 thèmes |
| Captures | `/captures` | les quatre éléments ont leur capture ; les 194 autres images inchangées |
| Logique | Vitest `sidebar.test.ts` | première page courante, initiale, règle `@media` du seuil |

## Vérification à la main

1. Lancer la doc et ouvrir « Cadre d'application » en français et en anglais : l'exemple complet s'affiche, se replie et passe en panneau en réduisant la fenêtre.
2. Arrêter le serveur.

Le contrat est dans [contracts/cadre-application.md](contracts/cadre-application.md), les propriétés et les modes dans [data-model.md](data-model.md).
