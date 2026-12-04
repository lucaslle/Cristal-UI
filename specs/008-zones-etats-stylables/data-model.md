# Data model : zones et états stylables

## États

| État | Composants | Présent quand | Quitté quand |
|---|---|---|---|
| `invalid` | 16 champs | la validité du champ pour le formulaire est fausse (erreur du code ou contrainte) | le champ redevient valide, ou passe en lecture seule ou désactivé |
| `user-invalid` | 16 champs | `invalid`, et le champ a été touché : modification validée, sortie après modification, ou envoi refusé | il redevient valide ; `reset` du formulaire |
| `required` | 16 champs | propriété `required` | propriété retirée |
| `disabled` | 16 champs, bouton, bouton-icône | `disabled`, ou groupe désactivé (`fieldset`, `cr-fieldset`) | réactivé |
| `readonly` | 16 champs | propriété `readonly` | propriété retirée |
| `empty` | 16 champs | aucune valeur (`isEmpty`) | une valeur est saisie ou choisie |
| `checked` | case à cocher, interrupteur | coché | décoché ; `indeterminate` exclut `checked` |
| `indeterminate` | case à cocher | propriété `indeterminate` | propriété retirée ou case cochée par la personne |
| `open` | liste déroulante, sélecteur de date, menu, fenêtre contextuelle, carte au survol, modale, tiroir, palette, élément d'accordéon | le panneau est ouvert, par la personne ou par le code | fermeture, quelle qu'en soit la cause |
| `loading` | bouton, bouton-icône | propriété `loading` | propriété retirée |
| `pressed` | bouton-icône à bascule | `pressed` | relâché |
| `drag-over` | dépôt de fichiers | un fichier est glissé au-dessus de la zone | il en sort, ou il est déposé |
| `dragging` | grille déplaçable | un élément est en cours de déplacement ou de redimensionnement | il est lâché, ou le déplacement est annulé |

**Règles communes** :
- Un état n'existe qu'une fois le composant actif dans le navigateur. Le rendu serveur n'en a aucun.
- Un état et l'attribut correspondant, quand il existe (`checked`, `open`, `disabled`), disent toujours la même chose.
- Plusieurs états peuvent coexister (`disabled` et `invalid`). La priorité entre les règles est celle de la feuille de style de la page.

## Vide (`isEmpty`)

| Champ | Vide quand |
|---|---|
| Case à cocher, interrupteur | non coché |
| Étiquettes | aucune étiquette |
| Dépôt de fichiers | aucun fichier |
| Notation | valeur 0 |
| Curseur | jamais (il a toujours une valeur) |
| Autres champs (texte, zone, liste, recherche, boutons radio, contrôle segmenté, quantité, code, date, carte bancaire) | valeur `''`, `null`, `undefined` ou `NaN` |

## Zones nouvelles

| Composant | Zone | Élément |
|---|---|---|
| `cr-table` | `toolbar` | barre d'outils (recherche, colonnes, densité) |
| | `title` | titre du tableau |
| | `table` | l'élément `table` |
| | `head` | ligne d'en-tête |
| | `header` | chaque en-tête de colonne, épinglé ou non |
| | `row` | chaque ligne, y compris celles ajoutées par le chargement progressif |
| | `cell` | chaque cellule |
| | `status` | étiquette de statut dans une cellule |
| | `footer` | pied du tableau |
| | `selected` | ajoutée à `row` et à `cell` quand la ligne est sélectionnée |
| | `columns` | inchangée |
| `cr-grid-layout` | `grid` | la grille |
| | `slot` | chaque case de repère affichée pendant le déplacement |
| | `placeholder` | l'empreinte de dépôt |
| `cr-number` | `digits` | l'ensemble des chiffres |
| | `digit` | chaque chiffre, pendant et après l'animation |
| | `trend` | le marqueur de hausse ou de baisse |
| `cr-progress-steps` | `list` | la liste des étapes |
| | `step` | chaque étape |
| | `check` | la coche d'une étape terminée |
| | `spinner` | l'indicateur de l'étape en cours |

**Règle** : une zone est une partie qui a un sens pour la personne qui regarde (FR-017). Les moitiés de rabat du nombre animé, les copies masquées et les éléments réservés aux lecteurs d'écran n'en sont pas.

## Documentation

| Où | Contenu |
|---|---|
| Commentaire du composant | `@state nom - sens` pour chaque état, `@part nom - rôle` pour chaque zone |
| `ApiReference` | Section « États » / « States » après les zones, avec un exemple `cr-x:state(nom)` |
| Page « Thème » | Section sur les états, avec un exemple de formulaire |
