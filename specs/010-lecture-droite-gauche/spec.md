# Feature Specification: Lecture de droite à gauche

**Feature Branch**: `010-lecture-droite-gauche`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Rendre la bibliothèque utilisable dans une page écrite de droite à gauche (arabe, hébreu) : mise en page miroir, flèches du clavier, icônes directionnelles, menus et infobulles, nombres et dates, sans traduire les textes intégrés."

## Contexte

Une application qui sert un public arabophone ou hébréophone se déclare « de droite à gauche » (`dir="rtl"`). Le navigateur inverse alors le texte et les éléments natifs ; les composants de Cristal, eux, restent en grande partie orientés de gauche à droite :

- **Mise en page** : 38 des 82 fichiers de style des composants placent des éléments par leur gauche ou leur droite physiques (94 déclarations) ; 21 fichiers déplacent des éléments horizontalement dans leurs animations ; 18 fichiers de code calculent des positions à gauche ou à droite. Seuls 12 fichiers de style utilisent déjà des positions « début / fin », et seul le tiroir gère explicitement la lecture de droite à gauche.
- **Clavier** : 10 composants ou éléments partagés réagissent aux flèches gauche et droite (onglets et contrôle segmenté, boutons radio, notation, calendrier, accordéon, en-têtes du tableau, grille déplaçable, tiroir déplaçable, graphique, suggestion du champ texte). Aucun ne tient compte du sens de lecture. Le curseur repose sur le curseur natif du navigateur.
- **Icônes** : les chevrons « précédent / suivant » de la pagination et du calendrier, le séparateur du fil d'Ariane et la flèche de retour de la recherche pointent toujours dans le même sens.
- **Menus et infobulles** : les listes déroulantes et menus s'alignent toujours sur le bord gauche de leur déclencheur ; l'infobulle propose déjà « début » et « fin », mais les place à gauche et à droite physiques.
- **Nombres et dates** : ils sont formatés en français ou en anglais selon la langue de la page ; rien ne garantit qu'un montant, une date ou un code reste lisible dans l'ordre au milieu d'un texte de droite à gauche.

Les textes intégrés existent en français et en anglais ; une page en arabe ou en hébreu reçoit aujourd'hui les textes anglais.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Une mise en page miroir (Priority: P1)

Une équipe déploie Cristal Commerce pour un marché arabophone. Elle déclare la page de droite à gauche et veut que chaque composant se mette en miroir : libellé et icône d'un champ, coche d'une case, interrupteur, onglets, tableau, alerte, tiroir, notifications, fil d'Ariane, pagination.

**Why this priority**: sans miroir, l'interface est inutilisable pour ce public ; c'est la condition de tout le reste.

**Independent Test**: la page de démonstration qui affiche tous les composants, en `dir="rtl"`, comparée à son image miroir en `dir="ltr"`, suffit à vérifier chaque composant.

**Acceptance Scenarios**:

1. **Given** une page de droite à gauche, **When** un champ avec une icône avant la valeur s'affiche, **Then** l'icône est à droite, la valeur s'aligne à droite, le message d'erreur commence à droite.
2. **Given** une page de droite à gauche, **When** on active un interrupteur, **Then** la pastille part de la droite et va vers la gauche.
3. **Given** une page de droite à gauche, **When** le tableau s'affiche, **Then** la première colonne est à droite, les colonnes épinglées au début sont à droite, et la barre de défilement horizontale part de la droite.
4. **Given** une page de droite à gauche, **When** une animation fait entrer un élément « depuis le début » (onglet suivant, mois suivant, notification, tiroir), **Then** elle part du côté droit.
5. **Given** une page de gauche à droite, **When** elle s'affiche, **Then** elle est identique au pixel près à celle d'avant la fonctionnalité.

---

### User Story 2 - Un clavier qui suit le sens de lecture (Priority: P2)

Une personne qui lit l'hébreu navigue au clavier dans un calendrier, des onglets et une notation. Elle s'attend à ce que la flèche gauche aille à l'élément suivant (qui est à gauche) et la flèche droite au précédent.

**Why this priority**: c'est ce que prévoient les motifs ARIA ; sans cela, la navigation au clavier contredit ce que la personne voit.

**Independent Test**: chaque composant listé, en `dir="rtl"`, manipulé aux flèches, suffit à vérifier le sens.

**Acceptance Scenarios**:

1. **Given** des onglets dans une page de droite à gauche, **When** la personne appuie sur la flèche gauche, **Then** le focus passe à l'onglet situé à gauche, c'est-à-dire le suivant.
2. **Given** le calendrier du sélecteur de date en droite à gauche, **When** la personne appuie sur la flèche gauche, **Then** le focus passe au jour suivant ; les flèches haut et bas ne changent pas.
3. **Given** une notation ou des boutons radio horizontaux en droite à gauche, **When** la personne appuie sur la flèche gauche, **Then** la valeur augmente, comme le dessin qui se remplit vers la gauche.
4. **Given** un élément de la grille déplaçable ou un tiroir déplaçable, **When** la personne appuie sur la flèche gauche, **Then** l'élément se déplace vers la gauche de l'écran, quel que soit le sens de lecture.
5. **Given** une suggestion affichée dans un champ texte en droite à gauche, **When** la personne appuie sur la flèche qui pointe vers la fin du texte (gauche), **Then** la suggestion est acceptée.

---

### User Story 3 - Des icônes qui pointent dans le bon sens (Priority: P3)

Une personne arabophone utilise la pagination, le calendrier et le fil d'Ariane. Elle s'attend à ce que « suivant » pointe vers la gauche et « précédent » vers la droite, mais à ce qu'un chevron d'ouverture de liste pointe toujours vers le bas.

**Why this priority**: une icône inversée trompe mais ne bloque pas ; la mise en page et le clavier passent avant.

**Independent Test**: une page de droite à gauche avec chaque icône de la bibliothèque, comparée à la liste des icônes à retourner, suffit à vérifier.

**Acceptance Scenarios**:

1. **Given** une page de droite à gauche, **When** la pagination, le calendrier et le fil d'Ariane s'affichent, **Then** leurs chevrons et séparateurs pointent dans le sens de lecture.
2. **Given** une page de droite à gauche, **When** la flèche de retour de la recherche s'affiche, **Then** elle pointe vers la droite.
3. **Given** une page de droite à gauche, **When** une liste déroulante, un menu, un accordéon, un tri de tableau ou une tendance de nombre s'affichent, **Then** leurs chevrons et flèches verticaux ne changent pas ; les icônes non directionnelles (loupe, coche, croix, étoile) non plus.

---

### User Story 4 - Menus et infobulles du bon côté (Priority: P4)

Un développeur place un menu d'actions en bout de ligne de tableau et une infobulle « fin » sur un bouton-icône, dans une page de droite à gauche. Il veut que le menu s'aligne sur le bord droit de son déclencheur et que l'infobulle « fin » s'affiche à gauche.

**Why this priority**: un panneau mal aligné reste utilisable, mais il peut sortir de l'écran ou masquer son déclencheur.

**Independent Test**: une page de droite à gauche avec une liste déroulante, un menu, une fenêtre contextuelle, une carte au survol et une infobulle dans chaque placement, près des bords de l'écran, suffit à vérifier.

**Acceptance Scenarios**:

1. **Given** une page de droite à gauche, **When** une liste déroulante ou un menu s'ouvre, **Then** son panneau s'aligne sur le bord droit du déclencheur et reste entièrement dans l'écran.
2. **Given** une infobulle placée au « début » en droite à gauche, **When** elle s'affiche, **Then** elle est à droite du déclencheur ; placée à la « fin », à gauche.
3. **Given** un panneau ouvert près du bord gauche de l'écran, **When** il n'a pas la place, **Then** il se décale pour rester visible, comme aujourd'hui près du bord droit.

---

### User Story 5 - Nombres, dates et codes lisibles (Priority: P5)

Une personne lit un montant, une date de commande et un numéro de carte au milieu d'une phrase en arabe, puis saisit un code reçu par SMS.

**Why this priority**: les cas cassés sont plus rares (le navigateur gère seul la plupart des nombres), mais un montant ou un code dans le désordre est une erreur grave.

**Independent Test**: une page de droite à gauche qui affiche le nombre animé, un graphique, une quantité, un sélecteur de date, une carte bancaire et un code à usage unique suffit à vérifier l'ordre des chiffres et des signes.

**Acceptance Scenarios**:

1. **Given** une page de droite à gauche, **When** un nombre négatif, un pourcentage ou un montant avec une unité s'affiche, **Then** ses chiffres, son signe et son unité restent dans l'ordre du format français ou anglais.
2. **Given** une page de droite à gauche, **When** la personne saisit une date, un numéro de carte ou un code à usage unique, **Then** la saisie se fait de gauche à droite et les cases du code se remplissent de gauche à droite.
3. **Given** une page de droite à gauche, **When** le calendrier s'affiche, **Then** le premier jour de la semaine est à droite et les jours avancent vers la gauche.

---

### Edge Cases

- Le sens est déclaré sur un conteneur et non sur la page : les composants suivent le sens de leur plus proche conteneur, y compris à l'intérieur d'autres composants.
- Le sens change pendant que la page est ouverte : la mise en page suit tout de suite ; le comportement du clavier suit dès l'interaction suivante.
- Un contenu de gauche à droite dans une page de droite à gauche (un nom de produit en anglais dans un tableau) : il s'affiche dans son propre sens sans déplacer les éléments voisins.
- Les graphiques et mini-graphiques gardent leur axe du temps de gauche à droite ; leurs flèches du clavier suivent cet axe.
- Le curseur repose sur le curseur natif : il suit déjà le sens de lecture ; il est vérifié, pas réécrit.
- Le tiroir gère déjà les placements « début » et « fin » ; son comportement est conservé.
- Une page en arabe ou en hébreu reçoit les textes intégrés en anglais et les nombres et dates au format anglais, comme aujourd'hui pour toute langue autre que le français.
- Rendu serveur : le miroir est juste dès le premier affichage, sans saut au chargement.

## Requirements *(mandatory)*

### Functional Requirements

**Sens de lecture**

- **FR-001**: Chaque composant DOIT suivre le sens de lecture de son plus proche conteneur déclaré, de droite à gauche ou de gauche à droite, sans réglage propre au composant.
- **FR-002**: En gauche à droite, chaque composant DOIT s'afficher et se comporter exactement comme avant la fonctionnalité.

**Mise en page**

- **FR-003**: En droite à gauche, la disposition de chaque composant DOIT être le miroir de sa disposition de gauche à droite : alignements, marges, bordures latérales, icônes avant et après, colonnes épinglées, barres de défilement, poignées de redimensionnement.
- **FR-004**: Les animations qui déplacent un élément horizontalement (entrée, sortie, glissement d'onglet ou de mois, balayage d'une notification) DOIVENT partir et arriver du côté miroir.
- **FR-005**: Les éléments déplacés à la main (grille déplaçable, tiroir déplaçable, redimensionnement de colonne) DOIVENT suivre le pointeur à l'écran dans les deux sens.

**Clavier**

- **FR-006**: Dans les composants où les flèches gauche et droite passent à l'élément précédent ou suivant (onglets, contrôle segmenté, boutons radio, notation, calendrier, accordéon, en-têtes du tableau, y compris le déplacement et le redimensionnement d'une colonne au clavier), leur sens DOIT s'inverser en droite à gauche, comme le prévoient les motifs ARIA : la flèche qui pointe vers la fin du sens de lecture va vers la suite, ou agrandit la colonne.
- **FR-007**: Dans les composants où les flèches déplacent ou redimensionnent un objet à l'écran (grille déplaçable, tiroir déplaçable), et dans les graphiques, les flèches DOIVENT garder leur direction physique.
- **FR-008**: Les flèches haut et bas, Début, Fin, Page précédente et Page suivante NE DOIVENT PAS changer de sens.
- **FR-009**: L'acceptation d'une suggestion du champ texte DOIT se faire avec la flèche qui pointe vers la fin du texte dans le sens de lecture.

**Icônes**

- **FR-010**: Les icônes qui indiquent un sens de lecture (précédent, suivant, retour, séparateur de fil d'Ariane) DOIVENT être retournées en droite à gauche.
- **FR-011**: Les icônes verticales (ouverture de liste, d'accordéon, tri, tendance) et les icônes non directionnelles NE DOIVENT PAS être retournées.

**Menus et infobulles**

- **FR-012**: En droite à gauche, les panneaux des listes déroulantes, menus, fenêtres contextuelles, cartes au survol et calendriers DOIVENT s'aligner sur le bord droit de leur déclencheur et rester entièrement dans l'écran.
- **FR-013**: Les placements « début » et « fin » de l'infobulle DOIVENT suivre le sens de lecture.

**Nombres, dates et codes**

- **FR-014**: Les nombres, montants, pourcentages et dates affichés DOIVENT garder l'ordre de leurs chiffres, signes et unités, quel que soit le texte qui les entoure.
- **FR-015**: La saisie des dates, numéros de carte, codes à usage unique et quantités DOIT se faire de gauche à droite en droite à gauche aussi ; le calendrier DOIT être affiché en miroir.
- **FR-016**: Les textes intégrés restent en français et en anglais ; aucune langue nouvelle n'est ajoutée.

**Documentation et qualité**

- **FR-017**: La documentation DOIT présenter la lecture de droite à gauche dans une page dédiée en français et en anglais, avec des démonstrations en droite à gauche, la liste des comportements de clavier inversés et celle des icônes retournées.
- **FR-018**: Chaque composant DOIT avoir un test qui vérifie sa disposition et son clavier en droite à gauche, et passer le contrôle d'accessibilité automatisé sans violation en droite à gauche, dans les deux thèmes.
- **FR-019**: Les composants à venir DOIVENT respecter les mêmes règles ; la règle est ajoutée aux critères de revue de la bibliothèque.

### Key Entities

- **Sens de lecture**: de gauche à droite (par défaut) ou de droite à gauche, déclaré sur la page ou sur un conteneur, hérité par les composants.
- **Icône directionnelle**: une icône qui indique « avant / après » dans le sens de lecture ; elle se retourne. Les autres icônes ne bougent pas.
- **Flèche logique / physique**: une flèche du clavier qui passe à l'élément suivant (logique, s'inverse) ou qui déplace un objet à l'écran (physique, ne s'inverse pas).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100 % des composants passent la comparaison miroir : leur capture en droite à gauche correspond à l'image miroir de leur capture en gauche à droite, hors textes, chiffres, graphiques et icônes non directionnelles.
- **SC-002**: Zéro position gauche ou droite physique dans les styles des composants, hors exceptions listées dans la documentation (graphiques, saisie de chiffres), contre 94 déclarations dans 38 fichiers aujourd'hui.
- **SC-003**: Les 10 composants ou éléments qui réagissent aux flèches horizontales ont chacun un test en droite à gauche qui vérifie le sens attendu.
- **SC-004**: Zéro violation d'accessibilité détectée automatiquement en droite à gauche, dans les 2 thèmes.
- **SC-005**: Zéro différence visuelle et zéro test existant modifié en gauche à droite ; version mineure.
- **SC-006**: Une personne qui lit l'arabe ou l'hébreu termine le parcours de commande de Cristal Commerce au clavier sans rencontrer de flèche, d'icône ou de panneau dans le mauvais sens.

## Assumptions

- Le sens de lecture est celui que déclare la page ou un conteneur ; la bibliothèque ne le déduit pas de la langue.
- Les nombres et dates restent en chiffres latins et au format français ou anglais (repli anglais pour les autres langues, comme aujourd'hui) ; les chiffres arabes orientaux et les calendriers non grégoriens sont hors périmètre.
- La saisie de gauche à droite des dates, cartes et codes suit l'usage des applications arabes et hébraïques courantes.
- Les graphiques gardent leur axe de gauche à droite, choix le plus répandu pour les axes du temps.
- Dépendances : spec 007 (les tokens et variables stables avant de reprendre tous les fichiers de style) et spec 008 (les nouvelles zones et états, à vérifier aussi en droite à gauche). Le carrousel (spec 017) appliquera les mêmes règles dès sa création.
- Hors périmètre : la traduction des textes intégrés en arabe ou en hébreu, des polices propres à ces écritures, et la documentation elle-même en droite à gauche.
