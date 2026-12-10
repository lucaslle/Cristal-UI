# Quickstart : vérifier la lecture de droite à gauche

## Prérequis

```bash
pnpm install
pnpm build   # tokens, core, react
```

**Playground en local** :
- build en mode compile (`npx next build --experimental-build-mode=compile`) ;
- puis `next start` sur le port 3170, avec `NODE_OPTIONS=--max-old-space-size=2048`.

Une suite lourde à la fois, Vitest avec `--maxWorkers=2`, Playwright avec `--workers=2`.

## 1. Gauche à droite inchangé (SC-005)

```bash
sh playground/next/scripts/visual.sh          # toutes les captures existantes, sans mise à jour
pnpm --filter playground-next exec playwright test --project=e2e
```

Attendu :
- aucune image existante ne change ;
- aucun test existant n'est modifié dans le diff (`git diff main -- playground/next/tests` ne montre que des ajouts).

## 2. Styles sans gauche ni droite physiques (SC-002)

```bash
pnpm check:rtl
```

Attendu : zéro déclaration hors exceptions, chaque exception affichée avec sa raison.

## 3. Miroir (SC-001)

```bash
pnpm --filter playground-next exec playwright test tests/rtl-mirror.spec.ts
sh playground/next/scripts/visual.sh --update-snapshots=missing   # crée les références *--rtl.png
```

Attendu :
- chaque cadre de `/captures?dir=rtl` est le miroir géométrique de `/captures` ;
- les nouvelles images, relues à l'œil, montrent icônes avant et après, coches, interrupteurs, colonnes épinglées et panneaux du bon côté.

## 4. Clavier (SC-003)

Ouvrir `/captures?dir=rtl`, ou une page du playground après `document.documentElement.dir = 'rtl'` dans la console. Puis, au clavier seul :

- **Onglets** : la flèche gauche passe à l'onglet de gauche, le suivant.
- **Calendrier** : la flèche gauche va au jour suivant ; haut et bas ne changent pas.
- **Notation** : la flèche gauche augmente la note.
- **Arborescence** : la flèche gauche ouvre une branche fermée.
- **Grille déplaçable** : la flèche gauche déplace l'élément vers la gauche de l'écran.
- **Graphique** : la flèche droite avance dans le temps.

## 5. Panneaux, nombres, saisies

- Une liste ouverte en bout de ligne s'aligne sur le bord droit du déclencheur. Près du bord gauche de l'écran, elle se décale pour rester visible.
- Une infobulle `start` s'affiche à droite du bouton.
- Le nombre animé, un pourcentage négatif et un montant avec unité restent lisibles dans l'ordre.
- Un code à usage unique se remplit de gauche à droite.

## 6. Accessibilité (SC-004)

```bash
pnpm --filter playground-next exec playwright test tests/rtl-a11y.spec.ts
```

Attendu : axe sans violation en droite à gauche, dans les deux thèmes.

## 7. Doc

La page « Lecture de droite à gauche », en français et en anglais, avec :
- sa démo en droite à gauche ;
- le tableau des touches ;
- celui des icônes retournées ;
- la liste des exceptions.
