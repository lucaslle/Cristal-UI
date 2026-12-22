# Research: Tests sur Firefox et Safari

## Sonde du 2026-12-11

La suite e2e de `main` (961 tests, après la fusion de la spec 017) a tourné telle quelle dans le conteneur `mcr.microsoft.com/playwright:v1.65.0-noble`, avec deux processus, par une config temporaire déclarant les projets `firefox` et `webkit` :

| Moteur | Passés | Échecs | Durée (2 processus) |
|---|---|---|---|
| Chromium (CI de `main`) | 961 | 0 | 10,4 min |
| Firefox | 932 | 29 | 11,3 min |
| WebKit | 937 | 24 | 13,1 min |

Les échecs de Firefox qui plantent la page ont été relancés seuls, un processus : ils plantent encore. Ils ne viennent donc pas de la mémoire du conteneur. Chaque plantage a laissé un fichier `core` du processus de contenu de Firefox (`firefox -contentproc`) : c'est le navigateur qui s'arrête, pas le test.

## R1 — Deux projets Playwright, mêmes fichiers

**Decision** : `playwright.config.ts` déclare deux projets de plus, `firefox` et `webkit`, avec `testIgnore: 'visual/**'` comme `e2e`. Le projet `e2e` garde son nom et Chromium, pour que `test:e2e` et la tâche `build` de la CI ne changent pas. Les trois projets gardent `trace: 'retain-on-failure'` (FR-002).

**Rationale** : un même fichier de test sert les trois moteurs ; aucun test n'est copié. `browserName` est fourni par Playwright à chaque test.

**Alternatives considered** :
- l'option `--browser` de Playwright : refusée par Playwright quand la config déclare des projets (constaté à la sonde) ;
- un fichier de config par moteur : trois copies de la même config.

## R2 — CI : quatre tâches dans le conteneur Playwright

**Decision** : une tâche `e2e-navigateurs` en matrice : moteur (`firefox`, `webkit`) × moitié (`1/2`, `2/2`), dans le conteneur `v1.65.0-noble`, comme la tâche `visual`. Chaque tâche installe, construit les paquets et le playground, puis lance `playwright test --project=<moteur> --shard=<moitié>`. En cas d'échec, `test-results` part en artefact `traces-<moteur>-<moitié>`. `fail-fast: false`, pour voir tous les moteurs. La tâche `build` (Chromium, poids, contrôles) ne reçoit que le même dépôt de traces en cas d'échec (`traces-chromium`, FR-002).

**Rationale** :
- le conteneur contient déjà les trois navigateurs et leurs bibliothèques : pas d'installation (26 s pour Chromium seul aujourd'hui) ;
- la tâche `visual` y construit tout en moins de 2 minutes ;
- `HOME: /root` est posé sur la tâche : Firefox refuse de démarrer en root quand `HOME` appartient à un autre utilisateur, ce qui est le cas dans un conteneur GitHub ;
- la CI ne tourne que sur une PR ou sur `main` : pousser la branche ne lance rien ;
- une moitié de suite dure environ 6 à 7 minutes (sonde : 11,3 et 13,1 min pour une suite entière), donc chaque tâche finit vers 9 minutes, avant la tâche `build` (12,5 min). La CI ne rallonge pas (SC-004).

**Alternatives considered** :
- une tâche par moteur, sans moitiés : 13 à 15 minutes pour WebKit, soit plus près de la limite des 17,5 minutes, et sans marge pour les tests à venir ;
- construire une fois et passer le build en artefact : plus de YAML pour gagner une minute et demie.

## R3 — Exceptions : `skipOn(moteurs, raison)`

**Decision** : `tests/fixtures.ts` exporte `skipOn(browsers: ('firefox' | 'webkit')[], reason: string)`, qui appelle `test.skip` avec une condition sur `browserName`. Il s'utilise en tête de fichier ou d'un `describe`. La raison est un paramètre obligatoire : `tsc` refuse un appel sans elle. Le nombre de tests écartés s'affiche dans la sortie de Playwright de chaque tâche (« N skipped »).

**Rationale** : FR-003 sans nouvel outil ; la raison est visible à côté du test et dans le rapport.

**Alternatives considered** : un script qui cherche les `test.skip` sans raison, ce qui fait un outil de plus pour une garantie que le typage donne.

## R4 — Tout tourne partout

**Decision** : aucun test n'est réservé à Chromium, même ceux qui ne regardent que le HTML du serveur (FR-005 le permet, sans l'exiger).

**Rationale** : ces tests sont mêlés à des tests de comportement dans les mêmes fichiers (`cr-button`, `number`, `icons`…). Les trier coûte plus que les quelques secondes qu'ils prennent.

## R5 — Échecs de la sonde, par cause

Chaque échec est rangé dans une des trois catégories suivantes, d'après son message et une relecture du code le 22 décembre. La sonde donne le symptôme, pas la cause : une cause « probable » se confirme avant toute correction, et un échec peut changer de catégorie.

**Le test dépend de Chromium ou de l'outil** : on corrige le test.

| Test | Moteurs | Cause | Correction |
|---|---|---|---|
| `content.spec.ts:58` copie du bloc de code | FF, WK | permissions `clipboard-read` et `clipboard-write` propres à Chromium | espionner `navigator.clipboard.writeText` par `addInitScript` |
| `heading-text.spec.ts:21` police | FF, WK | `"Segoe UI"` écrit sans guillemets | comparer sans guillemets |
| `cr-button.spec.ts:17` hauteur | FF | 29,99998 px au lieu de 30 | `toBeCloseTo` |
| `context-menu-touch.spec.ts` (4 tests) | FF, WK | appui long simulé par CDP, propre à Chromium | `skipOn` : l'outil ne simule un appui long au doigt que dans Chromium |
| `density-a11y.spec.ts:74` (3 densités) | FF, WK | le test appuie sur Maj pour passer en navigation au clavier, ce qui ne suffit probablement que dans Chromium | appuyer sur Tab à la place |

**Le composant se comporte autrement** : on corrige le composant, avec un changeset `patch`.

| Test | Moteurs | Constat |
|---|---|---|
| `rich-text.spec.ts:27, 65` | WK | `aria-pressed` des boutons Gras et Lien ne suit pas la sélection : la sélection dans le shadow root n'est pas lue (R8) |
| `rich-text.spec.ts:45` | FF, WK | listes : Firefox retire le `<p>` du paragraphe voisin, WebKit laisse des `<br>` en fin de ligne (R8) |
| `rich-text.spec.ts:107` | FF | le collage simulé n'insère rien ; probable écart du test (R8) |
| `field-error.spec.ts:45, 99` (5 tests) | FF | aucune animation d'erreur en cours. Les cinq règles en échec passent par `.field:has(> .error)` ; les deux variantes sans `:has()` (`drop`, `jitter`) réussissent |
| `overlays.spec.ts:100` | FF, WK | une seule position mesurée hors du bord, au lieu de plus de 3 : soit le tiroir ne glisse pas (`@starting-style`), soit la fenêtre de mesure de 700 ms, ouverte avant le clic, se ferme trop tôt |
| `overlays.spec.ts:121, 159` | FF | tiroir flottant : le déplacement n'aboutit pas, le redimensionnement donne 1 264 px au lieu de 280 |
| `tooltip.spec.ts:31` | FF | l'infobulle ne s'affiche pas au survol |
| `color-picker.spec.ts:46` | WK | `crChange` n'a pas la couleur du relâchement ; il part de `lostpointercapture`, probablement émis à un autre moment |
| `grid-layout.spec.ts:145` | WK | la poignée redimensionne d'une colonne et d'une ligne de moins |
| `number.spec.ts:60, 69, 102` | WK | le test dépasse 30 s. Aucune assertion n'échoue, donc rien ne dit que l'animation ne se termine pas ; `decimals`, qui change aussi les nombres, réussit |
| `stepper.spec.ts:86` | WK | aucune animation sur la bille juste après le clic : elle part au rendu suivant, que le test n'attend pas |
| `rtl-keys.spec.ts:123` | WK | curseur natif de droite à gauche : la flèche gauche baisse la valeur. La spec 010 promet l'inverse : le composant doit gérer les flèches lui-même |
| axe, contraste (`a11y.spec.ts:12, 54`, `frame-a11y`, `temporal-a11y`) | WK | contrastes de 1,81 à 2,7 sur des menus et listes ouverts et en thème sombre . `frame-a11y` et `temporal-a11y` coupent déjà les animations. `#c0c0c0` est probablement le fond natif d'un bouton dans WebKit |
| axe, contraste (`fields-a11y.spec.ts:25`, thème sombre) | FF | zone de dépôt de fichiers : texte `#b4bbc6` sur `#686c76`, une couleur à mi-chemin entre les deux thèmes. Probable transition de fond encore en cours, que « réduire les animations » ne coupe pas dans ce composant |

**La cause vient probablement du navigateur** : on documente une exception, sauf si un contournement raisonnable existe.

| Test | Moteurs | Constat |
|---|---|---|
| `a11y.spec.ts:54`, `advanced-a11y.spec.ts:20` (2 thèmes), `rtl-a11y.spec.ts:21` | FF | le processus de Firefox s'arrête. Pas toujours pendant axe ni avec un panneau ouvert : `a11y.spec.ts:54` n'en ouvre aucun, et `advanced-a11y` s'arrête en remplissant le formulaire du lien. À isoler composant par composant. Une page Cristal qui fait tomber l'onglet d'un utilisateur se corrige ou se contourne ; `skipOn` n'est permis que si seul l'audit la déclenche |
| `fields-restore.spec.ts:39, 59, 66` | FF | au retour par « Précédent », les champs Cristal ne sont pas restaurés (6 entrées sur 43). Probable : Firefox n'appelle pas `formStateRestoreCallback`. Si c'est confirmé : exception, documentée sur la page « Formulaires » et la page « Navigateurs » |

**Total** : 41 tests distincts, 53 échecs. Les exceptions possibles sont au plus 11 dans Firefox (4 appuis longs, 4 audits, 3 restaurations) et 4 dans WebKit, sous la limite de 2 % (19 tests par moteur, SC-001).

## R6 — Poste local : `scripts/container.sh`

**Decision** : le corps de `scripts/visual.sh` devient `scripts/container.sh`, qui passe tous ses arguments à `playwright test`. `visual.sh` se réduit à `exec sh container.sh --project=visual "$@"`. Un script `browser` dans `playground/next/package.json` appelle `container.sh` :

```bash
pnpm build
pnpm --filter playground-next browser --project=firefox tests/rich-text.spec.ts
```

Le README reçoit une section « Firefox et Safari » après « Captures d'écran ».

Le conteneur est lancé avec `--ulimit core=0` : à la sonde, chaque plantage de Firefox a écrit 200 Mo de `core` dans `playground/next`.

**Rationale** : même conteneur, même commande qu'en CI, et aucun navigateur à installer sur le poste. La sonde de ce plan a tourné ainsi.

**Alternatives considered** : `playwright install firefox webkit` sur le poste, que WebKit refuse sans bibliothèques système (droits administrateur), et qui donne d'autres versions qu'en CI.

## R7 — Versions minimales

**Decision** : la page « Navigateurs » prend les versions où toutes les fonctions requises existent :

| Fonction utilisée | Chrome, Edge | Firefox | Safari |
|---|---|---|---|
| `popover` (18 fichiers : listes, menus, infobulles) | 114 | 125 | 17 |
| `:has()` (8 fichiers) | 105 | 121 | 15.4 |
| `:dir()` (11 fichiers, droite à gauche) | 120 | 49 | 16.4 |
| champs associés aux formulaires (`ElementInternals`) | 77 | 98 | 16.4 |
| `color-mix()`, `oklch()` (tokens) | 111 | 113 | 16.2 |
| `oklch(from …)` (tokens et 16 composants) | 122 | 128 | 16.4 |
| **Minimum** | **122** | **128** | **17** |

Dégradations sous une version plus récente :
- `:state()` (états stylables, spec 008) : Chrome 125, Firefox 126, Safari 17.4. En dessous, le composant garde son style de base.
- `@starting-style` : Chrome 117, Firefox 129, Safari 17.5. En dessous, tiroir, confirmation et infobulle s'affichent d'un coup.
- `scrollend` (carrousel ; Safari 26.2) : un délai après le dernier défilement le remplace.

Les pages « Thème » et « Lecture de droite à gauche » gardent leur phrase et renvoient à la page « Navigateurs » (FR-013). Tableau revérifié dans les données de compatibilité de MDN 8.1.14 (décembre 2026) : la ligne `oklch(from …)`, oubliée au plan, relève le minimum de Chrome et de Firefox.

**Rationale** : une version minimale vient de la fonction requise la plus récente : sans `popover`, aucune liste ne s'ouvre.

## R8 — Éditeur de texte riche

**Decision** :
- **Sélection** : là où `shadowRoot.getSelection` manque (WebKit, Firefox), lire la sélection par `getSelection().getComposedRanges({ shadowRoots: [root] })` (Safari 17, Firefox 142, Chrome 137), dans `rich-text-edit.ts`, seul point de lecture. Cette API rend un `StaticRange` : `rangeIn` en tire un `Range`. Les premières versions de Safari 17 attendent les racines en arguments (`getComposedRanges(root)`) : les deux formes sont essayées. `resume` repose la sélection par `setBaseAndExtent`.
- **Listes** : la normalisation en sortie (`cleanHtml`) range le texte de premier niveau dans un `<p>` et retire le `<br>` final d'un `<p>` ou d'un `<li>`.
- **Collage dans Firefox** : on vérifie d'abord si l'écart vient du test (`ClipboardEvent` construit avec `clipboardData`) ou de `onTransfer`.
- **Repli** : si la sélection reste illisible dans WebKit, on applique le repli de la spec 017 : la zone `contenteditable` passe dans le DOM léger, rangée dans un slot (FR-008).

**Rationale** : c'est le risque nommé par la spec 017 (T037). `getComposedRanges` est l'API standard pour lire une sélection dans un shadow root. Safari l'a dès la version minimale (17) ; Firefox l'a depuis la 142, Chrome depuis la 137. En dessous, la lecture actuelle reste en place : `shadowRoot.getSelection` pour Chrome, `document.getSelection` qui traverse le shadow root pour Firefox.

## R9 — Versions des moteurs

**Decision** : les moteurs viennent de Playwright 1.65.0. L'image du conteneur (`v1.65.0-noble`) et `@playwright/test` gardent la même version ; une mise à jour change les deux dans sa propre PR.

**Rationale** : un moteur qui change de version peut casser un test sans changement de Cristal (cas limite de la spec).
