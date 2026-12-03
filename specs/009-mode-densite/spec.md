# Feature Specification: Mode densité

**Feature Branch**: `009-mode-densite`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Un mode densité (compact, normal par défaut, confortable) réglé une seule fois sur un conteneur, qui resserre ou aère ensemble marges intérieures, hauteurs des contrôles et espacements des listes et tableaux, en composant avec la taille des champs et les tokens."

## Contexte

Cristal Commerce mélange des écrans très denses (back-office, listes de commandes, filtres) et des écrans aérés (inscription, paiement). Aujourd'hui, la densité ne se règle que dans un seul composant :

- le **tableau** propose déjà trois densités, « compact », « normal » (par défaut) et « confortable », qui changent l'espace autour de chaque ligne (4, 10 et 16 px) ; la personne peut la changer depuis la barre d'outils et son choix est mémorisé ;
- les **champs** auront une taille (petite, moyenne, grande) réglable par champ ou pour un bloc (spec 001), et le bouton a déjà la sienne ;
- tout le reste (options des listes et des menus, cartes, modales, alertes, accordéon, pagination…) a des marges et des hauteurs fixes.

Les hauteurs des contrôles viennent de 4 tokens (30, 36, 40 et 48 px), utilisés par 40 déclarations de style. Sur 304 marges, marges intérieures et écarts, 163 viennent des tokens d'espacement ; les autres sont écrits en dur.

Pour obtenir un écran compact, un développeur doit donc régler la taille de chaque champ et bouton, la densité du tableau, et réécrire à la main les marges des autres composants.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Un écran compact d'un seul réglage (Priority: P1)

Un développeur construit le back-office de Cristal Commerce : une barre de filtres (recherche, listes déroulantes, sélecteur de date, boutons), un tableau de commandes et un menu d'actions. Il veut passer tout l'écran en mode compact en posant un seul réglage sur le conteneur principal, et voir champs, boutons, options des listes, lignes du tableau et marges se resserrer ensemble.

**Why this priority**: c'est le besoin qui motive la fonctionnalité ; sans lui, la densité reste un réglage composant par composant.

**Independent Test**: l'écran de démonstration « back-office », affiché avec et sans le réglage compact, suffit à vérifier que chaque composant se resserre et que rien ne déborde.

**Acceptance Scenarios**:

1. **Given** un écran sans réglage de densité, **When** il s'affiche, **Then** il est identique au pixel près à celui d'avant la fonctionnalité.
2. **Given** le conteneur réglé en compact, **When** l'écran s'affiche, **Then** les champs et boutons qui ne précisent pas leur taille prennent la hauteur d'un cran en dessous, les options des listes et menus aussi, et les lignes du tableau prennent la densité compacte.
3. **Given** le conteneur réglé en compact, **When** l'écran s'affiche, **Then** les marges intérieures des cartes, modales, alertes et de l'accordéon descendent d'un cran sur l'échelle d'espacement.
4. **Given** une partie de la page hors du conteneur, **When** elle s'affiche, **Then** elle garde la densité normale.
5. **Given** le mode compact, **When** on mesure chaque élément cliquable, **Then** sa zone cliquable fait au moins 24 × 24 pixels, ou il est assez espacé de ses voisins pour qu'un disque de 24 pixels de diamètre centré sur lui n'en touche aucun autre.

---

### User Story 2 - Respecter les réglages plus précis (Priority: P2)

Une développeuse met tout son tableau de bord en compact, mais garde un grand bouton d'action principal et laisse la personne choisir la densité de son tableau depuis la barre d'outils.

**Why this priority**: sans règle de priorité claire, le mode densité casserait des écrans existants qui règlent déjà des tailles.

**Independent Test**: un conteneur compact qui contient un bouton de grande taille, un champ de taille moyenne explicite et un tableau à densité confortable explicite suffit à vérifier les priorités.

**Acceptance Scenarios**:

1. **Given** un conteneur compact, **When** un champ ou un bouton précise sa taille, **Then** il garde cette taille.
2. **Given** un conteneur compact, **When** un bloc à l'intérieur fixe la taille des champs (spec 001), **Then** les champs du bloc prennent cette taille.
3. **Given** un conteneur compact et un tableau sans densité précisée, **When** le tableau s'affiche, **Then** il est compact ; **When** la personne choisit « confortable » dans la barre d'outils, **Then** son choix l'emporte et reste mémorisé comme aujourd'hui.
4. **Given** un conteneur compact dans lequel une partie est réglée en normal, **When** la page s'affiche, **Then** cette partie revient à la densité normale.

---

### User Story 3 - Un écran confortable (Priority: P3)

Une équipe produit veut un tunnel de paiement aéré, plus facile à utiliser au doigt sur tablette : champs, boutons et options un cran plus hauts, marges un cran plus grandes.

**Why this priority**: le tableau propose déjà ce niveau ; l'étendre aux autres composants est utile, mais moins demandé que le compact.

**Independent Test**: le formulaire de paiement de démonstration, réglé en confortable, suffit à vérifier que chaque composant s'agrandit d'un cran et que la mise en page tient.

**Acceptance Scenarios**:

1. **Given** le conteneur réglé en confortable, **When** l'écran s'affiche, **Then** les champs, boutons et options sans taille précisée prennent la hauteur d'un cran au-dessus, et les marges intérieures montent d'un cran.
2. **Given** le mode confortable, **When** un composant est déjà à la plus grande taille, **Then** il la garde sans dépasser l'échelle.

---

### Edge Cases

- Une valeur de densité inconnue : la densité normale s'applique.
- Le texte ne change pas de taille : la densité règle l'espace et la hauteur, pas la police ; le zoom du navigateur reste le moyen d'agrandir le texte.
- Un contrôle déjà à la plus petite hauteur (bouton très petit) : il ne descend pas plus bas en compact.
- Un élément cliquable plus petit que 24 pixels aujourd'hui (bouton de suppression d'une étiquette, poignée, case d'une ligne de tableau) : en compact, sa zone cliquable n'est jamais réduite sous ce seuil, même si son dessin l'est.
- Le contour de focus reste entièrement visible en compact, sans être rogné par une ligne ou une cellule voisine.
- Une marque a changé les tokens de hauteur ou d'espacement (spec 007) : les crans du mode compact et confortable suivent ces valeurs, sans valeur figée.
- Un libellé long dans un champ compact : il passe à la ligne ou se coupe comme en densité normale, sans chevaucher la valeur.
- Les composants décoratifs ou de visualisation (graphique, mini-graphique, météo, fond animé, nombre animé) ne changent pas.
- Thème sombre, français, anglais, « réduire les animations » : la densité n'y change rien.

## Requirements *(mandatory)*

### Functional Requirements

**Réglage**

- **FR-001**: La bibliothèque DOIT proposer trois densités, compacte, normale et confortable, la normale par défaut, avec les mêmes noms que la densité actuelle du tableau.
- **FR-002**: La densité DOIT se régler par un seul réglage posé sur n'importe quel conteneur, jusqu'à la page entière, et s'appliquer à tous les composants qu'il contient, y compris ceux ajoutés plus tard.
- **FR-003**: Un réglage posé sur un conteneur intérieur DOIT l'emporter sur celui d'un conteneur extérieur.
- **FR-004**: Sans réglage, chaque composant DOIT s'afficher exactement comme avant la fonctionnalité.

**Effets**

- **FR-005**: En compact, les champs, boutons, boutons-icônes et options de liste, de menu et de palette de commandes sans taille précisée DOIVENT prendre la hauteur de contrôle d'un cran en dessous ; en confortable, d'un cran au-dessus, sans sortir de l'échelle des hauteurs.
- **FR-006**: En compact et en confortable, les marges intérieures et les écarts des cartes, modales, tiroirs, alertes, accordéons, panneaux de menu, pagination et listes d'options DOIVENT descendre ou monter d'un cran sur l'échelle d'espacement.
- **FR-007**: Le tableau sans densité précisée DOIT prendre la densité de son conteneur ; une densité précisée sur le tableau, ou choisie et mémorisée par la personne, DOIT l'emporter.
- **FR-008**: Une taille précisée sur un champ ou un bouton, ou fixée pour un bloc de champs (spec 001), DOIT l'emporter sur la densité.
- **FR-009**: La densité NE DOIT PAS changer la taille du texte, les couleurs ni les animations.

**Accessibilité**

- **FR-010**: En compact, chaque élément cliquable DOIT garder une zone cliquable d'au moins 24 × 24 pixels, ou l'espacement équivalent exigé par le critère WCAG 2.5.8.
- **FR-011**: Le contour de focus DOIT rester entièrement visible dans les trois densités.
- **FR-012**: Chaque composant concerné DOIT passer le contrôle d'accessibilité automatisé sans violation dans les trois densités et les deux thèmes.

**Documentation**

- **FR-013**: La documentation DOIT présenter la densité dans une page dédiée en français et en anglais, avec une démonstration qui bascule entre les trois niveaux, la règle de priorité (taille du composant, puis bloc, puis densité) et la liste des composants concernés.

### Key Entities

- **Densité**: compacte, normale ou confortable ; se règle sur un conteneur et s'hérite ; la plus proche l'emporte.
- **Cran**: un pas sur l'échelle des hauteurs de contrôle (30, 36, 40, 48 px par défaut) ou des espacements, défini par les tokens.
- **Priorité des réglages**: taille précisée sur le composant, puis taille d'un bloc de champs, puis densité, puis valeur par défaut.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Passer l'écran « back-office » de démonstration en compact demande 1 seul réglage, contre un par champ, bouton et tableau aujourd'hui.
- **SC-002**: En compact, la hauteur de cet écran sans défilement affiche au moins 20 % de lignes de tableau et de champs en plus qu'en densité normale, à taille de fenêtre égale.
- **SC-003**: 100 % des éléments cliquables mesurés en compact respectent la cible de 24 × 24 pixels ou son espacement équivalent.
- **SC-004**: Zéro différence visuelle sans réglage de densité ; aucun test existant modifié ; version mineure.
- **SC-005**: Zéro violation d'accessibilité détectée automatiquement dans les 3 densités et les 2 thèmes.

## Assumptions

- La demande parlait de « compact / confortable, défaut = l'actuel » ; la spec reprend les trois niveaux du tableau (« compact », « normal », « confortable ») pour qu'il n'y ait qu'un vocabulaire : « normal » est l'apparence actuelle, « confortable » est plus aéré.
- Le réglage passe par un mécanisme de style hérité, comme la taille par bloc de la spec 001, sans nouveau composant conteneur.
- Un cran correspond au pas suivant de l'échelle existante : 40 → 36 px en compact, 40 → 48 px en confortable pour la taille moyenne ; 16 → 8 px, 24 → 16 px pour les marges.
- Les marges aujourd'hui écrites en dur qui ne correspondent à aucun token restent fixes, sauf si la spec 007 les a rattachées à un token.
- Dépendances : spec 001 (taille des champs, `size` et `--cr-field-height`) et spec 007 (tokens complets et variables de marge intérieure et de hauteur des composants).
- Hors périmètre : une préférence de densité choisie par la personne au niveau de l'application (un bouton « affichage compact »), la densité des graphiques, et l'adaptation automatique selon la taille de l'écran ; l'application peut poser elle-même le réglage selon ces critères.
