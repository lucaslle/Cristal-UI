# Research : navigation d'application

Constat au démarrage du plan (branche principale après la spec 013) :

- **57 composants**, aucun cadre d'application. Le seul « Aller au contenu » du dépôt est celui de la doc (fumadocs).
- **Briques réutilisables** :
  - `utils/overlay.tsx` : `syncDialog` ouvre un `<dialog>` natif en modal (page inerte, focus piégé puis rendu, Échap) et bloque le défilement ; `releaseScroll` le libère ; `backdropClick` ferme au clic à côté ;
  - `utils/popup.ts` : `createPopup({ popup, anchor, host, onOpen, onClose })` place un panneau flottant contre son ancre, le ferme au clic dehors ;
  - `cr-menu` : modèle « menu button », options en enfants `<option>` (`readOptions` cherche dans tous les descendants), événement `crSelect` ; son bouton n'affiche que `label` et un chevron ;
  - `cr-breadcrumb` : liens écrits par l'application en enfants, donc de vrais liens compatibles avec les routeurs ;
  - `cr-avatar` (photo ou initiales, `role="img"` nommé), `cr-icon-button`, `cr-theme-toggle`, le jeu d'icônes (`iconMenu`, `iconChevronDown`, `iconChevronLeft`…) ;
  - `utils/i18n.ts` : `t(el)` donne les textes dans la langue de la page ;
  - tokens de couche `--cr-z-tooltip` et `--cr-z-toast` (spec 007), états stylables par `ElementInternals` (spec 008).
- **Contraintes** :
  - chaque composant public doit avoir sa capture (`coverage.spec.ts`, spec 011) ;
  - chaque composant doit avoir son seuil de poids (`size-limits.json`) ;
  - fichiers de moins de 200 lignes.

## R1. Quelles pièces

**Decision** : quatre éléments nouveaux et une option de `cr-menu`.

| Élément | Rôle | Stories |
|---|---|---|
| `cr-skip-link` | lien d'évitement | US2 |
| `cr-sidebar` | bloc de navigation : rubriques, panneau sur mobile, repli en icônes | US1, US3, US5 |
| `cr-sidebar-group` | rubrique à sous-rubriques, dépliable | US1, US5 |
| `cr-topbar` | bannière : titre, actions, zone utilisateur, bouton « Menu » | US3, US4 |
| `cr-menu`, slot `trigger` | contenu du bouton remplaçable (avatar et nom) | US4 |

- Chacune s'utilise seule (FR-021) ; l'assemblage est une grille écrite par l'application (hypothèse de la spec).
- **Pas de `cr-user-menu`** : la zone utilisateur est un `cr-menu` dont le bouton montre un avatar et un nom. Elle reprend ainsi exactement le clavier et `crSelect` du menu (FR-016), sans dupliquer son code.

**Alternatives considered** :
- **Un composant `cr-app-shell`** qui assemble tout : hors du choix de la spec.
- **Une zone utilisateur dans `cr-topbar`** (propriétés `user-name`, `user-image`) : les actions du compte devraient alors être des `<option>` enfants de la barre, mais `cr-menu` lit les options de ses propres descendants. Il faudrait recopier le menu.

## R2. Les rubriques sont des liens écrits par l'application

**Decision** : les rubriques sont des `<a href>` enfants de `cr-sidebar` ou de `cr-sidebar-group`. La page courante se marque par l'attribut standard `aria-current="page"` sur le lien.

```html
<cr-sidebar>
  <a href="/" aria-current="page"><cr-icon-home></cr-icon-home>Tableau de bord</a>
  <cr-sidebar-group label="Commandes">
    <cr-icon-cart slot="icon"></cr-icon-cart>
    <a href="/commandes/en-cours">En cours</a>
  </cr-sidebar-group>
</cr-sidebar>
```

- **Vrais liens** (FR-002) : Ctrl/Cmd+clic, clic molette, et le `Link` de Next.js ou de React Router, qui rendent un `<a>` et posent eux-mêmes `aria-current`.
- **Annonce et aspect** (FR-004) : `aria-current="page"` est lu par les lecteurs d'écran ; le style (`::slotted(a[aria-current='page'])`) ajoute un fond et une barre au bord de début, en plus de la couleur.
- **Plusieurs pages courantes** : la barre garde la première, retire l'attribut des suivantes et écrit un avertissement en console (cas limite de la spec).
- **Ordre du clavier** (FR-006) : celui du document, avec Tab ; aucun `tabindex` ajouté.

**Alternatives considered** : une liste en propriété JSON (`items`) rendue dans le shadow DOM : les liens ne passeraient plus par le routeur de l'application, chaque clic rechargerait la page.

## R3. Les groupes : divulgation, ouverts au chargement

**Decision** : `cr-sidebar-group` rend un `<button aria-expanded aria-controls>` (libellé et icône facultative en slot `icon`) suivi d'une région qui contient ses liens. Propriété `open` reflétée.

- **Ouvert au chargement** (FR-005, SC-005) : dans `componentWillLoad`, le groupe s'ouvre s'il contient un `a[aria-current="page"]`. Le rendu serveur (`hydrate`) passe par là : le groupe arrive ouvert, sans animation.
- **Modèle « navigation par divulgation »** (hypothèse de la spec) : Tab parcourt en-têtes et liens, Entrée et Espace ouvrent et ferment (bouton natif). Pas de flèches.
- **Chevron** du jeu d'icônes (spec 013), tourné à l'ouverture, coupé avec « réduire les animations ».

**Alternatives considered** : `<details>`/`<summary>` natifs : même clavier, mais le panneau flottant de la barre repliée (R6) demande de contrôler l'ouverture, et `summary` est mal annoncé dans certains lecteurs d'écran.

## R4. Le panneau sur mobile : un seul `<dialog>`

**Decision** : le shadow DOM de `cr-sidebar` enveloppe le `<nav>` dans un `<dialog>`.

- **Au-dessus du seuil** : le dialog est ouvert sans être modal (attribut `open`) et se comporte comme un bloc dans la grille.
- **Sous le seuil** : il est fermé et n'occupe aucune place (US3.1). `open = true` l'ouvre par `syncDialog` (`showModal`) : page inerte, focus piégé puis rendu au bouton, Échap, défilement bloqué, comme `cr-drawer` (FR-007). Aspect de `global/overlay.css`, au bord de début.
- **Un seul exemplaire des liens** : un slot ne se projette qu'une fois, et le même `<nav>` sert dans les deux modes.
- **Fermeture** : un clic sur un lien du panneau le ferme (FR-009) ; un passage au-dessus du seuil (`matchMedia`) le ferme et rend le dialog non modal, sans laisser la page inerte ni bloquée.
- **Seuil** (`breakpoint`, 768 par défaut) : la règle qui masque la barre est une `@media` écrite dans un `<style>` du rendu, à partir de la propriété. Elle est présente dès le rendu serveur : pas de barre affichée puis masquée sur un téléphone.

**Alternatives considered** :
- **Réutiliser `cr-drawer`** autour des liens : il faudrait déplacer les liens d'un conteneur à l'autre au passage du seuil, et React perdrait la main sur eux.
- **Une `@media` fixe à 768 px dans le CSS** : un seuil réglé autrement afficherait la barre puis la masquerait (flash).

## R5. Le bouton « Menu »

**Decision** : `cr-topbar` prend l'identifiant de la barre latérale (`sidebar="nav-principale"`) et affiche alors, avant le titre, un bouton « Menu » (icône `iconMenu`, nom traduit) sous le seuil de cette barre. Il bascule `open` de la barre et annonce `aria-expanded` (FR-008), tenu à jour par un `MutationObserver` sur l'attribut `open` reflété de la barre.

- **Sans barre du haut** : `cr-sidebar` a une méthode `toggle()` ; la doc montre un bouton de la page qui l'appelle.
- **SC-001** : avec `cr-topbar`, aucun script de l'application pour le mobile.

**Alternatives considered** : un bouton rendu par `cr-sidebar` dans sa propre place : sous le seuil, la barre n'occupe plus de place, et le bouton se retrouverait au milieu de la grille plutôt qu'en haut.

## R6. Le repli en icônes

**Decision** : propriété `collapsed` reflétée sur `cr-sidebar`, bouton « Replier » / « Déplier » en bas de la barre (`aria-expanded` sur la barre, nom traduit), événement `crCollapse` (detail : le nouvel état) à chaque changement par la personne ou par le code (FR-010, FR-013).

- **Sans flash** : `collapsed` vient de l'application au rendu (cookie, préférences), donc du rendu serveur.
- **Icônes seules** : la barre prend la largeur d'une icône et les liens (`white-space: nowrap; overflow: hidden`) ne montrent que leur premier enfant, l'icône. Le texte reste dans le lien, donc dans son nom accessible (FR-011).
- **Rubrique sans icône** : la barre pose `data-initial` (première lettre du libellé) sur le lien, et `::slotted(a[data-initial])::before` l'affiche. À vérifier en navigateur ; repli : un `<span>` d'initiale inséré par l'application.
- **Infobulle** : une seule infobulle dans le shadow DOM de la barre, placée par `createPopup` contre le lien survolé ou focalisé, avec le libellé du lien ; `aria-hidden`, puisque le lien a déjà son nom. Échap la masque.
- **Groupe replié** (FR-012) : l'en-tête ne montre que l'icône ; l'activer ouvre la région en panneau flottant (`createPopup`) à côté de l'icône, Échap et le clic dehors le ferment et rendent le focus à l'en-tête.
- **Écran étroit** : `collapsed` est sans effet sous le seuil (cas limite).
- **« Réduire les animations »** : la largeur change sans transition.

## R7. La barre du haut

**Decision** : `cr-topbar`, hôte `role="banner"`, `position: sticky; top: 0` (FR-014, FR-017).

- **Zones** : slot par défaut (titre, logo), slot `actions`, slot `user`, dans cet ordre, en flex aligné au centre.
- **Titre** : tronqué avec points de suspension (`min-width: 0`, `text-overflow: ellipsis`), sans chevaucher les actions.
- **Conteneur nommé** : l'en-tête interne est un conteneur de requêtes (`container: cr-topbar / inline-size`).

## R8. La zone utilisateur : `cr-menu` et son slot `trigger`

**Decision** : `cr-menu` reçoit un slot `trigger` dans son bouton, qui remplace le libellé visible ; `label` et `accessible-label` restent le nom du bouton.

```html
<cr-menu slot="user" label="Mia Laurent" accessible-label="Compte de Mia Laurent">
  <cr-avatar slot="trigger" name="Mia Laurent" size="s"></cr-avatar>
  <span slot="trigger">Mia Laurent</span>
  <option value="profil">Profil</option>
</cr-menu>
```

- **Annonce** (US4.3) : « Compte de Mia Laurent, bouton, réduit, menu ». L'avatar est masqué aux lecteurs d'écran à l'intérieur du bouton, qui a déjà son nom.
- **Écran étroit** (FR-017) : dans une barre du haut de moins de 480 px, le CSS de `cr-menu` masque les éléments du slot `trigger` autres que l'avatar (`@container cr-topbar (width < 480px)`). La requête traverse les shadow roots (arbre aplati), et ne s'applique qu'aux menus placés dans une barre du haut.
- **Choix d'une action** : `crSelect`, comme aujourd'hui.

## R9. Le lien d'évitement

**Decision** : `cr-skip-link`, à placer en premier dans la page.

- **Rendu** : un `<a href="#…">` dans le shadow DOM, masqué visuellement (pas `display: none`, pour rester focalisable) ; au focus, fixé en haut au bord de début, au-dessus du reste (`--cr-z-toast`), avec le contraste du bouton principal (FR-018).
- **Cible** : `target`, l'identifiant du contenu ; par défaut le premier `main` de la page. Au clic, la barre empêche la navigation par défaut, pose `tabindex="-1"` sur la cible si elle n'est pas focalisable, la focalise et la fait défiler (FR-019). La tabulation suivante part de là (SC-002 : Tab, Entrée).
- **Cible absente** : rien ne bouge, avertissement en console (cas limite).
- **Texte** : `t(el).skipToContent` (« Aller au contenu », « Skip to content »), remplacé par `label` (FR-020). Plusieurs liens apparaissent à la même place, l'un après l'autre au focus.

## R10. Tests et doc

**Decision** :
- **Page de playground `/cadre`** : le back-office de Cristal Commerce (lien d'évitement, barre du haut avec actions et compte, barre latérale de 5 rubriques dont « Commandes » et ses 3 sous-rubriques, contenu avec un grand tableau).
- **e2e** : un fichier par story, plus axe dans les états déplié, replié, panneau ouvert et menu de compte ouvert, dans les deux thèmes (SC-003) ; mesure d'absence de saut de mise en page au chargement (SC-005, `layout-shift`) ; défilement horizontal nul à 375 px (SC-004).
- **Vitest** : la logique pure (première page courante, initiale d'un libellé, règle `@media` du seuil).
- **Captures** (spec 011) : `cr-sidebar` dépliée et repliée, `cr-topbar`, `cr-skip-link` focalisé, sur `/captures`.
- **Doc** : une page par pièce dans « Navigation et progression », et une page « Cadre d'application » avec l'exemple complet, en français et en anglais (FR-022).
