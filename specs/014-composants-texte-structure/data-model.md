# Data model : composants de texte et de structure

## `cr-link`

| Propriété | Type | Défaut | Règle |
|---|---|---|---|
| `href` | chaîne ? | — | Sans `href`, le `<a>` n'en a pas : ni focalisable, ni lien. |
| `target` | chaîne ? | — | Transmis au `<a>`. `_blank` compte comme un nouvel onglet. |
| `external` | booléen | `false` | Pose `target="_blank"`. |
| `label` | chaîne ? | — | Nom accessible quand le lien n'a pas de texte (icône seule). |

Dérivé : **nouvel onglet** = `external` ou `target === '_blank'` →
- `rel="noopener noreferrer"` ;
- l'icône de sortie, précédée de U+2060 ;
- le texte caché `newTab` dans le `<a>`.

Avec `label`, `aria-label` vaut `label`, suivi de `newTab` s'il y a un nouvel onglet.

Avertissement : pas de texte (espaces ignorés) et pas de `label` → `console.warn` qui cite le `href`.

## `cr-heading`

| Propriété | Type | Défaut | Règle |
|---|---|---|---|
| `level` | nombre | `2` | Entier de 1 à 6 ; toute autre valeur vaut 2. Donne la balise `<h1>`…`<h6>`. |
| `size` | nombre ? | — | Entier de 1 à 6 ; absent ou inconnu → la taille du niveau. Donne le token `--cr-font-size-heading-<size>`. |

Logique pure (`utils/heading.ts`) :
- `headingLevel(value)` → 1…6, 2 par défaut ;
- `headingSize(level, size)` → 1…6.

## `cr-text`

| Propriété | Type | Défaut | Règle |
|---|---|---|---|
| `size` | `'s'` \| `'m'` \| `'l'` | `'m'` | 12, 14 ou 16 px (`--cr-font-size-s/m/l`). |
| `muted` | booléen | `false` | Couleur `--cr-color-text-muted` (4,5:1 dans les deux thèmes). |

## `cr-collapsible`

| Membre | Type | Défaut | Règle |
|---|---|---|---|
| `label` | chaîne | — | Texte de l'en-tête (obligatoire). |
| `open` | booléen, reflété, modifiable | `false` | Ouvert au chargement → affiché ouvert dès le premier rendu, sans animation. |
| `disabled` | booléen, reflété | `false` | En-tête visible, bouton désactivé, ne s'ouvre pas. |
| `headingLevel` | nombre | `3` | `aria-level` de l'en-tête, de 1 à 6 (même repli que `headingLevel`). |
| `crToggle` | événement `boolean` | — | À chaque ouverture ou fermeture ; `true` si ouvert. |

États (`:state()`, spec 008) : `open`. Slots : défaut (contenu), `meta`. Zones : `header`, `panel`.

Transitions :

| De | Événement | Vers | Effet |
|---|---|---|---|
| fermé | clic, Entrée, Espace sur l'en-tête | ouvert | `crToggle(true)`, glissement (aucun avec « réduire les animations ») |
| ouvert | idem | fermeture → fermé | `crToggle(false)`, glissement puis `hidden` |
| tout état | `open` changé par le code | idem | idem |
| désactivé | clic | — | rien |

## `cr-divider`

| Propriété | Type | Défaut | Règle |
|---|---|---|---|
| `orientation` | `'horizontal'` \| `'vertical'` | `'horizontal'` | Hôte `role="separator"` ; `aria-orientation="vertical"` en vertical. |

Variable : `--cr-divider-spacing` (marge, `--cr-spacing-lg` en horizontal, `--cr-spacing-sm` en vertical).

## Tokens ajoutés (`@cristal-ui/tokens`)

| Token | Valeur |
|---|---|
| `--cr-font-size-heading-1` | 32px |
| `--cr-font-size-heading-2` | 24px |
| `--cr-font-size-heading-3` | `{font.size.xl}` (20px) |
| `--cr-font-size-heading-4` | 18px |
| `--cr-font-size-heading-5` | `{font.size.l}` (16px) |
| `--cr-font-size-heading-6` | `{font.size.m}` (14px) |

## Textes intégrés

| Clé | Français | Anglais |
|---|---|---|
| `newTab` | (s'ouvre dans un nouvel onglet) | (opens in a new tab) |
