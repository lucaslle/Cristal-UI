# Research : composants de texte et de structure

Constat au démarrage du plan (branche principale après la spec 012) :

- **Tokens de police** (`packages/tokens/src/font.json`) :
  - tailles `xs` 11 px, `s` 12 px, `m` 14 px, `l` 16 px, `xl` 20 px ;
  - graisses `medium` 500 et `bold` 600 ;
  - hauteurs de ligne `tight` 1,3, `normal` 1,5 et `relaxed` 1,6.

  Aucune taille au-delà de 20 px, aucune taille de titre. Couleurs utiles : `--cr-color-text`, `--cr-color-text-muted`, `--cr-color-primary-text` (texte lisible sur fond, 4,5:1 calculé), `--cr-color-border`. Espacements : 4, 8, 16, 24, 32 et 48 px.
- **Icône de sortie** : `iconExternalLink` existe dans `src/icons/paths.ts` (jeu d'icônes, spec 013), déjà tracée au build par `scripts/inline-icons.ts`.
- **Liens existants** : `cr-button` et `cr-icon-button` avec `href` rendent un `<a>` dans leur shadow DOM, et ajoutent `rel="noopener noreferrer"` avec `target="_blank"`, sans rien signaler. La barre latérale et le fil d'Ariane prennent au contraire des liens écrits par l'application (`<a>` ou `Link` de Next.js), pour la navigation côté client.
- **Section d'accordéon** (`cr-accordion-item`, 136 lignes) :
  - props `label`, `open`, `disabled` et `crToggle` ;
  - slot `meta`, zones `header` et `panel` ;
  - en-tête `role="heading"` dont le niveau vient du `cr-accordion` parent (3 sans parent) ;
  - animation de hauteur et d'opacité (300 ms, `EASE`), rien avec « réduire les animations » ;
  - son CSS (`cr-accordion-item.css`) vaut pour la variante `list` sans attribut : il convient tel quel à un bloc seul. `cr-accordion` ne compte que ses enfants `CR-ACCORDION-ITEM`.
- **Démos de la doc** (107 en français, 106 en anglais) :
  - `fontSize` en ligne dans 8 démos (et leurs versions anglaises) : nombres (`number-format`, `number-steps`), chiffres de grille (`grid-layout-*`), météo, galerie d'icônes, galerie de fonds, chargeur ;
  - `<p>` dans 32 démos ;
  - `<h…>` dans 7 ;
  - `<a>` dans 5 : la barre latérale, le cadre d'application et le fil d'Ariane prennent des liens écrits par l'application, par conception ; la carte au survol et l'infobulle écrivent des liens de texte.
- **Rendu serveur** : les enveloppes React n'écrivent côté serveur que la balise, ses attributs et ses enfants ; le shadow DOM arrive au chargement (spec 005, `tests/first-render.ts`).

## R1. Cinq composants

**Decision** : `cr-link`, `cr-heading`, `cr-text`, `cr-collapsible` et `cr-divider`.

- Le titre et le paragraphe sont deux balises, parce que leurs réglages diffèrent (niveau et taille d'un côté, taille et ton de l'autre).
- Ils partagent une page de doc, « Titres et textes », comme `cr-alert` et `cr-toaster` partagent « Alerte ». Chaque composant a sa référence d'API (FR-016).
- `cr-divider` : le nom courant de ce composant ; son rôle ARIA reste `separator`.

**Alternatives considered** : un seul `cr-text` avec `as="h2"` : la taille et le niveau s'y mélangent, ce que la spec veut justement séparer (US2).

## R2. Le lien porte son propre `<a>`

**Decision** : `cr-link` rend un `<a part="link">` dans son shadow DOM, avec un slot pour le texte, comme `cr-button` avec `href` :

- `href`, `target`, `external` et `label` (nom accessible quand le lien n'a pas de texte) ;
- `external` pose `target="_blank"` ;
- tout nouvel onglet (`external` ou `target="_blank"`, FR-005) ajoute `rel="noopener noreferrer"`, l'icône de sortie et le texte caché « (s'ouvre dans un nouvel onglet) » / « (opens in a new tab) », dans le lien, donc dans son nom accessible (WCAG G201) ;
- sans `href`, le `<a>` n'a pas de `href` : il n'est ni focalisable ni annoncé comme lien (cas limite).

**Rationale** : le texte annoncé doit faire partie du nom du lien, donc se trouver dans le même élément `<a>` que le texte. Avec un `<a>` écrit par l'application et glissé dans le composant, le composant ne pourrait y ajouter ce texte qu'en modifiant le DOM de l'application, ce que React défait au rendu suivant.

**Alternatives considered** : prendre un `<a>` ou un `Link` de Next.js en enfant, comme la barre latérale, pour la navigation côté client. C'est écarté pour le signalement du nouvel onglet (ci-dessus). La page qui veut naviguer sans rechargement garde `Link` de Next.js pour ses liens internes ; c'est noté dans la doc.

## R3. Le lien dans la phrase

**Decision** :

- **Hôte** `display: inline`, le `<a>` hérite de la police, de la taille et de l'interlignage (`font: inherit`).
- **Aspect** : couleur `--cr-color-primary-text`, soulignement (`text-underline-offset: 0.15em`) ; au survol, soulignement plus épais et couleur de survol.
- **Focus** : `outline` de focus avec `box-decoration-break: clone`, pour un contour sur chaque ligne d'un lien coupé (FR-003).
- **Icône collée au dernier mot** : un caractère « gluon » U+2060 (word joiner) précède l'icône `inline-block` ; le navigateur ne coupe plus la ligne entre le texte et l'icône.
- **Lien sans nom** : sans texte (après suppression des espaces) et sans `label`, un `console.warn` nomme le `href`.

**Rationale** : le soulignement distingue le lien du texte voisin sans la couleur seule (WCAG 1.4.1), même dans une alerte ou une pastille colorée.

## R4. Tailles de titre dans les tokens

**Decision** : six tokens `--cr-font-size-heading-1` à `-6` dans `font.json` : 32, 24, 20, 18, 16 et 14 px. Le niveau 3 réutilise `{font.size.xl}`, le 5 `{font.size.l}` et le 6 `{font.size.m}`. Les tailles existantes ne changent pas.

- **Titre** : taille du token choisi, graisse `bold`, hauteur de ligne `tight`, couleur `--cr-color-text`.
- **Paragraphe** : `s` 12, `m` 14 (défaut) et `l` 16 px, hauteur de ligne `normal`.

**Rationale** : la spec 007 laisse l'échelle sans tailles de titre ; une échelle de six pas suffit à SC-003 (36 combinaisons). Des tokens nommés par niveau se lisent mieux que des tailles `2xl`, `3xl`, qui ne disent pas leur usage.

**Alternatives considered** : prolonger l'échelle (`2xl`, `3xl`, `4xl`) et mapper les niveaux dessus : trois tokens de moins, mais le lien entre niveau et taille devient implicite.

## R5. Titre : niveau et taille séparés

**Decision** : `cr-heading` rend un vrai `<h1>`…`<h6>` (`part="heading"`) selon `level` (1 à 6, 2 par défaut ; toute autre valeur vaut 2), avec un slot pour le texte. `size` (1 à 6) choisit le token ; sans `size` ou avec une valeur inconnue, la taille suit le niveau.

- Marges : aucune au-dessus, `--cr-spacing-sm` dessous ; hôte `display: block`.
- Le texte reste dans le DOM léger : sélectionnable, traduisible, trouvable par la recherche du navigateur, visible avant le chargement des composants (FR-009).

**Alternatives considered** : `role="heading"` et `aria-level` posés sur l'hôte. C'est équivalent pour les lecteurs d'écran, mais un `<hN>` natif garde la sémantique même pour les outils qui ignorent `aria-level`.

## R6. Paragraphe

**Decision** : `cr-text` rend un `<p part="text">` avec un slot. `size` (`s`, `m`, `l` ; `m` par défaut), `muted` pour le ton secondaire (`--cr-color-text-muted`, 4,5:1 dans les deux thèmes par la spec 007). Marges : `--cr-spacing-lg` sous le paragraphe, aucune s'il est le dernier de son conteneur (`:host(:last-child)`).

**Alternatives considered** : `tone="secondary"` : un seul ton de plus aujourd'hui, un booléen suffit, et `muted` reprend le nom du token.

## R7. Bloc repliable : le comportement partagé avec la section d'accordéon

**Decision** : `cr-collapsible` a les mêmes noms que la section d'accordéon (`label`, `open`, `disabled`, `crToggle`, slot `meta`, zones `header` et `panel`, FR-012), plus `headingLevel` (3 par défaut, FR-011). Le code commun est extrait de `cr-accordion-item`, sans changer son comportement :

- `utils/collapse.ts` : `slide(panel, open, onEnd)`, l'animation de hauteur et d'opacité (300 ms, `EASE`), sans effet avec « réduire les animations » ;
- `utils/collapse-view.tsx` : `CollapseItem`, l'en-tête (`role="heading"`, bouton `aria-expanded`, `aria-controls`, libellé, `meta`, chevron) et le panneau (`role="region"`, `hidden` fermé) ; la section d'accordéon y ajoute son numéro et ses variantes ;
- le style vient de `cr-accordion-item.css`, que `cr-collapsible` liste dans `styleUrls`.

Un bloc placé dans un `cr-accordion` n'en devient pas une section : l'accordéon ne compte que ses `cr-accordion-item`.

**Rationale** : la spec veut le même aspect, la même animation et les mêmes noms, sans recopie ; `accordion.spec.ts` et les captures de l'accordéon vérifient que l'extraction ne change rien (SC-006).

**Alternatives considered** :
- Un `cr-accordion-item` dans le shadow DOM du bloc : deux composants, deux `crToggle` et un slot `meta` à faire suivre.
- Un `<details>` natif : il s'ouvre par la recherche du navigateur (hors périmètre), et son animation et son niveau de titre diffèrent de la section d'accordéon.

## R8. Séparateur

**Decision** : `cr-divider` porte `role="separator"` sur l'hôte, et `aria-orientation="vertical"` avec `orientation="vertical"`. Il ne reçoit jamais le focus (FR-015).

- **Horizontal** : trait de 1 px `--cr-color-border` sur toute la largeur, marges `--cr-spacing-lg` dessus et dessous.
- **Vertical** : trait de 1 px qui s'étire sur la hauteur de la ligne (`align-self: stretch`), au moins une ligne de texte (`min-height: 1lh`), marges `--cr-spacing-sm` à gauche et à droite.
- Une variable `--cr-divider-spacing` règle la marge.

## R9. Textes intégrés

**Decision** : un seul texte, `newTab` : « (s'ouvre dans un nouvel onglet) » / « (opens in a new tab) », dans `messages-fr.ts` et `messages-en.ts`. Il suit l'attribut `lang` (principe VI).

## R10. Démos de la doc

**Decision** : les démos qui écrivent à la main des paragraphes, des titres, des liens de texte ou des tailles de police passent aux nouveaux composants (FR-017, SC-002), en français et en anglais.

- `<p>` → `CrText` (`muted` au lieu d'une couleur atténuée) ; `<h…>` → `CrHeading` ; liens de texte de la carte au survol et de l'infobulle → `CrLink`.
- `fontSize` en ligne :
  - texte → `CrText size` ou `CrHeading size` ;
  - grands nombres → `CrHeading` à la taille voulue s'ils titrent une tuile, sinon `CrText size="l"` en `strong` ;
  - chargeur → sa variable de taille, s'il en a une, sinon un conteneur `CrText`.
- Restent des `<a>` : la barre latérale, le cadre d'application et le fil d'Ariane, qui prennent des liens écrits par l'application.
- Les démos du lien, du titre, du paragraphe, du bloc et du séparateur s'ajoutent (`docs/demos/` et `en/`).

**Alternatives considered** : migrer seulement les tailles de police (SC-002) : la spec demande aussi les paragraphes, titres et liens (FR-017).

## R11. Tests

**Decision** :

- **Vitest** : la logique pure du titre (`headingLevel(value)` et `headingSize(level, size)`, bornes et replis) dans `utils/heading.ts`.
- **e2e** sur une page `/texte` du playground :
  - un fichier par composant : `link`, `heading-text`, `collapsible` et `divider` ;
  - un fichier d'accessibilité, `text-a11y`, pour axe dans les états de FR-018 × 2 thèmes ;
  - l'icône collée au dernier mot, mesurée à une largeur étroite ;
  - les noms annoncés ;
  - le plan de titres lu par l'arbre d'accessibilité.
- **Captures** (spec 011) : un cadre par composant à la fin de `/captures`, plus le bloc ouvert.
- **Poids** : un seuil par composant.
- `accordion.spec.ts` et les captures de l'accordéon passent sans changement.
