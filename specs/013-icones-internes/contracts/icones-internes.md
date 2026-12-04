# Contrat : icônes internes

## Ce qui ne change pas (FR-009 à FR-012)

- **API des composants** : propriétés, événements, zones stylables (`close`, `check`, `toggle`…), classes internes stylées par les zones, variables CSS. Aucune option nouvelle.
- **Accessibilité** : chaque icône interne reste décorative (`aria-hidden="true"` sur le `<svg>`) ; le nom accessible vient du bouton ou du composant, comme aujourd'hui. Le séparateur du fil d'Ariane reste ignoré par les lecteurs d'écran.
- **Rendu serveur** : les icônes sont du SVG dans le gabarit du composant, présentes dans le HTML rendu par `@cristal-ui/core/hydrate`.
- **Applications** : aucun élément `cr-icon-*` à déclarer, aucun import de plus.
- **Couleur** : `currentColor`, donc la couleur du texte du composant, du thème et du mode contraste élevé.

## Ce qui change

- **Tracés** : les icônes listées en US2 et US3 prennent le tracé du jeu. Chaque écart est décrit dans le changeset et visible dans les captures.
- **Jeu d'icônes** : une icône de plus, `grip` (`iconGrip`, `cr-icon-grip`, `CrIconGrip`).
- **Fil d'Ariane** : le séparateur est un `<svg class="separator">` dans le shadow DOM au lieu d'un pseudo-élément `li + li::before`. Une application qui ciblait ce pseudo-élément ne le pouvait pas (shadow DOM sans zone stylable) : rien ne casse.

## Garanties pour les mainteneurs

- **Une seule source** : un tracé d'icône s'écrit dans `packages/core/src/icons/paths.ts`, et nulle part ailleurs dans `src/`. Un test le vérifie.
- **Une modification, partout** : changer un tracé dans le jeu change les `cr-icon-*` et tous les composants qui l'importent, au prochain build.
- **Un composant importe le tracé** : `import { iconClose } from '../../icons/paths'`, puis `<path d={iconClose.join('')} />` dans son propre `<svg>`, avec sa taille et son épaisseur.
- **Poids** : la transformation au build écrit le tracé dans le fichier du composant ; aucun module partagé n'est ajouté.

## Version

Correctif (`patch`) de `@cristal-ui/core` et `@cristal-ui/react` : aucun changement d'API ; une icône ajoutée au jeu, des icônes harmonisées. L'ajout de `grip` est une nouveauté du jeu : `minor` si le mainteneur préfère le signaler ainsi.
