# Research : page « Nouveautés »

Constat au démarrage du plan (branche principale après la spec 006) :

- **Journaux** : `packages/{core,react,tokens}/CHANGELOG.md`, écrits par `changeset version` avec le générateur par défaut (`@changesets/cli/changelog`) :
  - une version par titre `## 0.1.1`, puis `### Major Changes`, `### Minor Changes` ou `### Patch Changes` ;
  - une entrée par ligne `- <hash 7>: <première ligne>`, ses lignes suivantes décalées de deux espaces ;
  - des entrées sans hash, `- Updated dependencies [fa28e2d]` suivies de `  - @cristal-ui/core@0.1.1` : 53 dans le journal React, 7 dans celui du core ;
  - `No changes in this release.` dans le journal des tokens pour 0.1.1.
- **Chiffres de la spec vérifiés** : 54 hash distincts ; 3 dans un seul journal, 44 dans deux, 7 dans trois.
- **Groupe `fixed`** (`.changeset/config.json`) : les trois paquets gardent le même numéro.
- **Pas d'étiquette git** : la publication part de la fusion de la PR « Version des paquets ». `git log --first-parent -m -S'## 0.1.1' -- packages/core/CHANGELOG.md` donne la fusion sur `main` (2026-11-26 pour 0.1.0 et 0.1.1, comme `npm view @cristal-ui/core time`).
- **Changesets en attente** : 12 fichiers dans `.changeset/` (specs 001 à 006 et icônes), qui feront la prochaine version. Dix ont déjà un texte français puis un texte anglais, sans marqueur ; `apis-formulaire-uniformes.md` et `icones.md` sont en français seulement.
- **Doc** :
  - Next.js et Fumadocs, export statique, `/en/docs/…` et `/fr/docs/…` (`parser: 'dot'`, fichiers `x.mdx` et `x.fr.mdx`) ;
  - un générateur existe déjà, `docs/scripts/sizes.mjs`, lancé par `pnpm build` avant `next build`, qui écrit `docs/generated/sizes.json` (ignoré par git) ;
  - `ApiReference` et `TokenTable` reçoivent la langue par la page (`app/[lang]/docs/[[...slug]]/page.tsx`) ;
  - chaque page de composant porte `<ApiReference tag="cr-…" />`, ce qui relie une balise à sa page ;
  - `fumadocs-core/content/md` exporte `Markdown`, un rendu Markdown côté serveur (remark, GFM).
- **CI** : `ci.yml` lance `check:lines`, les tests, le build et les e2e ; `pages.yml` construit la doc avec un clone superficiel (`actions/checkout@v4` sans `fetch-depth`).

## R1. Une page générée à chaque build de la doc

**Decision** : un script `docs/scripts/changelog.mjs`, lancé par `pnpm build` de la doc à côté de `sizes.mjs`, lit les trois journaux et écrit `docs/generated/changelog.json`. Deux pages MDX, `nouveautes.mdx` et `nouveautes.fr.mdx`, n'ont qu'un composant `<Changelog />`, qui reçoit la langue comme `ApiReference`.

- Rien n'est recopié à la main (FR-002) ; la page suit la mise en ligne de la doc, qui part de chaque fusion sur `main` (SC-005).
- La page se range dans « Démarrer » / « Getting started », après « Formulaires ».

**Alternatives considered** :
- Générer le MDX lui-même : la vue « depuis une version » (US2) regroupe les changements par rubrique à travers les versions, ce qu'un MDX figé ne fait pas sans dupliquer tout le contenu.
- Lire les journaux au rendu de la page : possible, mais un JSON intermédiaire sépare la lecture des journaux (testée sous Node) de l'affichage.

## R2. Lecture des journaux

**Decision** : un module pur `scripts/changelog.mjs` à la racine, sans dépendance :

- `parseChangelog(text)` → `[{ version, kind, entries: [{ id, markdown }] }]` :
  - le type de rubrique vient du titre `###` ;
  - une entrée réunit sa ligne `- ` et ses lignes décalées, puis perd ce décalage ;
  - les entrées sans hash (« Updated dependencies » et leurs sous-lignes) et « No changes in this release. » sont écartées (FR-005).
- `mergeChangelogs({ core, react, tokens })` → les versions, de la plus récente à la plus ancienne :
  - un changement par hash, avec les paquets dont le journal le contient (FR-004) ;
  - le type de la version est le plus fort de ses rubriques : majeure, mineure, correctif (FR-003).

**Rationale** : le hash est l'identifiant que changesets écrit dans chaque journal pour le même changeset ; deux textes identiques sans hash n'existent pas dans ce format.

**Alternatives considered** : un générateur de journal propre (`changelog` de la config) qui écrirait du JSON : il changerait le journal lu sur npm, et les deux versions publiées resteraient à relire de toute façon.

## R3. Date d'une version

**Decision** : la date de la fusion sur `main` qui a écrit le titre de la version, lue par `git log --first-parent -m -S'## <version>' --format=%cs -- packages/core/CHANGELOG.md`. `pages.yml` passe à `fetch-depth: 0` pour avoir l'historique. Sans historique (clone superficiel de `ci.yml`, ou version introuvable), la date manque, le script l'écrit en avertissement, et la page affiche la version sans date.

**Rationale** : la publication part de cette fusion (principe VII) ; la spec demande l'historique du dépôt quand le journal ne porte pas la date.

**Alternatives considered** : `npm view @cristal-ui/core time` donne la date exacte, mais ajoute un appel réseau au build, alors que la spec prend la date dans l'historique du dépôt.

## R4. Format d'un changeset bilingue

**Decision** : le texte d'un changeset s'écrit en deux blocs, le français d'abord, chacun ouvert par un commentaire HTML :

- `<!-- fr -->` puis le texte français ;
- `<!-- en -->` puis le texte anglais.

La consigne d'action est une citation qui commence par `**À faire :**` en français et `**To do:**` en anglais, à la fin de chaque bloc. Le format exact est dans [contracts/changeset-bilingue.md](contracts/changeset-bilingue.md).

- Les commentaires ne s'affichent ni sur npm ni sur GitHub : le journal se lit comme deux paragraphes. La citation se voit partout.
- Le générateur par défaut met la première ligne après `- <hash>: ` et décale les suivantes : le découpage se fait après lecture de l'entrée (R2), pas sur le fichier brut.
- Une entrée sans marqueur est en anglais : c'est le cas des 54 entrées publiées (hypothèse de la spec : pas de traduction après coup).

**Alternatives considered** :
- Deux fichiers par changeset (`x.fr.md`, `x.en.md`) : changesets les publierait comme deux changements.
- Des titres visibles (« Français », « English ») : ils encombrent chaque entrée du journal, alors que la page n'en montre qu'une langue.
- Un champ de l'en-tête YAML : changesets n'accepte que les paquets et leur type dans l'en-tête.

## R5. Rubrique d'un changement

**Decision** : « À faire en mettant à jour » si l'entrée est dans une rubrique `Major Changes` ou porte une consigne d'action ; sinon « Nouveautés » pour `Minor Changes` et « Corrections » pour `Patch Changes` (hypothèse de la spec, FR-006). Une rubrique vide ne s'affiche pas.

## R6. Un module pour le format, deux usages

**Decision** : `scripts/changeset-text.mjs`, module pur à la racine :

- `splitLanguages(markdown)` → `{ fr?, en?, action: { fr?, en? } }` ;
- `changesetProblems(file, content)` → la liste des problèmes d'un fichier de `.changeset/` : langue manquante, consigne dans une seule langue, version majeure sans consigne (FR-014 à FR-016).

Il sert au script de la doc (R1) et à la vérification de la CI (R7). Les deux modules de `scripts/` ont des tests `node:test` (`scripts/*.test.mjs`), lancés par `pnpm test:scripts`.

**Rationale** : la CI et la page lisent le même format ; un seul module évite qu'ils divergent. `node:test` est intégré à Node 22 : pas de dépendance, pas de Vitest hors de `packages/core`.

## R7. Vérification en CI

**Decision** : `scripts/check-changesets.mjs`, lancé par `pnpm check:changesets` dans `ci.yml` juste après `pnpm check:lines`. Il lit chaque `.changeset/*.md` (sauf `README.md`), affiche une ligne par problème et sort en erreur s'il en trouve :

`.changeset/mode-densite.md : texte anglais manquant (<!-- en -->).`

- Une PR sans changeset n'a rien à vérifier (cas limite de la spec).
- `pnpm test:scripts` passe dans la même étape que `pnpm test`.

## R8. Les 12 changesets en attente

**Decision** : chacun passe au format bilingue dans cette spec, avant d'activer la vérification :

- les dix qui ont déjà les deux textes reçoivent les marqueurs `<!-- fr -->` et `<!-- en -->` ;
- `apis-formulaire-uniformes.md` et `icones.md` reçoivent leur texte anglais ;
- une consigne d'action est ajoutée, dans les deux langues, là où une application doit changer quelque chose.

Les candidats repérés pour une consigne :

- `navigation-application.md` : les initiales de `cr-avatar` ne sont plus dans `textContent` ;
- `apis-formulaire-uniformes.md` : un message `error` posé par le code rend le formulaire invalide ;
- les autres sont relus un à un pendant l'implémentation.

**Rationale** : sinon la CI échoue sur `main` dès la fusion, et les entrées de la prochaine version (0.2.0) seraient lues comme un seul bloc en anglais, français compris. La PR « Version des paquets » se met à jour seule à la fusion.

## R9. Affichage

**Decision** :

- `components/changelog.tsx` (serveur) : lit le JSON, choisit le texte de la langue de la page, rend le Markdown avec `Markdown` de Fumadocs (code, listes, liens conservés, FR-009), et passe les nœuds rendus à une vue client.
  - Langue absente : le texte d'origine est rendu dans un conteneur `lang="en"` et suivi de la mention « (en anglais) » (FR-007).
  - Liens vers les composants (FR-008) : la première mention de chaque balise de la table `components` du JSON (`cr-select` ou `` `cr-select` ``) devient un lien vers `/<langue>/docs/composants/<page>`. Une balise sans page (variable `--cr-…`, classe `cr-theme`) reste du texte. La table vient des `<ApiReference tag>` des pages de composants, lues par le script de R1.
- `components/changelog-view.tsx` (client) :
  - **Toutes les versions** : un titre par version (numéro, `<time>` de la date, type en `CrBadge`), puis les rubriques présentes et leurs changements, chacun avec ses paquets.
  - **Depuis une version** (US2) : une `CrSelect` « Version utilisée aujourd'hui » / « Version you use today ». Une version choisie regroupe les changements des versions plus récentes par rubrique, « À faire en mettant à jour » en tête, chacun avec sa version ; « Aucune action requise » quand cette rubrique est vide (FR-010, FR-012).
  - **Adresse** : le choix s'écrit dans `?from=0.1.0` par `history.replaceState`, et se relit au chargement (FR-011). Une version inconnue ou la dernière affiche toutes les versions, avec un message qui le dit.
  - **Annonce** : une zone `role="status"` annonce le résultat (« 12 changements depuis 0.1.0, dont 2 à faire »), FR-013.

**Rationale** : les composants Cristal servent la doc, comme `ThemeBuilder` ; la liste déroulante est déjà accessible au clavier et aux lecteurs d'écran.

**Alternatives considered** : un lien par version (`?from=` dans des liens) sans liste : moins de code, mais 2 versions aujourd'hui et des dizaines demain.

## R10. README et constitution

**Decision** : une section « Changesets » dans le README (format, exemple bilingue avec consigne, commande de vérification), FR-017. La règle n'entre pas dans la constitution ici (hypothèse de la spec : amendement proposé à part).

## R11. Accessibilité et vérification

**Decision** :

- **Tests unitaires** : `node:test` sur les journaux réels (54 changements, aucune ligne de dépendance, paquets, types) et sur des textes construits (bilingue, consigne, majeure sans consigne).
- **Page** : la doc n'a pas de tests e2e ; `quickstart.md` décrit la vérification à la main et un passage d'axe sur la page construite (`docs/out` servi en local), dans les deux langues et les deux thèmes (SC-006), sans l'ajouter à la CI.

**Alternatives considered** : un projet Playwright pour la doc : un serveur et une configuration de plus pour une seule page ; à reprendre si la doc gagne d'autres pages interactives.
