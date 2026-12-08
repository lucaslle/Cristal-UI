# Contrat : composants de texte et de structure

## Usage

```tsx
<CrHeading level={1}>Commandes</CrHeading>
<CrHeading level={3} size={5}>Dernières expéditions</CrHeading>

<CrText>
  Consultez nos <CrLink href="/retours">conditions de retour</CrLink>, ou{' '}
  <CrLink href="https://transporteur.example/suivi" external>suivez le colis sur le site du transporteur</CrLink>.
</CrText>
<CrText size="s" muted>Mis à jour il y a 5 minutes.</CrText>

<CrDivider />

<CrCollapsible label="Options avancées" headingLevel={3}>
  <CrInput label="Référence interne" />
</CrCollapsible>

<div style={{ display: 'flex', alignItems: 'center' }}>
  <CrButton>Exporter</CrButton>
  <CrDivider orientation="vertical" />
  <CrButton variant="secondary">Archiver</CrButton>
</div>
```

En HTML : `<cr-link href="…" external>`, `<cr-heading level="3" size="5">`, `<cr-text size="s" muted>`, `<cr-collapsible label="…" heading-level="3" open>`, `<cr-divider orientation="vertical">`.

## Garanties

### `cr-link`

- Un vrai `<a>` : Ctrl/Cmd+clic, clic molette et menu du navigateur fonctionnent comme sur tout lien.
- Taille, police et interlignage du texte autour ; souligné ; couleur `--cr-color-primary-text` (4,5:1 avec le fond).
- Focus visible sur chaque ligne d'un lien coupé ; survol distinct (soulignement plus épais).
- **Nouvel onglet** (`external` ou `target="_blank"`) :
  - `rel="noopener noreferrer"` ;
  - icône de sortie qui ne se sépare pas du dernier mot ;
  - nom accessible suivi de « (s'ouvre dans un nouvel onglet) » ou « (opens in a new tab) » selon la langue.
- Sans `href` : texte simple, hors de la tabulation.
- Pour naviguer sans recharger la page dans Next.js, les liens internes gardent `Link` de Next.js (voir research R2).

### `cr-heading` et `cr-text`

- `cr-heading` est un titre de niveau `level` pour les lecteurs d'écran, quelle que soit sa taille.
- Tailles, graisses, hauteurs de ligne et couleurs des tokens ; `muted` garde 4,5:1.
- Le texte reste dans la page : sélection, traduction, recherche du navigateur, et visible avant le chargement des composants.

### `cr-collapsible`

- Mêmes aspect, animation, noms, état désactivé, slot `meta` et `crToggle` que `cr-accordion-item`.
- L'en-tête est un titre de niveau `headingLevel` (3 par défaut) qui contient un bouton `aria-expanded`.
- Fermé, le contenu est caché à tous (`hidden`) : ni visible, ni annoncé, ni focalisable.
- Ouvert au chargement : ouvert dès son premier rendu, sans animation.
- Dans un `cr-accordion`, il reste indépendant.

### `cr-divider`

- `role="separator"`, vertical annoncé avec `aria-orientation`. Jamais focalisable.
- Horizontal : toute la largeur ; vertical : toute la hauteur de la ligne, une ligne de texte au moins.

## Zones et variables

| Composant | Zones (`::part`) | Variables |
|---|---|---|
| `cr-link` | `link`, `icon` | `--cr-link-color`, `--cr-link-hover-color` |
| `cr-heading` | `heading` | — (tokens `--cr-font-size-heading-*`) |
| `cr-text` | `text` | — |
| `cr-collapsible` | `header`, `panel` | celles de `cr-accordion-item` |
| `cr-divider` | — | `--cr-divider-spacing`, `--cr-divider-color` |

## Accessibilité

Aucune violation axe (WCAG 2.2 AA) dans les états de FR-018, dans les deux thèmes :
- lien interne, lien externe et lien au focus ;
- titres de tous niveaux, paragraphe normal et secondaire ;
- bloc ouvert, fermé et désactivé ;
- séparateur horizontal et vertical.
