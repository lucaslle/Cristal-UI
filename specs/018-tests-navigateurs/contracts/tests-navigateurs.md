# Contrat : tests sur Firefox et Safari

Ce que la spec garantit aux mainteneurs et aux utilisateurs de la bibliothèque.

## Commandes

| Commande, depuis la racine | Effet |
|---|---|
| `pnpm --filter playground-next test:e2e` | inchangée : toute la suite dans Chromium, sur le poste |
| `pnpm --filter playground-next browser --project=firefox` | toute la suite dans Firefox, dans le conteneur de la CI |
| `pnpm --filter playground-next browser --project=webkit tests/rich-text.spec.ts` | un fichier dans WebKit, dans le conteneur |
| `pnpm --filter playground-next browser --project=e2e` | la suite Chromium dans le conteneur, pour comparer |
| `pnpm --filter playground-next visual` | inchangée : les captures, dans le conteneur |

Préalables : `pnpm build` à la racine, Docker sur Linux ou WSL. Tout argument après `browser` est passé à `playwright test` (`-g`, `--workers=2`, `--debug` exclu : pas d'écran dans le conteneur).

## CI

- Tâches : `build` (Chromium ; dépose en plus `traces-chromium` en cas d'échec) ; `visual` (inchangée) ; `e2e-navigateurs`, quatre tâches : `firefox` et `webkit`, chacune en deux moitiés.
- Une PR ne passe que si les six tâches passent.
- Un échec nomme le projet (`[firefox]` ou `[webkit]`) et le test dans la sortie, et dépose `test-results` (traces) en artefact `traces-<moteur>-<moitié>`.
- Aucune relance automatique.
- La CI rend son résultat en 17 min 30 s au plus (aujourd'hui 12 min 30 s).

## Exceptions

```ts
import { skipOn, test } from './fixtures';

skipOn(['firefox', 'webkit'], "l'outil de test ne simule un appui long au doigt que dans Chromium");
```

- `skipOn` s'appelle en tête de fichier ou dans un `describe`, jamais dans le corps d'un test.
- La raison est obligatoire (typage) et relève du navigateur ou de l'outil.
- Chromium n'est jamais écarté.
- Le nombre de tests écartés apparaît dans la sortie de chaque tâche (« N skipped »).

## Documentation

Page « Navigateurs » (`docs/content/docs/navigateurs.mdx` et `.fr.mdx`), après « Lecture de droite à gauche » dans la navigation :

1. **Navigateurs pris en charge** : tableau des versions minimales (data-model, « Version minimale »), Safari sur macOS, iPhone et iPad compris.
2. **En dessous d'une version** : tableau des dégradations.
3. **Comment c'est testé** : trois moteurs à chaque PR ; WebKit sous Linux n'est pas Safari ; pas d'appareils réels ni d'anciennes versions.
4. **Différences connues** : une ligne par exception visible pour l'utilisateur, avec le composant, le navigateur et le lien vers le défaut signalé.
5. **Safari et la touche Tab** : par défaut, macOS ne met pas les liens dans l'ordre de Tab ; réglage « Utiliser la navigation au clavier » ou Option + Tab.
