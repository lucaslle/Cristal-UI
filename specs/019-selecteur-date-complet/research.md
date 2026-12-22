# Recherche : sélecteur de date plus complet

Mesures faites le 2026-12-22 dans Chromium, sur le playground compilé (sonde jetable, non versionnée).

## Mesures

| Question | Résultat |
|---|---|
| Largeur d'un mois | grille de 296 px, calendrier de 320 px ; la même en densité compacte et confortable |
| Deux mois côte à côte (16 px entre eux) | 626 px ; 764 px avec les raccourcis de la plage |
| Placement d'un calendrier de 626 px près du bord droit (écran de 1 280 px) | reste dans l'écran (650 à 1 276 px), sans rien changer |
| Un mois à 320 px de large | aucun défilement horizontal |
| Jour `aria-disabled` barré et focalisable | aucune violation axe, thèmes clair et sombre |
| Plage obligatoire, passage de « du » à « au » avec Tab | le message « Saisissez la date de fin. » s'affiche aussitôt : contraire au cas limite de la spec 006 |

## R1. Un seul attribut `unavailable`

- **Décision** : `unavailable`, une chaîne de mots séparés par des espaces : noms anglais des jours (`saturday sunday`) et dates ISO (`2026-12-25`), mélangés librement. Un mot inconnu ou une date qui n'existe pas ne correspond à aucun jour : il est ignoré sans code particulier.
- **Pourquoi** : même forme que `presets` ; s'écrit en HTML, passe par le rendu serveur, et bloque les week-ends en un réglage (SC-002). Le test d'un jour se réduit à deux recherches dans un ensemble.
- **Écarté** :
  - deux attributs, un pour les jours de la semaine et un pour les dates : deux réglages pour une idée ;
  - une fonction passée par le code : ne s'écrit pas en HTML et se perd au rendu serveur ;
  - des intervalles (`2026-08-01/2026-08-15`) : la spec ne les demande pas. La même chaîne pourra les accueillir sans rupture.

## R2. Jour indisponible : `aria-disabled`, pas `disabled`

- **Décision** : un jour hors de l'intervalle garde `disabled`, comme aujourd'hui. Un jour indisponible dans l'intervalle porte `aria-disabled="true"` : il reçoit le focus, il est annoncé comme indisponible, et le choix est refusé dans la vue (clic) et dans la touche Entrée de la plage.
- **Pourquoi** : un bouton `disabled` ne prend pas le focus. La flèche droite du vendredi semblerait bloquée. C'est déjà la règle des boutons de mois et des raccourcis.
- **Écarté** : sauter les jours bloqués avec les flèches. La personne ne saurait pas pourquoi le samedi manque, et un mois entièrement bloqué n'aurait plus de jour à atteindre.

## R3. Validité et message

- **Décision** : `dateProblem` reçoit un test facultatif du jour. Après les bornes, une date bloquée donne le drapeau `customError` et un message propre : « Cette date n'est pas disponible. Choisissez un autre jour. »
- **Pourquoi** : les trois champs passent déjà par `dateProblem` ; la saisie, le code, la restauration et l'envoi sont couverts au même endroit (FR-004). Aucun drapeau natif ne dit « pas ce jour-là ».
- **Écarté** : `stepMismatch`, qui veut dire « ne tombe pas sur le pas ».

## R4. L'état du calendrier devient une valeur, avec des fonctions pures

- **Décision** : `utils/calendar-state.ts`. Un objet `{ focused, first, direction }` (jour qui a le focus, premier mois affiché, sens du glissement) et trois fonctions qui en rendent un nouveau : ouvrir sur une date, aller à une date, changer de mois.
- **Pourquoi** : `show`, `move` et le changement de mois sont copiés dans le sélecteur et dans la plage, qui font 199 et 198 lignes. Un troisième champ en ferait une troisième copie, et deux mois demandent un état de plus. Des fonctions pures se testent dans Vitest.
- **Règle** : une date déjà visible ne déplace pas l'affichage. Une date plus tôt devient le premier mois, une date plus tard le dernier. Les boutons décalent le premier mois et le jour focalisé d'un mois.
- `open` reste un état à part : l'état stylable `:state(open)` le lit (spec 008).

## R5. Deux mois : `months="2"`, avec repli par la largeur de l'écran

- **Décision** : `months`, 1 par défaut, 2 accepté. Sous 660 px de large, un seul mois. La largeur est lue par `matchMedia` à l'ouverture, puis suivie tant que le calendrier est ouvert. Sous 800 px, avec deux mois, les raccourcis passent au-dessus des mois.
- **Pourquoi** : 626 px de calendrier plus deux marges de 8 px donnent 642 px ; 764 et deux marges, 780 px.
- **Écarté** : cacher le second mois en CSS. Le focus pourrait partir dans un mois invisible, et les boutons de mois se bloqueraient aux mauvaises bornes.

## R6. Un en-tête et une grille par mois

- **Décision** : la vue répète en-tête et grille pour chaque mois. « Mois précédent » est dans le premier en-tête, « Mois suivant » dans le dernier. Le nom du premier mois garde l'identifiant `month`, le second prend `month-2`. Un seul jour a `tabindex="0"`.
- **Pourquoi** : avec un mois, le HTML ne change pas (SC-007). L'ordre de Tab suit l'ordre visible, dans les deux sens de lecture.

## R7. Nouveau composant `cr-date-time`

- **Décision** : un composant, pas une option du sélecteur de date. Il pose côte à côte la boîte de date et la boîte d'heure existantes, sous un seul libellé.
- **Pourquoi** : la valeur, les bornes, la validation et les noms accessibles diffèrent. En option, chaque application qui ne choisit qu'une date chargerait aussi la liste d'horaires.
- **Conséquence** : `DateBox` et `TimeBox` reçoivent des propriétés facultatives (identifiant, nom, contenus `start` et `end`). Sans elles, rien ne change.
- **Nom** : `cr-date-time`, sur le modèle de `cr-date-range`.

## R8. La logique de la liste d'horaires est partagée

- **Décision** : la vue de la liste et la lecture des touches sortent de `cr-time-picker` vers `utils/time-view.tsx` et `utils/time.ts`.
- **Pourquoi** : `cr-time-picker` fait 192 lignes, et le même clavier doit marcher dans les deux champs (FR-009). Ses tests ne changent pas et servent de garde-fou.

## R9. Bornes de la date et heure

- **Décision** : `min` et `max` sont des moments (`2027-01-12T14:00`) ; une date seule est acceptée. `min-time` et `max-time` sont les heures d'ouverture, `step` l'intervalle.
- **Horaires d'un jour** : la grille part toujours de l'ouverture, puis on retire ce qui sort du premier et du dernier moment. Avec une ouverture à 9 h, un pas de 30 minutes et un premier moment à 14 h 10, la liste commence à 14:30, pas à 14:10.
- **Jour sans horaire** : il est indisponible. La liste n'est donc jamais vide.
- **Écarté** : `min` et `max` seuls, comme le champ natif. Ils ne savent pas dire « de 9 h à 19 h chaque jour ».

## R10. Quand afficher « l'heure manque »

- **Décision** : dans la date et heure comme dans la plage, le champ est marqué « touché » quand le focus quitte tout le composant, calendrier et liste compris, ou à l'envoi. Passer d'une saisie à l'autre remet seulement au format. La règle de la 018 (`afterPress`) s'applique au départ.
- **Pourquoi** : la mesure montre que la plage gronde trop tôt. Les deux champs à deux saisies suivent la même règle.
- **Effet visible** : dans la plage, une date mal écrite est signalée en quittant le champ, et non plus en passant à l'autre date.

## R11. Aucune dépendance

Aucune bibliothèque de dates ni liste de jours fériés. `Intl` et `utils/date.ts` suffisent.
