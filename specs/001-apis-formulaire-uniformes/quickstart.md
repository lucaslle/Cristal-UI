# Quickstart: valider les APIs de formulaire uniformes

Guide de validation de bout en bout. Le contrat est dans [contracts/field-api.md](contracts/field-api.md), les règles d'état dans [data-model.md](data-model.md).

## Prérequis

- Node 22, pnpm.
- Limites de la machine : Vitest avec `--maxWorkers=2`, Playwright avec `--workers=2`, une seule suite lourde à la fois, serveurs Next avec `NODE_OPTIONS=--max-old-space-size=2048`.

```bash
pnpm install --frozen-lockfile
```

```bash
pnpm --filter @cristal-ui/tokens --filter @cristal-ui/core --filter @cristal-ui/react build
```

## 1. Cible ES2022 (à valider en premier)

```bash
pnpm --filter @cristal-ui/core exec vitest run --maxWorkers=2
```

```bash
cd playground/next && NODE_OPTIONS=--max-old-space-size=2048 pnpm build && npx playwright test --workers=2
```

Attendu : build sans l'avertissement « Component classes can only extend from other Stencil decorated base classes », tests unitaires et suite e2e complète au vert, rendu serveur inchangé (`tests/ssr.spec.ts`).

## 2. Les réglages communs sur les 16 champs

```bash
cd playground/next && npx playwright test --workers=2 tests/fields-common.spec.ts
```

Attendu, pour chacun des 16 champs :
- aide et erreur affichées, reliées et annoncées ;
- erreur posée puis retirée par le code : le champ passe à invalide puis redevient valide ;
- champ obligatoire vide : l'envoi est bloqué, avec un message en français, puis en anglais avec `lang="en"` ;
- tailles `s`, `m` et `l` : même hauteur qu'un `cr-button` de même taille ; `--cr-field-height` posé sur un bloc change tous les champs sans `size` ;
- journal d'événements : `crInput` puis `crChange` à l'interaction, rien quand le code change la valeur ;
- lecture seule : focalisable, modification refusée, valeur présente dans `FormData` ;
- une feuille de style de 4 règles (`::part(label|control|hint|error)`) change les 16 champs ;
- axe sans violation dans les 6 états (normal, aide, erreur, obligatoire, lecture seule, désactivé), en thème clair et en thème sombre.

## 3. Aucune régression

```bash
cd playground/next && npx playwright test --workers=2
```

Attendu : tous les tests existants passent sans modification (SC-006).

## 4. Vérification à l'écran

```bash
cd docs && NODE_OPTIONS=--max-old-space-size=2048 npx next dev -p 3160
```

- `/fr/docs/formulaires` et `/en/docs/formulaires` : la démo montre les 16 champs dans les 3 tailles, et un champ texte, un sélecteur de date et un bouton alignés sur une ligne.
- Pages des champs : le tableau d'API liste `size`, `hint`, `error`, `required`, `readonly`.
- Arrêter le serveur après la vérification.
