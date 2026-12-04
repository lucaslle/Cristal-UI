# Contrat : cadre d'application

## Assemblage (le seul style écrit par l'application, SC-001)

```html
<body>
  <cr-skip-link></cr-skip-link>
  <div class="cadre">
    <cr-topbar sidebar="nav">
      Cristal Commerce
      <cr-icon-button slot="actions" label="Notifications"><cr-icon-bell></cr-icon-bell></cr-icon-button>
      <cr-theme-toggle slot="actions"></cr-theme-toggle>
      <cr-menu slot="user" label="Mia Laurent" accessible-label="Compte de Mia Laurent">
        <cr-avatar slot="trigger" name="Mia Laurent" size="s"></cr-avatar>
        <span slot="trigger">Mia Laurent</span>
        <option value="profil">Profil</option>
        <option value="parametres">Paramètres</option>
        <option value="deconnexion">Se déconnecter</option>
      </cr-menu>
    </cr-topbar>
    <cr-sidebar id="nav">
      <a href="/" aria-current="page"><cr-icon-home></cr-icon-home>Tableau de bord</a>
      <cr-sidebar-group label="Commandes">
        <cr-icon-cart slot="icon"></cr-icon-cart>
        <a href="/commandes/en-cours">En cours</a>
        <a href="/commandes/expediees">Expédiées</a>
        <a href="/commandes/retours">Retours</a>
      </cr-sidebar-group>
      <a href="/catalogue"><cr-icon-edit></cr-icon-edit>Catalogue</a>
      <a href="/clients"><cr-icon-user></cr-icon-user>Clients</a>
    </cr-sidebar>
    <main>…</main>
  </div>
</body>
```

```css
.cadre { display: grid; grid-template: auto 1fr / auto 1fr; min-height: 100vh; }
cr-topbar { grid-column: 1 / -1; }
```

Script de l'application, seulement : choisir le lien qui porte `aria-current="page"`, et garder `collapsed` (écouter `crCollapse`, le rendre au chargement).

## Garanties

- **Accessibilité** :
  - `cr-sidebar` est un bloc `navigation` nommé ; la page courante est annoncée ; chaque en-tête de groupe annonce « développé » ou « réduit » ;
  - `cr-topbar` est la bannière ;
  - le bouton « Menu » et le bouton de repli annoncent leur état ;
  - le panneau sur mobile se comporte comme `cr-drawer` ;
  - aucune violation axe dépliée, repliée, en panneau, menu de compte ouvert, dans les deux thèmes.
- **Clavier** : Tab dans l'ordre d'affichage ; Entrée et Espace sur les en-têtes de groupe ; Échap ferme le panneau, le panneau flottant d'un groupe replié, l'infobulle et le menu de compte. Contenu principal en 2 appuis depuis le haut (Tab, Entrée).
- **Rendu serveur** : page courante, groupe ouvert, état replié et masquage sous le seuil présents dès le HTML serveur, sans saut au chargement.
- **Routeurs** : les liens restent ceux de l'application (`<a>`, `Link`) ; Ctrl/Cmd+clic et clic molette fonctionnent.
- **Langue** : textes intégrés en français et en anglais selon `lang`, chacun remplaçable.
- **Mouvement** : avec « réduire les animations », repli, groupes et panneau changent sans mouvement.

## Zones stylables et variables

| Élément | Zones (`part`) | Variables |
|---|---|---|
| `cr-sidebar` | `nav`, `panel`, `collapse`, `tooltip` | `--cr-sidebar-width`, `--cr-sidebar-collapsed-width`, `--cr-sidebar-background` |
| `cr-sidebar-group` | `header`, `items` | — |
| `cr-topbar` | `bar`, `menu`, `title`, `actions`, `user` | `--cr-topbar-height`, `--cr-topbar-background` |
| `cr-skip-link` | `link` | — |
| `cr-menu` (ajout) | slot `trigger` | — |

États stylables (spec 008) : `cr-sidebar` `:state(collapsed)`, `:state(panel)`, `:state(open)` ; `cr-sidebar-group` `:state(open)`.

## Ce qui ne change pas

`cr-menu` sans slot `trigger` s'affiche et se comporte comme aujourd'hui.

## Version

`minor` de `@cristal-ui/core` et `@cristal-ui/react` : quatre composants, un slot ajouté à `cr-menu`.
