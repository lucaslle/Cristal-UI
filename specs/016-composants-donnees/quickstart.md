# Quickstart : vérifier les composants d'affichage de données

## Prérequis

```bash
pnpm install
pnpm build   # tokens, core (deux fois pour de nouveaux composants), react
```

**Playground en local** :
- build en mode compile (`npx next build --experimental-build-mode=compile`) ;
- puis `next start` sur le port 3170, avec `NODE_OPTIONS=--max-old-space-size=2048`.

Avant de pousser, lancer `npx tsc --noEmit -p playground/next`. Le mode compile ne contrôle pas les types, alors que la CI les contrôle (leçon de la spec 015).

## 1. Logique pure

```bash
pnpm --filter @cristal-ui/core test -- --maxWorkers=2
```

Attendu :
- **`changeTone` et `changeText`** : signe, sens favorable, 0 « stable », français et anglais.
- **`treeKey`** : chaque ligne du tableau des touches, désactivés atteints, `*`.
- **`treeCheck` et `checkState`** : propagation aux descendants actifs, `mixed`.
- **`formatEventDate`** : date seule sans décalage de fuseau, date et heure, chaîne illisible.

## 2. Chiffre clé (US1)

Page `/donnees`, une rangée de 4 cartes : hausse favorable, hausse défavorable (`inverse`), stable, sans courbe.
- Ordre libellé, valeur, évolution, courbe ; valeurs alignées d'une carte à l'autre.
- Flèche et signe dans les 4 cas ; couleur de succès puis d'alerte pour +12 % selon `inverse` ; neutre pour 0.
- Nom accessible et texte lus dans l'ordre : libellé, valeur, « en hausse de 12 % par rapport au mois dernier ».
- Valeur changée par un bouton : elle s'anime ; avec `reducedMotion: 'reduce'`, sans mouvement.
- Carte en chargement puis prête : même hauteur, à 1 px près.
- Carte en erreur : le message remplace la valeur.
- Page en anglais : « up 12% compared to last month ».

## 3. Liste libellés/valeurs (US2)

Fiche de 6 paires, dont une vide et une avec une pastille :
- Conteneur de 1200 px : deux colonnes alignées ligne à ligne. Conteneur de 375 px : libellé au-dessus, aucun défilement horizontal (SC-004).
- Arbre d'accessibilité : une liste de descriptions, chaque `dd` après son `dt`.
- Valeur vide : tiret visible, « non renseigné » lu.
- Pastille dans une valeur : même aspect qu'ailleurs.
- Démo « carte météo » de la doc : écrite avec `CrDescriptionList` (SC-006).

## 4. Arborescence (US3)

Arbre de 3 niveaux et 15 nœuds, avec une branche désactivée :
- Tab entre sur le premier nœud ; Tab encore sort de l'arbre.
- Chaque touche du tableau ; atteindre et sélectionner un nœud du niveau 3 au clavier seul (SC-003).
- Sélection simple : un seul `aria-selected`, `crChange` avec la valeur ; `value` changé par le code n'émet rien.
- Sélection multiple : cocher une branche coche ses descendants actifs ; parent en `aria-checked="mixed"` ; `crChange` avec toutes les valeurs.
- Branche refermée alors qu'un de ses enfants a le focus : le focus remonte sur la branche.
- Arbre vide : « Aucun élément ».
- Arbre de 500 nœuds : ouverture d'une branche de 100 enfants en moins de 100 ms (mesure dans la page).
- JavaScript coupé, page rendue côté serveur : les nœuds des branches `expanded` sont dans le HTML.

## 5. Frise (US4)

Frise de 5 événements, dont un en erreur, en français et en anglais :
- Liste ordonnée, 5 éléments, dans l'ordre écrit.
- `datetime` égal à la date fournie ; affichage « 3 décembre 2026 » et « December 3, 2026 », sans décalage de jour ; `dateText` remplace l'affichage.
- Événement en erreur : icône, couleur, « Erreur : » lu.
- Frise vide : « Aucun événement ».

## 6. Accessibilité, captures, poids

```bash
pnpm --filter playground-next exec playwright test -c pw-3170.config.ts --project=e2e --workers=2 tests/data-a11y.spec.ts
sh playground/next/scripts/visual.sh --update-snapshots=missing --workers=2
node packages/core/scripts/sizes.mjs --update
```

- **Axe** : zéro violation sur `/donnees`, dans les deux thèmes, avec une carte en chargement, une en erreur, un arbre ouvert en multiple et une frise (SC-005).
- **Captures** : nouveaux cadres à la fin de la page des captures. Aucune image existante ne change.
- **Poids** : un seuil par balise.

## 7. Toute la suite

Une suite lourde à la fois :
1. Vitest ;
2. e2e complet ;
3. captures complètes ;
4. build de la doc ;
5. `pnpm check:lines`, `pnpm check:changesets`, et la recherche des noms interdits dans le diff.
