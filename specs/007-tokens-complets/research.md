# Research : tokens complets et variables CSS documentées

Constat au démarrage du plan (branche principale après la spec 011) :

- **Tokens** : `@cristal-ui/tokens` est construit par style-dictionary depuis `src/*.json` (clair) et `dark/*.json` (sombre). Les fichiers `build/tokens.css` et `build/tokens-dark.css` sont lus par la page « Thème » (`TokenTable`).
- **Rayons** :
  - 22 `border-radius: 999px` dans les composants (23 occurrences de `999px` dans 17 fichiers) ;
  - 31 `50%` (formes rondes par nature) ;
  - des détails de 1 à 3 px ;
  - deux `4px`.
- **Ombres** : `--cr-shadow-m` est utilisé partout où l'ombre vaut sa valeur. Restent 14 ombres littérales :
  - 3 ombres portées neutres de panneau ou de carte ;
  - 3 ombres de petites poignées ;
  - 1 ombre directionnelle de colonne fixée ;
  - le reste en halos colorés et en effets de signature (météo, carte bancaire, erreur animée, bascule de thème, cartes de la grille).
- **Empilement** : `z-index: 10` (infobulle) et `1000` (zone des notifications). Les autres `z-index` (de -1 à 5) ordonnent des couches à l'intérieur d'un composant.
- **Animations** :
  - 111 déclarations `transition` ;
  - durées les plus fréquentes : 0.3 s (42), 0.2 s (39), 0.25 s (27), 0.15 s (17) ;
  - courbes : `ease-out` (39), `cubic-bezier(0.2, 0.8, 0.2, 1)` (35), `linear` (30), `ease-in` (20), et plusieurs ressorts proches de `cubic-bezier(0.3, 1.5, 0.5, 1)`.
- **Typographie** :
  - tailles en pixels : 11 px (1), 12 px (2), 14 px (1), 15 px (1), 16 px (3), 17 px (1) ;
  - hauteurs de ligne : 1 (5), 1.3, 1.5 et 1.6 (3 chacune), plus quelques valeurs en pixels.
- **Avertissement** : `cr-input`, `cr-table` et `cr-alert` lisent `var(--cr-color-warning, #d97706)`.
- **Variables de composant** : une cinquantaine de noms `--cr-<composant>-…`. Une seule est documentée par `@prop` (`--cr-field-height`, dans `global/field-size.css`).
  - Stencil rassemble ces commentaires dans `styles` de `docs-json`, puis dans `cssProperties` du manifeste (spec 011).
  - `ApiReference` ne les affiche pas encore.
- **Bouton** : il définit ses variables sur `:host` (`--cr-button-background: …`). Une valeur posée sur un conteneur est donc masquée par celle de l'hôte (FR-014).
- **Filet** : les 194 captures de la spec 011 comparent au pixel près (seuil 0), dans les deux thèmes.

## R1. Rayons

**Decision** :
- **`--cr-radius-pill: 999px`** et **`--cr-radius-s: 4px`**, à côté de `m` (6 px) et `l` (12 px), inchangés.
- **Les 22 formes pilule** passent à `var(--cr-radius-pill)`, et les deux `4px` à `var(--cr-radius-s)`.
- **Restent propres au composant** :
  - les formes rondes (`50%`) : avatar, point de statut, poignée de curseur ;
  - les détails de 1 à 3 px ;
  - les rayons en unités de conteneur de la carte bancaire (`cqw`), qui suivent son dessin.

**Rationale** : 4 px est la seule petite valeur déjà répétée. Les détails de 1 à 3 px restent en dur, comme le prévoit la spec (cas limites).

## R2. Ombres

**Decision** : trois tokens, dont les valeurs sont celles déjà employées (FR-001) :

| Token | Clair | Sombre | Remplace |
|---|---|---|---|
| `--cr-shadow-s` | `0 1px 2px color-mix(in oklab, var(--cr-color-text) 6%, transparent)` | même expression | carte de la grille ; première couche de l'ombre du tableau |
| `--cr-shadow-m` | inchangé | inchangé | inchangé |
| `--cr-shadow-l` | `0 16px 48px rgba(17, 24, 39, 0.24)` | même valeur | tiroir flottant |

**Valeur sombre** : la spec souhaite une valeur « adaptée au fond sombre ». Aujourd'hui, ces ombres ont la même valeur dans les deux thèmes. En changer serait une différence visuelle, interdite par FR-001 et SC-001. Les deux thèmes ont donc chacun leur entrée, qui reprend la valeur actuelle.

**Ce qui reste écrit dans le composant** :
- les ombres de poignée de 1 à 3 px (bascule de thème, redimensionnement de la grille) : des détails de dessin, comme les petits rayons ;
- l'ombre de bord de colonne fixée, horizontale ;
- les halos colorés (étape active, quantité, carte de grille en relief) ;
- les effets de signature (météo, carte bancaire, erreur animée).

Ce ne sont pas des ombres portées de panneau. SC-002 est vérifié sur les ombres portées neutres : panneaux, cartes, fenêtres, tiroir, tableau.

**Alternatives considered** : des valeurs nouvelles pour `s` et `l` (rendu changé) ; un token par ombre existante (une dizaine de tokens qu'aucune marque ne réglerait).

## R3. Empilement

**Decision** : `--cr-z-tooltip: 10` et `--cr-z-toast: 1000`, aux valeurs actuelles. Les modales, menus, listes, calendrier, fenêtre contextuelle et carte au survol sont dans la couche supérieure du navigateur, et n'en ont pas besoin. Les `z-index` internes (-1 à 5) restent propres au composant.

**Note** : la zone des notifications est un `popover="manual"` depuis la spec 003, donc elle aussi dans la couche supérieure. Son `z-index` ne joue que si le navigateur ne connaît pas les popovers. Le token est quand même exposé et documenté (FR-005, US5). La page « Thème » explique l'ordre : couche supérieure du navigateur, puis `--cr-z-toast`, puis `--cr-z-tooltip`, avec de la place en dessous pour les éléments de l'application.

## R4. Durées et courbes

**Decision** :

| Token | Valeur | Usage |
|---|---|---|
| `--cr-duration-fast` | `0.15s` | survol, petits changements d'état |
| `--cr-duration-medium` | `0.2s` | ouverture, fermeture |
| `--cr-duration-slow` | `0.3s` | panneaux, déplacements |
| `--cr-ease-standard` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | courbe des transitions standard |
| `--cr-ease-in` | `ease-in` | sorties |
| `--cr-ease-out` | `ease-out` | entrées |
| `--cr-ease-bounce` | `cubic-bezier(0.3, 1.5, 0.5, 1)` | ressort |

**Où on remplace** :
- **Remplacé** : seulement une valeur **égale** à un token, dans les `transition` et les animations d'ouverture et de fermeture des composants standard (boutons, champs, menus, listes, fenêtres, tiroir, onglets, accordéon, alerte, infobulle).
- **Gardent leurs valeurs** : les animations de signature (nombre animé, météo, fond animé, bascule de thème, erreurs animées, quantité, code, étapes en forme, grille déplaçable) et les ressorts voisins mais différents (`1.4`, `1.6`, `1.35`…), ainsi que les durées de 0.25 s et 0.35 s. Une valeur proche n'est jamais arrondie au token : le rendu ne doit pas changer.
- **Animations pilotées par le code** (36 réglages) : elles lisent le token par `getComputedStyle`, seulement si leur valeur est égale à un token. Sinon, elles restent telles quelles.

**Animations réduites** (FR-016) : les règles `@media (prefers-reduced-motion: reduce)` existantes coupent déjà les transitions. Elles ne dépendent d'aucun token, et restent les mêmes.

**Vérification** (SC-006) : un test e2e double les trois durées sur la page de démonstration et lit la durée calculée de la transition de 5 composants (bouton, champ, menu, liste, tiroir).

## R5. Typographie

**Decision** :
- **`--cr-font-size-xs: 11px`** reprend la seule valeur de 11 px (pastille du bouton-icône).
- **`--cr-font-size-xl: 20px`** n'a pas de valeur existante (rien entre 17 et 56 px). C'est le pas suivant de l'échelle (12, 14, 16, puis 20) : un réglage pour les titres des applications, que les composants n'utilisent pas pour l'instant.
- **Hauteurs de ligne** : `--cr-line-height-tight: 1.3`, `--cr-line-height-normal: 1.5`, `--cr-line-height-relaxed: 1.6`.
- **Remplacements** : les tailles en pixels égales à un token (12, 14 et 16 px) et les hauteurs de ligne 1.3, 1.5 et 1.6 passent au token. `line-height: 1` (icônes, chiffres) et les valeurs en `cqw` restent.

## R6. Couleur d'avertissement

**Decision** : `--cr-color-warning: #d97706` dans les deux thèmes, la valeur de secours actuelle. Les trois composants lisent `var(--cr-color-warning)` sans secours (FR-008). Le thème sombre a son entrée dans `dark/color.json`, avec la même valeur pour l'instant, puisque le rendu ne doit pas changer. L'alerte ajuste déjà la luminosité par `oklch`.

## R7. Variables de composant réglables depuis un conteneur

**Decision** : un modèle en deux couches.
- **La variable publique** (`--cr-button-background`) n'est **jamais définie** par le composant. Il la lit avec une valeur de repli : `background: var(--cr-button-background, var(--_background))`.
- **Les variantes et les tailles** posent une variable privée (`--_background`, préfixe `--_`), qui n'est pas documentée.

Une valeur posée sur l'élément, sur un conteneur ou à la racine passe donc par l'héritage (FR-014), et l'emporte sur le token global (cas limite).

**Compatibilité** (FR-002) : une règle de la page sur l'élément (`cr-button { --cr-button-background: … }`) marche comme avant. La valeur par défaut est la même, donc le rendu aussi.

**Rationale** : aujourd'hui, le bouton pose ses variables sur `:host`, ce qui masque une valeur venue d'un conteneur.

**Alternatives considered** : garder la définition sur `:host` (contraire à FR-014) ; des noms de variante dans la variable publique (`--cr-button-primary-background`), soit beaucoup plus de noms à documenter.

## R8. Variables exposées (FR-012, FR-013)

**Decision** : le modèle de nommage du bouton, `--cr-<composant>-<propriété>`.

| Composants | Variables |
|---|---|
| Les 16 champs (partagées, `global/field.css`) | `--cr-field-background`, `--cr-field-border`, `--cr-field-radius`, `--cr-field-padding`, `--cr-field-height` (existante) |
| Bouton, bouton-icône | `--cr-button-background`, `-background-hover`, `-color`, `-border` (existantes), `--cr-button-radius`, `--cr-button-padding`, `--cr-button-height` (existante) |
| Carte, modale, tiroir, alerte, pastille, infobulle | `--cr-<composant>-background`, `-border`, `-radius`, `-padding` |
| Panneaux de menu et de fenêtre contextuelle (`global/popup.css`) | `--cr-popup-background`, `-border`, `-radius`, `-padding` |
| Tableau | `--cr-table-background`, `-border`, `-radius`, plus `--cr-table-row-padding` (existante) |

Cela fait 27 composants : 16 champs, le bouton, le bouton-icône, la carte, la modale, le tiroir, le menu, la fenêtre contextuelle, l'infobulle, l'alerte, la pastille et le tableau.

**Bordure** : la variable porte la **couleur** (comme `--cr-button-border`), pas le raccourci entier. La largeur et le style restent ceux du composant.

**Marge intérieure de la modale** : elle s'applique au contenu, et le bouton de fermeture garde sa place par rapport au bord (US3, scénario 3).

## R9. Documentation des variables

**Decision** :
- **Variables réglables** : un commentaire `@prop` dans le fichier CSS qui les lit, avec le rôle et la valeur par défaut, par exemple `@prop --cr-button-radius: Rayon des coins (défaut : var(--cr-radius-m)).` Stencil les reprend dans `docs-json` (`styles`), dans `custom-elements.json` (`cssProperties`) et dans `vscode-data.json` sans travail de plus.
- **Variables internes** (`-from`, `-spring`, `-ease`, `-flow`, `-shift`, `-fold`…) : pas de `@prop`, donc absentes de la doc (FR-011).
- **`ApiReference`** gagne une section « Variables CSS » / « CSS variables » sous les zones stylables. Les intitulés sont traduits, et les descriptions sont les commentaires en français, comme le reste de la référence.
- **La page « Thème »** gagne une section par famille de tokens (rayons, ombres, empilement, animations, typographie, avertissement), avec `TokenTable` dans les deux thèmes, en français et en anglais (FR-015).

**Classement des variables existantes** (FR-010, SC-004) : chaque nom de l'inventaire est classé « réglable » ou « interne » dans data-model.md. Une variable déjà citée dans la doc (`--cr-drawer-width`, `--cr-table-max-height`…) est réglable par définition.

## R10. Vérifications

**Decision** :
- **Rendu inchangé** (FR-001, SC-001) : les 194 captures de la spec 011, au seuil 0, sans régénération, après chaque lot de remplacements.
- **Tokens suivis** (SC-003) : un test e2e sur `/captures` pose `--cr-radius-*: 0` et des ombres repérables à la racine, puis parcourt tous les éléments des composants (shadow DOM compris). Il échoue en nommant tout coin encore arrondi (hors `50%` et détails listés) ou toute ombre portée neutre qui ne suit pas.
- **Variables** (US3, SC-005) : un test e2e par famille pose les variables sur un conteneur et vérifie le style calculé des 27 composants ; un composant hors du conteneur ne change pas.
- **Durées** (SC-006) et **empilement** (US5) : un test chacun.
- **Doc** (SC-004) : un test unitaire vérifie que chaque variable réglable de l'inventaire a une entrée `styles` dans `docs-json`, et qu'aucune variable interne n'y figure.
- **Contrastes et axe** (FR-017) : les suites e2e existantes, inchangées.

## R11. Publication

**Decision** :
- **Changeset `minor`** pour `@cristal-ui/tokens` (nouveaux tokens) et `@cristal-ui/core` (variables et documentation), en français et en anglais.
- **Aucune rupture** : noms et valeurs existants conservés (FR-002, SC-007).
