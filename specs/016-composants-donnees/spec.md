# Feature Specification: Composants d'affichage de données

**Feature Branch**: `016-composants-donnees`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Quatre composants d'affichage de données, livrables chacun seul : une arborescence dépliable navigable au clavier avec sélection, une frise chronologique, une carte de chiffre clé (valeur, libellé, évolution, petite courbe) et une liste libellés/valeurs."

## Contexte

Cristal affiche déjà des données en tableau (`cr-table`) et en graphique (`cr-chart`), mais pas sous les quatre formes les plus courantes d'un écran de gestion après celles-là. Le constat dans le code :

- **Arborescence** : aucun composant ne présente des éléments imbriqués à déplier ; le tableau n'a pas de lignes enfants.
- **Frise chronologique** : la variante `timeline` des étapes (`cr-stepper`) empile des étapes à franchir, dont seule l'étape en cours montre son contenu. Ce n'est pas un historique d'événements datés, tous lisibles.
- **Chiffre clé** : les morceaux existent séparément : la carte (`cr-card`, en-tête, contenu, pied), le nombre animé (`cr-number`, formaté dans la langue de la page) et le mini-graphique (`cr-sparkline`, une image nommée qui résume dernière valeur, minimum, maximum et tendance). Rien ne les assemble, et rien n'affiche une évolution (« +12 % ») de façon accessible. Ni le dépôt ni la documentation ne contiennent de trace des cartes de chiffres de Cristal Commerce : la feuille de route ne cite cette application qu'en exemple.
- **Liste libellés/valeurs** : aucun composant ; la démo « carte météo » écrit sa liste « Humidité, Vent » à la main, avec un style en ligne.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Un chiffre clé lisible d'un coup d'œil (Priority: P1)

Un développeur construit le tableau de bord de Cristal Commerce : « Chiffre d'affaires 48 230 € », « +12 % par rapport au mois dernier », avec la courbe des 30 derniers jours, et trois autres cartes du même type. Il veut que la valeur, le libellé, l'évolution et la courbe s'alignent d'une carte à l'autre, et que l'évolution se comprenne sans la couleur.

**Why this priority**: c'est l'élément le plus répété d'un tableau de bord, et les briques existent déjà : le gain est immédiat pour un effort réduit.

**Independent Test**: une rangée de 4 cartes (une hausse favorable, une hausse défavorable, une stabilité, une sans courbe) suffit à vérifier l'affichage, l'alignement, l'annonce et le sens de l'évolution.

**Acceptance Scenarios**:

1. **Given** une carte avec libellé, valeur, évolution et courbe, **When** elle s'affiche, **Then** le libellé, la valeur en grand, l'évolution et la courbe apparaissent dans cet ordre, et la valeur est formatée dans la langue de la page.
2. **Given** une évolution de +12 % sur une mesure où la hausse est favorable, **When** la carte s'affiche, **Then** l'évolution montre une flèche montante, le signe « + » et la couleur de succès ; sur une mesure où la hausse est défavorable (les retours), la même évolution prend la couleur d'alerte.
3. **Given** une carte, **When** un lecteur d'écran la lit, **Then** il annonce dans l'ordre le libellé, la valeur, puis « en hausse de 12 % par rapport au mois dernier », sans dépendre de la couleur ni de la flèche.
4. **Given** une valeur qui change, **When** la nouvelle valeur arrive, **Then** elle s'anime comme le nombre animé de Cristal, et sans mouvement si la personne a demandé à réduire les animations.
5. **Given** des données en cours de chargement, **When** la carte s'affiche, **Then** elle montre un état de chargement à la taille finale, sans décalage à l'arrivée des données.

---

### User Story 2 - Une liste libellés/valeurs (Priority: P2)

Une développeuse affiche la fiche d'une commande : « Client : Mia Laurent », « Date : 3 décembre 2026 », « Statut : Expédiée », « Total : 128,40 € ». Elle veut une liste propre, en deux colonnes sur grand écran et empilée sur petit, que les lecteurs d'écran lisent comme des paires.

**Why this priority**: présente dans presque chaque page de détail ; simple, sans risque, et utile tout de suite.

**Independent Test**: une fiche de 6 paires, dont une valeur vide et une valeur qui contient une pastille, affichée à 1200 et à 375 pixels de large, suffit à vérifier la disposition, les paires et la valeur vide.

**Acceptance Scenarios**:

1. **Given** une liste de paires dans un conteneur large, **When** elle s'affiche, **Then** les libellés forment une colonne et les valeurs une autre, alignées ligne à ligne.
2. **Given** la même liste dans un conteneur étroit, **When** elle s'affiche, **Then** chaque libellé passe au-dessus de sa valeur, sans défilement horizontal.
3. **Given** une liste, **When** un lecteur d'écran la lit, **Then** il l'annonce comme une liste de descriptions dont chaque valeur est rattachée à son libellé.
4. **Given** une valeur absente, **When** la liste s'affiche, **Then** un tiret apparaît et le lecteur d'écran annonce « non renseigné » ou « not provided » selon la langue.
5. **Given** une valeur qui contient un composant (pastille, lien, avatar), **When** la liste s'affiche, **Then** le composant garde son aspect et son comportement.

---

### User Story 3 - Une arborescence au clavier, avec sélection (Priority: P3)

Un développeur affiche le catalogue par catégories (« Informatique > Ordinateurs > Portables ») pour en choisir une, ou plusieurs pour un filtre. La personne veut déplier les branches, se déplacer et choisir au clavier comme à la souris.

**Why this priority**: indispensable pour les données hiérarchiques, mais le plus coûteux des quatre, et moins fréquent qu'une fiche ou un tableau de bord.

**Independent Test**: un arbre de 3 niveaux et 15 nœuds, dont une branche désactivée, en sélection simple puis multiple, suffit à vérifier le dépliage, chaque touche, la sélection et les annonces.

**Acceptance Scenarios**:

1. **Given** l'arbre, **When** la personne y arrive par Tab, **Then** le focus va sur le nœud sélectionné, ou sur le premier nœud s'il n'y en a pas ; un nouveau Tab sort de l'arbre.
2. **Given** le focus sur un nœud, **When** la personne utilise flèche bas, flèche haut, Début, Fin ou une lettre, **Then** le focus passe au nœud visible suivant, précédent, premier, dernier, ou au prochain dont le libellé commence par cette lettre.
3. **Given** le focus sur une branche fermée, **When** la personne appuie sur flèche droite, **Then** la branche s'ouvre ; un second appui va à son premier enfant. Sur un nœud, flèche gauche referme sa branche ouverte, ou remonte au parent.
4. **Given** une sélection simple, **When** la personne active un nœud (Entrée, Espace ou clic), **Then** il devient le seul sélectionné, son état est annoncé, et un signal donne sa valeur.
5. **Given** une sélection multiple, **When** la personne coche une branche, **Then** tous ses descendants sont cochés ; une branche dont une partie seulement des descendants est cochée s'affiche et s'annonce comme partiellement cochée ; le signal donne toutes les valeurs cochées.
6. **Given** un lecteur d'écran, **When** le focus arrive sur un nœud, **Then** il annonce son libellé, son niveau, sa position parmi ses frères, son état ouvert ou fermé et son état de sélection.

---

### User Story 4 - Une frise chronologique (Priority: P4)

Une développeuse affiche l'historique d'une commande : « Commande passée », « Paiement accepté », « Expédiée », « Livraison échouée », chaque événement avec sa date, un texte et un état.

**Why this priority**: utile pour les historiques et le suivi, mais une liste simple dépanne en attendant.

**Independent Test**: une frise de 5 événements avec dates, textes et états (dont un en erreur), en français et en anglais, suffit à vérifier l'ordre, les dates, les états et la lecture.

**Acceptance Scenarios**:

1. **Given** une frise d'événements, **When** elle s'affiche, **Then** les événements sont empilés verticalement dans l'ordre donné, reliés par une ligne, chacun avec sa date, son titre et son texte.
2. **Given** une date fournie sous forme de date, **When** la frise s'affiche, **Then** elle est formatée dans la langue de la page, et la date exacte reste lisible par les machines.
3. **Given** un événement à l'état erreur, succès ou information, **When** il s'affiche, **Then** son état se voit par une icône et une couleur, et il est annoncé en texte (« Erreur », « Error »).
4. **Given** une frise, **When** un lecteur d'écran la lit, **Then** il l'annonce comme une liste ordonnée, avec pour chaque événement sa date, son titre, son état et son texte.

---

### Edge Cases

- Chiffre clé sans évolution ou sans courbe : la zone manque, sans laisser de trou ; une rangée de cartes garde ses valeurs alignées.
- Évolution nulle : affichée « 0 % », sans flèche montante ni descendante, annoncée « stable », de couleur neutre.
- Valeur très longue ou unité longue : elle passe à la ligne ou se réduit sans déborder de la carte.
- Chargement en erreur : la carte affiche un message court qui dit quoi faire, à la place de la valeur.
- Liste libellés/valeurs avec un libellé très long : il passe à la ligne sans pousser la colonne des valeurs hors du conteneur.
- Arborescence vide : un texte « Aucun élément » ou « No items » est affiché.
- Nœud désactivé : visible, annoncé comme indisponible, sauté par la sélection mais pas par la navigation, pour que la personne sache qu'il existe.
- Branche refermée qui contient le nœud focalisé : le focus remonte sur la branche.
- Arbre de plus de 500 nœuds : il reste fluide à l'ouverture d'une branche (moins de 100 ms ressentis).
- Frise vide : rien ne s'affiche qu'un texte « Aucun événement » ou « No events ».
- Thème sombre, français ou anglais, « réduire les animations » : les quatre composants restent lisibles, avec des contrastes calculés, et sans animation imposée.

## Requirements *(mandatory)*

### Functional Requirements

**Chiffre clé**

- **FR-001**: La carte de chiffre clé DOIT afficher un libellé, une valeur, et, chacun facultatif, une évolution, une période de comparaison et une courbe.
- **FR-002**: La valeur DOIT être formatée dans la langue de la page, avec une unité facultative, et s'animer à chaque changement comme le nombre animé de Cristal.
- **FR-003**: L'évolution DOIT montrer un signe, une flèche et une couleur ; le développeur DOIT pouvoir dire si la hausse est favorable (par défaut) ou défavorable, ce qui inverse les couleurs sans changer le signe ni la flèche.
- **FR-004**: L'évolution DOIT être annoncée en texte dans la langue de la page (« en hausse de 12 % par rapport au mois dernier »), sans reposer sur la couleur ni sur la flèche.
- **FR-005**: La courbe DOIT être le mini-graphique de Cristal, avec son nom et son résumé accessibles.
- **FR-006**: La carte DOIT proposer un état de chargement à sa taille finale et un état d'erreur avec un message.

**Liste libellés/valeurs**

- **FR-007**: La liste DOIT être annoncée comme une liste de descriptions, chaque valeur rattachée à son libellé.
- **FR-008**: La liste DOIT afficher libellés et valeurs en deux colonnes quand la place le permet, et empiler chaque libellé au-dessus de sa valeur quand le conteneur est étroit.
- **FR-009**: Une valeur absente DOIT s'afficher comme un tiret et s'annoncer « non renseigné » dans la langue de la page.
- **FR-010**: Une valeur DOIT pouvoir contenir du texte ou n'importe quel composant de Cristal.

**Arborescence**

- **FR-011**: L'arborescence DOIT suivre le modèle « Tree View » des ARIA Authoring Practices : un seul arrêt de tabulation, flèches haut et bas, droite et gauche, Début, Fin, recherche par lettres, et « * » qui ouvre toutes les branches sœurs.
- **FR-012**: Chaque nœud DOIT annoncer son libellé, son niveau, sa position parmi ses frères, son état ouvert ou fermé s'il a des enfants, et son état de sélection.
- **FR-013**: L'arborescence DOIT proposer une sélection simple (par défaut) et une sélection multiple par cases à cocher, avec propagation aux descendants et état partiellement coché des branches.
- **FR-014**: Chaque changement de sélection fait par la personne DOIT émettre un signal avec la ou les valeurs sélectionnées ; un changement fait par le code NE DOIT émettre aucun signal.
- **FR-015**: L'arbre DOIT se décrire dans la page, sans script obligatoire, comme les options du menu, et s'afficher dès le rendu serveur avec les branches ouvertes demandées.
- **FR-016**: Les nœuds désactivés DOIVENT être visibles, annoncés, atteignables aux flèches et non sélectionnables.

**Frise chronologique**

- **FR-017**: La frise DOIT afficher une liste ordonnée d'événements, dans l'ordre donné par le développeur, chacun avec une date, un titre, un texte facultatif et un état facultatif (neutre, information, succès, avertissement, erreur).
- **FR-018**: Une date donnée sous forme de date DOIT être formatée dans la langue de la page et rester lisible par les machines ; un texte de date fourni par le développeur DOIT la remplacer à l'affichage.
- **FR-019**: L'état d'un événement DOIT se voir par une icône et une couleur, et être annoncé en texte.

**Commun, documentation et qualité**

- **FR-020**: Les quatre composants DOIVENT être livrables et documentés séparément, en français et en anglais, chacun avec ses textes internes dans les deux langues.
- **FR-021**: Couleurs, espacements et tailles DOIVENT venir des tokens, dans les deux thèmes.
- **FR-022**: Chaque composant DOIT passer le contrôle d'accessibilité automatisé sans violation dans tous ses états, dans les deux thèmes.

### Key Entities

- **Chiffre clé**: un libellé, une valeur avec unité, une évolution (pourcentage, sens favorable), une période de comparaison, une série pour la courbe, un état (prêt, chargement, erreur).
- **Paire libellé/valeur**: un libellé et une valeur (texte ou composant), éventuellement absente.
- **Nœud**: un libellé, une valeur, des enfants éventuels, des états (ouvert, sélectionné, partiellement coché, désactivé).
- **Événement**: une date, un titre, un texte, un état.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Une carte de chiffre clé complète (libellé, valeur, évolution, courbe) s'écrit avec un seul composant, sans style ni assemblage d'autres composants.
- **SC-002**: 100 % des évolutions affichées sont compréhensibles sans la couleur : signe, flèche et texte annoncé sont présents à chaque fois.
- **SC-003**: Une personne au clavier atteint n'importe quel nœud d'un arbre de 3 niveaux et le sélectionne sans souris, avec uniquement les touches du modèle « Tree View ».
- **SC-004**: À 375 pixels de large, aucun des quatre composants ne provoque de défilement horizontal.
- **SC-005**: Zéro violation d'accessibilité détectée automatiquement sur les quatre composants, dans tous leurs états et les deux thèmes.
- **SC-006**: La démo « carte météo » n'écrit plus de liste libellés/valeurs à la main.
- **SC-007**: Chaque composant est livrable seul : chacun fait l'objet de sa propre publication sans attendre les trois autres.

## Assumptions

- La carte de chiffre clé assemble la carte, le nombre animé et le mini-graphique existants au lieu de les refaire ; leurs comportements (formatage, animation, résumé accessible) s'appliquent tels quels.
- Le pourcentage d'évolution est fourni par le développeur, pas calculé par la carte : seule l'application sait à quelle période se comparer.
- Le sens favorable par défaut est « la hausse est bonne », le cas le plus courant (ventes, visites).
- La liste libellés/valeurs passe d'une disposition à l'autre selon la largeur de son conteneur, pas celle de l'écran, pour bien se comporter dans une carte ou un drawer.
- L'arborescence porte des données déjà chargées ; la sélection multiple propage la coche vers les descendants et calcule l'état des parents, comme les arbres de permissions et de filtres courants.
- La frise est verticale : elle se lit à toutes les largeurs, et l'horizontale n'apporte rien sur mobile.
- Les états de la frise reprennent les variantes existantes : celles de l'alerte (`info`, `success`, `warning`, `danger`, ce dernier affiché « erreur ») et le `neutral` de la pastille ; les flèches, chevrons et icônes d'état suivent la spec 013 (icônes internes) si elle est livrée avant.
- Dépendances : aucune bloquante. 013 (icônes internes) et 008 (zones et états stylables) s'appliquent si elles sont livrées avant.

## Hors périmètre

- Chargement à la demande des enfants d'une branche, glisser-déposer, renommage en place et filtrage dans l'arborescence.
- Frise horizontale, regroupement des événements par jour, pagination ou « voir plus » dans la frise.
- Calcul de l'évolution, objectifs et seuils dans la carte de chiffre clé ; carte entière cliquable.
- Copie d'une valeur en un clic, et édition en place dans la liste libellés/valeurs.
- Lignes enfants dans le tableau.
