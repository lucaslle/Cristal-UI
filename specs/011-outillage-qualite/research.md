# Research : outillage qualité

Constat au démarrage du plan (branche principale après la spec 004) :

- **60 composants Stencil** (57 dans la spec, plus `cr-field`, `cr-fieldset` et `cr-error-summary`), et les icônes `cr-icon-*`, définies hors de Stencil (`src/icons/define.ts`).
- **Playwright 1.65.0** dans le playground, 67 fichiers de tests, aucune comparaison d'image.
- **Une CI en un seul job** (`ci.yml`) : installation, tests unitaires, build, e2e.
- **Stencil 4.45.2** sait produire nativement `docs-custom-elements-manifest` et `docs-vscode`. Le build écrit déjà `docs/generated/components.json` (`docs-json`, non versionné).
- **Les 9 fichiers CSS** de la spec dépassent toujours 200 lignes. Aucun fichier TypeScript écrit à la main ne dépasse, ni dans `core`, ni dans `react` (hors `generated/`).
- **Docker 29** est disponible sur le poste de développement.

## R1. Outil de comparaison d'images

**Decision** : `toHaveScreenshot` de Playwright, déjà installé, dans un projet Playwright `visual` à part.
- Les fichiers `tests/visual/*.spec.ts` ne tournent que dans ce projet. Le projet par défaut les ignore, donc `test:e2e` ne change pas.
- Les références vont dans `tests/visual/__screenshots__/`, sans suffixe de plateforme (`snapshotPathTemplate`), puisqu'un seul environnement les produit (R2).

**Rationale** : aucune dépendance nouvelle (principe III). Playwright fournit l'image attendue, l'image obtenue et l'image des différences (FR-004).

**Alternatives considered** : un service externe de relecture visuelle (hors périmètre de la spec) ; un outil de comparaison séparé (une dépendance de plus pour ce que Playwright fait déjà).

## R2. Même environnement en CI et pour régénérer

**Decision** : l'image Docker officielle `mcr.microsoft.com/playwright:v1.65.0-noble`, à la version exacte de `@playwright/test`.
- **En CI** : un job `visual`, parallèle au job actuel, qui tourne dans ce conteneur (`container:`).
- **En local** : `pnpm visual:update` lance le même conteneur sur le dépôt monté, après le build fait sur le poste, avec `--update-snapshots`. C'est une seule commande (FR-007).
- **La police** : `--cr-font-family` commence par `system-ui`. Dans le conteneur, elle se résout toujours vers les mêmes polices, et le rendu est identique en CI et en local.

**Rationale** : le rendu du texte dépend des polices et de la pile graphique de la machine. Une capture prise hors du conteneur n'est pas une référence (cas limite de la spec).

**Risque** : sur macOS, les `node_modules` du poste ne sont pas ceux de Linux. La commande vise Linux et WSL. Sur un autre système, les références se régénèrent depuis un poste Linux. La section « Développement » du README le dit.

**Alternatives considered** : régénérer par un workflow manuel qui pousse sur la branche (plus de droits, plus lent à itérer) ; des captures sur le runner Ubuntu sans conteneur (les polices peuvent changer avec l'image du runner).

## R3. Une page de captures, et la couverture vérifiée

**Decision** : une page `/captures` dans le playground.
- **Contenu** : chaque composant public une fois, dans son état par défaut, dans un cadre `data-capture="<balise>"`. Les 16 champs y figurent en `s`, `m` et `l` (`data-capture="cr-input-s"`, etc.), et le thème sombre s'active comme dans les tests actuels (`data-theme="dark"` sur `html`).
- **Couverture** : un test lit la liste des balises dans `docs/generated/components.json` et échoue en nommant toute balise qui n'est ni capturée ni déclarée comme partie d'un parent. C'est ce qui garantit FR-001 pour un nouveau composant.
- **Les parties d'un parent**, capturées avec lui : `cr-accordion-item`, `cr-grid-item`, `cr-step`, `cr-tab-panel`. `cr-toaster` est capturé avec une notification.
- **Volume estimé** :
  - 60 balises × 2 thèmes ;
  - 16 champs × 2 tailles de plus × 2 thèmes ;
  - environ 10 composants ouverts × 2 thèmes.

  Soit environ 200 images, de quelques kilo-octets chacune.

**Rationale** : une page dédiée donne des captures indépendantes des démos, que les autres tests modifient, et une liste qu'on peut comparer à celle des composants.

**Alternatives considered** : capturer les pages de démo existantes (elles changent avec les tests de comportement, et une démo n'a pas toujours l'état par défaut).

## R4. Captures stables

**Decision** :
- **Animations** : `animations: 'disabled'`, `caret: 'hide'` et `reducedMotion: 'reduce'`. La météo et le fond animé démarrent alors en pause sur une image fixe, comme leurs tests le vérifient déjà.
- **Heure** : `page.clock.setFixedTime` pour le sélecteur de date et tout ce qui affiche la date du jour.
- **Données** : celles de la page sont écrites en dur (graphique, courbe, tableau, avatars).
- **Avant chaque capture** : on attend `document.fonts.ready` et la classe `hydrated` sur tous les composants.
- **Ce qui reste aléatoire** passe sous un masque (`mask`), écrit dans le test avec la raison. Ce sera décidé à l'implémentation, d'après 10 exécutions de suite (SC-003).

## R5. Tolérance

**Decision** : `threshold: 0.05` et `maxDiffPixels: 0`.
- La comparaison de Playwright ignore déjà les pixels d'anticrénelage (FR-005).
- Le seuil par pixel, abaissé de 0.2 à 0.05, rend visible un changement de couleur de token.
- `maxDiffPixels: 0` fait échouer un trait déplacé d'un pixel.

**Vérification** : deux essais jetables à l'implémentation (SC-002), qu'on ne garde pas dans le dépôt. On change `--cr-color-border`, puis on décale d'un pixel la bordure d'un champ : la suite doit échouer sur les composants concernés.

## R6. Composants ouverts

**Decision** : les composants qui s'ouvrent au-dessus de la page sont aussi capturés ouverts (FR-003), à une taille de fenêtre fixe (1024 × 768), sur la page entière.

Liste : `cr-select`, `cr-date-picker`, `cr-menu`, `cr-popover`, `cr-tooltip`, `cr-hover-card`, `cr-dialog`, `cr-drawer`, `cr-confirm`, `cr-command-palette`, et la liste de propositions de `cr-search`.

## R7. Images en cas d'échec

**Decision** : le job `visual` envoie `playground/next/test-results` en artefact (`actions/upload-artifact`, `if: failure()`). On y trouve, pour chaque échec, l'image attendue, l'image obtenue et la différence (FR-004). Les nouvelles références font partie du diff de la PR, donc la relecture voit l'avant et l'après (US1, scénario 3).

## R8. Mesure du poids

**Decision** : un script sans dépendance, `packages/core/scripts/sizes.mjs`, sur `dist/components`.
- **Poids d'un composant** (FR-009) : son fichier d'entrée `cr-x.js`, plus tous les fichiers qu'il importe statiquement, de proche en proche (`from"./p-….js"`). Chaque fichier est compressé avec gzip (niveau 9), et les tailles sont additionnées. C'est ce qu'une application télécharge quand elle importe ce seul composant.
- **Poids total** :
  - tous les fichiers JavaScript de `dist/components` ;
  - séparément, `tokens.css` et `tokens-dark.css` de `@cristal-ui/tokens`.
- **Écart** : compresser chaque fichier à part surestime le poids de quelques pour cent par rapport à un bundle unique. La mesure est stable et pessimiste, ce qui convient à un seuil.
- **Le calcul est une fonction exportée**, réutilisée par la doc (R11).

**Alternatives considered** : `size-limit` ou un bundler pour chaque composant (une dépendance, et un build plus long pour 60 composants) ; mesurer `dist/esm` (ce n'est pas ce qu'importe une application React ou un bundler).

## R9. Seuils

**Decision** : `packages/core/size-limits.json`, versionné (FR-012).
- **Contenu** : un seuil en octets par balise, plus `total` et `tokens`.
- **Valeur initiale** : le poids mesuré + 10 %, arrondi à la centaine supérieure.
- **`pnpm --filter @cristal-ui/core sizes`** :
  - mesure, affiche le rapport, et échoue en nommant le composant, son poids et son seuil s'il dépasse (FR-010) ;
  - échoue aussi pour un composant sans seuil.
- **`… sizes --update`** ajoute le seuil des composants qui n'en ont pas (poids + 10 %), et ne touche jamais un seuil existant (cas limites : nouveau composant, poids qui baisse).
- **Un relèvement voulu** se fait à la main dans le fichier, visible dans la PR (US2, scénario 3).

## R10. Rapport dans la PR, écart avec la branche principale

**Decision** : dans le job `build`, après `pnpm build`, l'étape `sizes` écrit son rapport en tableau Markdown :
- dans le résumé du job (`$GITHUB_STEP_SUMMARY`) ;
- dans un commentaire de la PR mis à jour à chaque passage : `gh pr comment --edit-last --create-if-none` (droit `pull-requests: write`).

**L'écart avec la branche principale** (FR-011) :
- un passage sur `main` publie `sizes.json` en artefact ;
- une PR récupère celui du dernier passage réussi sur `main` (`gh run download`, droit `actions: read`) et affiche l'écart pour chaque composant ;
- sans artefact (premier passage), le rapport donne les poids sans écart.

**Pour une PR venue d'un fork**, le jeton ne peut pas commenter. L'étape ne fait alors pas échouer la CI, et le résumé du job reste lisible.

**Alternatives considered** : reconstruire `main` dans le job de la PR (au moins une minute de plus, et une deuxième installation) ; ne publier que le résumé du job (moins visible à la relecture).

## R11. Poids dans la documentation

**Decision** : avant `next build`, la doc mesure la dernière version publiée (FR-013).
- **Le script** `docs/scripts/sizes.mjs` récupère l'archive avec `npm pack @cristal-ui/core@latest` et `@cristal-ui/tokens@latest`, l'extrait, applique la fonction de R8, puis écrit `docs/generated/sizes.json` (non versionné, comme `components.json`), avec le numéro de version.
- **L'affichage** : `ApiReference` ajoute une ligne « Poids : 4,5 ko compressé (version 0.2.0) » en français, ou « Size: 4.5 kB gzipped (version 0.2.0) » en anglais.
- **Sans réseau**, ou pour un composant pas encore publié, la ligne n'apparaît pas et le build continue.

**Rationale** : c'est ce que la développeuse installera (`latest`), et non la branche principale, qui peut être en avance sur npm.

## R12. Descriptions pour l'éditeur

**Decision** :
- **Manifeste standard** : la sortie Stencil `docs-custom-elements-manifest` produit `packages/core/custom-elements.json`, déclaré dans `package.json` par le champ `"customElements"` et ajouté à `files`. Il contient les balises, attributs, valeurs, événements, zones stylables et variables CSS (FR-014).
- **Données pour VS Code** : une sortie `docs-custom` de Stencil, avec un générateur `packages/core/scripts/editor-data.ts`, écrit `packages/core/vscode-data.json` au format HTML Custom Data 1.1, à chaque build (FR-015).
  - balises, avec leur description en Markdown ;
  - attributs, avec leur description ;
  - valeurs permises, tirées des types union (`values` de `docs-json`) ;
  - deux références par balise, la page de doc en français et en anglais (FR-016).
- **Lien de chaque balise** : sa page se déduit des `<ApiReference tag="…">` des pages de doc, lus au build.
  - Les trois composants de la spec 004 n'en ont pas encore : leur référence d'API est ajoutée à la page « Formulaires ».
  - Les parties d'un parent pointent vers la page du parent.
  - Les icônes `cr-icon-*` (attributs `size`, `color`, `label`) sont ajoutées par le générateur depuis `icons/paths.ts`, avec un lien vers la page des icônes (cas limite PR #52).
- **Activation** : une ligne dans `.vscode/settings.json` du projet :

  ```json
  { "html.customData": ["./node_modules/@cristal-ui/core/vscode-data.json"] }
  ```

  Elle sert pour les fichiers HTML, les templates Vue (l'extension Vue officielle lit `html.customData`) et les templates Angular écrits en fichier `.html` (le service HTML de VS Code s'y applique). C'est écrit dans la page « Installation » (FR-017).

**Rationale de `docs-custom` plutôt que `docs-vscode`** : `docs-vscode` ne sait ajouter qu'un lien vers le code source. Il ne connaît pas les pages de doc ni les icônes. Le générateur fait une quarantaine de lignes, à partir des données de `docs-json`.

**Test** : un test Vitest lit le fichier produit et vérifie que :
- chaque balise publique et chaque icône y figurent, avec une description et deux références ;
- un attribut à choix, par exemple `size` de `cr-input`, porte ses valeurs `s`, `m` et `l`.

L'essai dans l'éditeur (SC-005) se fait à la main, d'après quickstart.md.

## R13. Limite de 200 lignes vérifiée par la CI

**Decision** : `scripts/check-lines.mjs` à la racine (FR-019).
- **Fichiers vérifiés** : les fichiers versionnés (`git ls-files`) de `packages/*/src` et `packages/*/scripts` (`.ts`, `.tsx`, `.css`, `.mjs`), et de `docs/components`, `docs/lib` et `docs/demos`.
- **Fichiers ignorés** : `components.d.ts` et `generated/`.
- **En échec**, il nomme chaque fichier de 200 lignes ou plus et son nombre de lignes.
- **Lancement** : script racine `check:lines`, en première étape du job `build`.

**Rationale du périmètre** : les paquets et la doc respectent déjà la limite. Le playground ne la respecte pas (`app/page.tsx` 244 lignes, `tests/theme-toggle.spec.ts` 229, `tests/weather.spec.ts` 217) : il est exclu, comme le permet l'hypothèse de la spec.

## R14. Découpage des 9 fichiers CSS

**Decision** :
- **Découpage** : chaque fichier est coupé par partie du composant (par exemple pour la recherche : champ, liste de propositions, texte animé), dans le même dossier. Les nouveaux fichiers sont ajoutés à `styleUrls` à la même place, et Stencil les concatène dans l'ordre de la liste. L'ordre des règles ne change donc pas.
- **`global/popup.css`** (utilisé par `cr-date-picker`, `cr-menu`, `cr-hover-card`, `cr-table`, `cr-popover` et `cr-select`) : le fichier coupé est ajouté à la même place dans les six composants.
- **Ordre de réalisation** : les références de l'US1 sont produites et fusionnées avant le découpage. Le découpage passe ensuite sans en régénérer aucune (SC-006).

## R15. Durée de la CI

**Decision** :
- **Le job `visual` tourne en parallèle** du job `build` : sa durée (installation, build, environ 200 captures) s'ajoute à la durée totale seulement s'il dépasse le job actuel, qui prend environ 9 minutes (PR #59).
- **Dans le job `build`**, la mesure des poids et la vérification des lignes prennent quelques secondes.
- **SC-007** : la durée totale ne doit pas augmenter de plus de 5 minutes. C'est mesuré sur la PR.

## R16. Publication

**Decision** : un changeset `minor` pour `@cristal-ui/core`. Il annonce :
- `custom-elements.json` ;
- `vscode-data.json` ;
- le poids des composants dans la doc.

Le découpage CSS ne change rien pour les utilisateurs. `@cristal-ui/react` n'est pas modifié.
