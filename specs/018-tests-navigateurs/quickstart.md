# Quickstart : valider les tests sur Firefox et Safari

## Prérequis

- Docker, sur Linux ou WSL, avec l'image `mcr.microsoft.com/playwright:v1.65.0-noble` (téléchargée au premier lancement).
- À la racine : `pnpm install`, puis `pnpm build`.
- Une seule suite lourde à la fois sur le poste.

## 1. Reproduire un moteur en local (US3)

```bash
pnpm --filter playground-next browser --project=firefox tests/rich-text.spec.ts
```

Attendu : seul `rich-text.spec.ts` tourne, dans Firefox ; la sortie préfixe chaque test par `[firefox]`. Même chose avec `--project=webkit`. Aucun fichier `core` n'apparaît dans `playground/next`.

## 2. Toute la suite dans les trois moteurs (US1, US2)

```bash
pnpm --filter playground-next test:e2e --workers=2
pnpm --filter playground-next browser --project=firefox --workers=2
pnpm --filter playground-next browser --project=webkit --workers=2
```

Attendu : zéro échec dans chacun ; dans Firefox et WebKit, le nombre de tests écartés ne dépasse pas 19, et chaque `skipOn` porte une raison (contrats, « Exceptions »).

## 3. Un échec propre à un moteur bloque la PR (SC-005)

Sur une branche jetable, ajouter un test qui n'échoue que dans Firefox :

```ts
test('sonde', ({ browserName }) => expect(browserName).not.toBe('firefox'));
```

Pousser : les deux tâches `e2e-navigateurs (firefox, …)` qui exécutent ce test échouent en le nommant, `webkit` et `build` passent, et l'artefact `traces-firefox-…` existe. Supprimer la branche.

## 4. Durée et stabilité de la CI (SC-003, SC-004)

Sur la PR de la spec, relancer la CI trois fois sans changement :
- zéro échec dans les six tâches, les trois fois ;
- la durée totale, du push au résultat, reste sous 17 min 30 s.

## 5. Éditeur de texte riche (SC-006, FR-008)

```bash
pnpm --filter playground-next browser --project=webkit tests/rich-text.spec.ts tests/rich-text-clean.spec.ts
pnpm --filter playground-next browser --project=firefox tests/rich-text.spec.ts tests/rich-text-clean.spec.ts
```

Attendu : tout passe, sans `skipOn`. Cocher T037 dans `specs/017-composants-avances/tasks.md`.

## 6. Documentation (US4)

```bash
pnpm --filter docs build
```

Attendu : la page « Navigateurs » existe en français et en anglais, après « Lecture de droite à gauche » ; les versions citées sur « Thème » et « Lecture de droite à gauche » sont celles de la page ; chaque exception visible pour l'utilisateur y figure.

## 7. Contrôles habituels

`pnpm check:lines`, `pnpm check:rtl`, `pnpm check:changesets`, Vitest (`--maxWorkers=2`), `tsc` sur le playground, captures sans mise à jour (`pnpm --filter playground-next visual`).
