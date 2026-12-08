# Quickstart : vérifier la page « Nouveautés »

## Prérequis

- Dépôt cloné avec tout l'historique (`git fetch --unshallow` si besoin), `pnpm install`.
- Paquets construits une fois (`pnpm build`), pour que la doc se construise.

## 1. Lecture des journaux et format des changesets (US1, US3)

```bash
pnpm test:scripts
```

Attendu :
- sur les journaux réels, 2 versions et 54 changements, aucune ligne « Updated dependencies », paquets et types corrects (SC-001) ;
- sur des textes construits : découpage français et anglais, consigne, entrée sans marqueur lue en anglais, version majeure sans consigne refusée.

## 2. Vérification des changesets (US3)

```bash
pnpm check:changesets
```

Attendu : sortie vide, code 0 (les 12 changesets en attente sont bilingues).

Puis, dans un fichier temporaire `.changeset/essai.md` :
- en français seulement : le script affiche `.changeset/essai.md : texte anglais manquant (<!-- en -->).` et sort avec le code 1 ;
- les deux langues ajoutées : il repasse ;
- un paquet en `major` sans consigne : il échoue avec le message de version majeure.

Supprimer `.changeset/essai.md` ensuite.

## 3. Fichier généré (US1)

```bash
node docs/scripts/changelog.mjs
```

Attendu : `docs/generated/changelog.json` avec 0.1.1 puis 0.1.0, datées du 2026-11-26. `fa28e2d` n'est que dans `core`, `0b8113e` dans les trois paquets. La table `components` relie `cr-toaster` à `alerte`.

Dans un clone superficiel (`git clone --depth 1`), le script avertit que les dates manquent et le fichier garde `date: null`.

## 4. La page (US1, US2)

```bash
pnpm --filter docs build
python3 -m http.server 3200 -d docs/out
```

Ouvrir `http://localhost:3200/fr/docs/nouveautes` :

- « Nouveautés » apparaît dans « Démarrer », après « Formulaires » ; « What's new » dans « Getting started » sur `/en/`.
- 0.1.1 (correctif) puis 0.1.0 (mineure), chacune datée ; 0.1.1 n'a que « Corrections » (1) ; 0.1.0 a « Nouveautés » (51) et « Corrections » (2).
- Sur la page française, chaque changement est en anglais, avec « (en anglais) ».
- `cr-accordion` dans le premier changement de 0.1.0 mène à `/fr/docs/composants/accordeon`.
- Code en ligne et listes rendus (par exemple `--cr-font-mono`).
- Choisir 0.1.0 dans « Version utilisée aujourd'hui » :
  - l'adresse devient `?from=0.1.0` ;
  - seul `fa28e2d` reste, sous « Corrections », avec sa version ;
  - « Aucune action requise. » apparaît ;
  - l'annonce est lue.
- Recharger `…/nouveautes?from=0.1.0` : même vue. `?from=9.9.9` : toutes les versions et le message de version inconnue.
- Tout se fait au clavier.

## 5. Accessibilité (SC-006)

Avec le serveur de l'étape 4, passer axe (WCAG 2.2 AA) sur `/fr/docs/nouveautes`, `/en/docs/nouveautes` et `/fr/docs/nouveautes?from=0.1.0`, en thème clair et en thème sombre (`data-theme="dark"` sur `<html>`). Utiliser `@axe-core/playwright` du playground dans un script jetable : rien n'est ajouté à la CI. Attendu : aucune violation.

## 6. Non-régression

```bash
pnpm check:lines
pnpm --filter docs build
```

Attendu : aucun fichier au-delà de 199 lignes ; la doc se construit, les autres pages sont inchangées.
