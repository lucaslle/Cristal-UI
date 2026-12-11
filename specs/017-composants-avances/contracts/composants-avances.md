# Contrat : composants avancés

## Usage

```tsx
<CrCarousel label="Photos du produit" indicators>
  <CrCarouselItem label="Face"><img src="/face.jpg" alt="Sac vu de face" /></CrCarouselItem>
  <CrCarouselItem label="Dos"><img src="/dos.jpg" alt="Sac vu de dos" /></CrCarouselItem>
</CrCarousel>

<CrCarousel label="Promotions" autoplay interval={6000} indicators>…</CrCarousel>

<CrPanelGroup onCrResize={(event) => save('commandes', event.detail)}>
  <CrPanel label="Liste" size={saved?.[0] ?? 35} min={20}>…</CrPanel>
  <CrPanel label="Détail et journal">
    <CrPanelGroup orientation="vertical">
      <CrPanel label="Détail" min={30}>…</CrPanel>
      <CrPanel label="Journal" size={25} collapsible>…</CrPanel>
    </CrPanelGroup>
  </CrPanel>
</CrPanelGroup>

<CrColorPicker label="Couleur principale" name="primary" value="#0f766e"
  swatches="#0f766e, #1d4ed8, #b91c1c, #a16207, #7c3aed, #111827" contrastWith="#ffffff" required />

<CrRichText label="Description du produit" name="description" value={product.description} hint="Gras, italique, listes et liens." />
```

En HTML, les mêmes balises en kebab-case (`<cr-color-picker contrast-with="#ffffff">`).

## Garanties

### `cr-carousel`

- **Affichage** : une diapositive à la fois. La première est visible dès le rendu serveur, et la hauteur est celle de la plus haute.
- **Boutons « précédente » et « suivante »** :
  - absents avec une seule diapositive ;
  - désactivés aux extrémités, sauf avec le défilement automatique, qui boucle ;
  - les chevrons sont inversés en droite à gauche.
- **Indicateurs** : un bouton par diapositive ; le courant a `aria-current="true"` et une forme distincte.
- **Toucher** : un glissement horizontal passe à la voisine (défilement natif à accroche).
- **Défilement automatique** :
  - bouton pause en premier ;
  - arrêt au survol, au focus et quand l'onglet est masqué ;
  - aucune annonce pendant la rotation ;
  - jamais avec « réduire les animations ».
  - Une pause de la personne dure jusqu'à son action.
- **Focus** : seuls les éléments de la diapositive visible sont atteignables (`inert`).

### `cr-panel-group`

- **Tailles** :
  - en pourcentage, posées dès le rendu serveur ;
  - toujours dans les limites, total à 100 ;
  - des tailles hors limites sont ramenées dedans.
- **Barre** : une barre entre deux panneaux, d'au moins 24 × 24 px au pointeur.
- **Repli** : Entrée sur la barre replie ou déplie le panneau repliable. `collapsed` fait de même depuis le code.
- **`crResize`** : à la fin d'un geste, jamais pendant.
- **Imbrication** : un groupe imbriqué ne réagit qu'à ses propres barres.

### `cr-color-picker`

- **Valeur** : toujours `#rrggbb` en minuscules, ou vide ; envoyée avec le formulaire.
- **Saisie** :
  - accepte `#0F766E`, `0f766e` et `#0f7` ;
  - refuse la transparence et les noms de couleur, avec un message dans la langue de la page ; la valeur précédente est gardée.
- **Panneau** : la zone, la teinte et la palette s'utilisent au clavier, et chaque choix est annoncé en mots et en hexadécimal.
- **Contraste** : avec `contrastWith`, le ratio et « conforme AA » ou « non conforme AA » s'affichent en texte et sont annoncés après 500 ms sans modification.

### `cr-rich-text`

- **Formats** : paragraphes, gras, italique, listes à puces et numérotées, liens ; rien d'autre.
- **Valeur** : HTML limité à `p`, `br`, `strong`, `em`, `ul`, `ol`, `li` et `a href`. Une valeur vide ou faite de paragraphes vides vaut `''`.
- **Nettoyage** :
  - tout contenu entrant (valeur de l'application, collage) est réduit à ces formats ;
  - le texte des balises retirées est gardé, sauf pour les scripts et les styles.
- **Liens** :
  - `http`, `https`, `mailto`, `tel` et relatifs ;
  - les autres protocoles sont refusés avec un message.
- **Annuler** : Ctrl/Cmd+Z et Ctrl/Cmd+Maj+Z, y compris après un collage ou un format.
- **À la charge de l'application** : l'éditeur limite ce qu'il produit, mais il ne remplace pas un nettoyage côté serveur. La doc le dit en premier.

## Clavier

| Composant | Touches |
|---|---|
| Carrousel | Tab : pause, précédente, suivante, indicateurs, contenu de la diapositive. Entrée ou Espace sur un bouton. |
| Barre de panneaux | Flèches de l'axe : 1 % (inversées en droite à gauche) ; Maj + flèches : 10 % ; Début et Fin : limites ; Entrée : replier ou déplier. |
| Zone de nuances | Gauche et droite : saturation ; haut et bas : luminosité ; Maj : pas de 10 ; Début et Fin : saturation 0 et 100. |
| Barre de teintes | Celles d'un curseur natif. |
| Éditeur | Ctrl/Cmd+B, I, K ; Ctrl/Cmd+Maj+8 et +7 pour les listes ; Ctrl/Cmd+Z et Ctrl/Cmd+Maj+Z. Barre d'outils : un arrêt de Tab, flèches entre les boutons. |

## Accessibilité

| Composant | Motif | Nom | Annonces |
|---|---|---|---|
| Carrousel | APG « Carousel » (boutons) | `label` | « Titre, 2 sur 5 » à chaque changement demandé |
| Panneaux | APG « Window Splitter » | `label` du panneau contrôlé | Taille en % (`aria-valuenow`) |
| Couleur | Champ, slider, curseur natif | `label` | Couleur en mots et hexadécimal ; contraste différé |
| Éditeur | Champ multiligne (`role="textbox"`, `aria-multiline`), APG « Toolbar » | `label` | État enfoncé des formats (`aria-pressed`) |

Pour les quatre : axe sans violation dans les deux thèmes, textes en français et en anglais, animations coupées avec « réduire les animations ».
