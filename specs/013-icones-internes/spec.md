# Feature Specification: Icônes internes tirées du jeu d'icônes

**Feature Branch**: `013-icones-internes`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Les composants de Cristal dessinent leurs propres icônes (chevrons, croix de fermeture, loupe, calendrier, étoiles…) : les tirer du jeu de 39 icônes `cr-icon-*` pour qu'elles soient dessinées à un seul endroit, avec un aspect identique ou volontairement harmonisé, et sans augmenter le poids."

## Contexte

La PR « Icônes » (lucaslle/Cristal-UI#52, pas encore fusionnée) ajoute un jeu de 39 icônes : grille de 24 × 24, trait de 2 aux bouts arrondis, couleur du texte, taille réglable, une exportation par icône, et un élément `cr-icon-*` par icône pour les applications.

Les composants, eux, dessinent leurs icônes chacun de leur côté. Les sources du paquet de composants contiennent 49 dessins SVG répartis dans 37 fichiers, plus un chevron dessiné en CSS (le séparateur du fil d'Ariane) :

- **22 dessins sont des icônes qui ont un équivalent dans le jeu** :
  - même tracé que le jeu : le chevron bas (liste déroulante, accordéon, fenêtre contextuelle, menu : 4 copies), les chevrons gauche et droite (pagination, calendrier du sélecteur de date), la croix (dialogue, tiroir et palette de commandes, alerte, tuile de grille, étiquette retirable : 4 copies), la coche (option choisie de la liste déroulante, étapes de traitement, étape, parcours par étapes, bloc de code : 5 copies) et l'horloge (recherches récentes) ;
  - tracé proche mais différent : la loupe (palette de commandes), le calendrier (sélecteur de date), « copier » (bloc de code, dans le même dessin que sa coche), « déposer » (dépôt de fichiers), l'étoile (notation), les quatre pictogrammes d'alerte (information, succès, avertissement, erreur) et les signes plus et moins (quantité) ;
- **10 dessins sont des pictogrammes sans équivalent** : les flèches de tri et l'épingle du tableau, la poignée de déplacement (dessinée deux fois, dans le tiroir et la tuile de grille, avec des points de taille différente), le coin de redimensionnement du tiroir, lecture et pause (fond animé, météo), les marques de l'interrupteur, les marques de statut de l'avatar, la carte du champ de carte bancaire et la case à cocher de la liste à choix multiple ;
- **17 dessins ne sont pas des icônes** : illustrations des états vides, graphiques, courbe, parcours par étapes en chemin et en jauge, vagues du fond, animations de la bascule de thème, loupe animée de la recherche et du chargement, puce et sans-contact de la carte dessinée, tracé lumineux des fenêtres.

Même quand le tracé est identique, l'épaisseur et la taille varient d'une copie à l'autre : la croix est dessinée avec un trait de 2, 2,2 ou 2,4 et affichée en 14, 18 ou 24 pixels ; la coche avec un trait de 2 ou 3. Une correction de dessin doit donc être faite à chaque endroit, et une application qui place une `cr-icon-close` à côté d'un dialogue obtient une croix qui ne ressemble pas forcément à celle du dialogue.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Les icônes identiques viennent du jeu (Priority: P1)

Un mainteneur veut corriger le dessin de la croix de fermeture. Il veut le faire à un seul endroit, le jeu d'icônes, et que le dialogue, le tiroir, la palette de commandes, l'alerte, la tuile de grille et les étiquettes suivent. Une intégratrice qui utilise `cr-icon-close` et `cr-icon-chevron-down` dans sa propre barre d'outils veut qu'elles soient exactement celles des composants voisins.

**Why this priority**: ce sont 16 dessins dont le tracé est déjà celui du jeu : la migration n'a aucun effet visible si elle garde taille et épaisseur, et elle supprime l'essentiel des copies.

**Independent Test**: migrer les chevrons, croix, coches et l'horloge, puis comparer les captures d'écran de chaque composant concerné avant et après : aucune différence ; modifier le tracé de la croix dans le jeu : les six composants qui l'affichent changent.

**Acceptance Scenarios**:

1. **Given** un composant qui affiche un chevron, une croix, une coche ou une horloge, **When** il s'affiche après la migration, **Then** son apparence est identique à celle d'avant, dans les deux thèmes.
2. **Given** le tracé d'une icône modifié dans le jeu, **When** les composants sont reconstruits, **Then** tous ceux qui l'affichent suivent, sans autre modification.
3. **Given** un composant rendu côté serveur, **When** la page s'affiche avant le chargement des scripts, **Then** ses icônes sont déjà visibles, sans saut ni flash.
4. **Given** un bouton qui ne contient qu'une icône (fermer, page suivante), **When** un lecteur d'écran le lit, **Then** il annonce le nom du bouton, comme aujourd'hui, et l'icône reste décorative.

---

### User Story 2 - Les icônes proches sont harmonisées (Priority: P2)

Une designer compare la loupe de la palette de commandes à `cr-icon-search`, l'étoile de notation à `cr-icon-star` et les pictogrammes de l'alerte à `cr-icon-info`, `cr-icon-success`, `cr-icon-warning` et `cr-icon-error`. Elle veut un seul dessin par idée dans toute la librairie, quitte à accepter de petites différences d'aspect, listées et visibles avant la fusion.

**Why this priority**: l'harmonisation change l'aspect de huit icônes, même légèrement : elle demande une relecture visuelle, donc vient après la migration sans effet visible.

**Independent Test**: migrer la loupe, le calendrier, « copier », « déposer », l'étoile, les pictogrammes d'alerte, plus et moins, et le séparateur du fil d'Ariane ; les captures d'écran montrent chaque différence, et chacune figure dans le changeset.

**Acceptance Scenarios**:

1. **Given** un composant dont l'icône avait un tracé proche du jeu, **When** il s'affiche après la migration, **Then** il affiche le tracé du jeu, à la même taille et dans le même alignement qu'avant.
2. **Given** l'alerte, **When** elle apparaît, **Then** son pictogramme se dessine comme aujourd'hui, et pas du tout quand la personne demande moins d'animations.
3. **Given** la notation, **When** la personne choisit une note, **Then** les étoiles se remplissent et s'animent comme aujourd'hui, avec la forme d'étoile du jeu.
4. **Given** le fil d'Ariane, **When** il s'affiche, **Then** le séparateur est le chevron du jeu, toujours ignoré par les lecteurs d'écran.
5. **Given** la PR de migration, **When** elle est relue, **Then** chaque différence d'aspect est visible dans les captures et décrite dans le changeset.

---

### User Story 3 - La poignée de déplacement rejoint le jeu (Priority: P3)

Un développeur construit une liste réordonnable dans son application et veut la même poignée de déplacement que celle du tiroir et des tuiles de grille, qui la dessinent aujourd'hui chacun à leur façon.

**Why this priority**: c'est le seul pictogramme sans équivalent dessiné deux fois ; l'ajouter au jeu supprime la dernière copie et sert les applications, mais n'apporte rien sans les US1 et US2.

**Independent Test**: utiliser `cr-icon-grip` (nom de travail) dans une page et ouvrir un tiroir déplaçable et une grille : les trois poignées sont identiques.

**Acceptance Scenarios**:

1. **Given** le jeu d'icônes, **When** une application l'utilise, **Then** il propose une icône de poignée de déplacement, avec la même taille, la même couleur et les mêmes règles d'accessibilité que les autres.
2. **Given** le tiroir déplaçable et la tuile de grille, **When** ils s'affichent, **Then** ils montrent la poignée du jeu, identique dans les deux.

---

### Edge Cases

- Une icône affichée en petit (14 pixels) avec le trait du jeu paraît plus fine qu'aujourd'hui : l'épaisseur visible actuelle est conservée pour les icônes de l'US1 ; pour celles de l'US2, l'écart est accepté s'il est listé.
- Les coches des étapes, volontairement plus épaisses (trait de 3) : elles gardent leur épaisseur ; seule la forme vient du jeu.
- Thème sombre, thème d'une marque, mode contraste élevé du système : les icônes prennent la couleur du texte de leur composant et restent visibles, comme aujourd'hui.
- Une application qui a stylé une icône interne à travers une zone stylable existante (`close`, `toggle`, `resize`…) : les zones et variables CSS documentées gardent leur nom et leur effet.
- Le tracé d'une icône du jeu change dans une version future : tous les composants qui l'utilisent changent ensemble ; les captures d'écran le montrent.
- Un pictogramme sans équivalent et utilisé à un seul endroit (tri, épingle, coin de redimensionnement, lecture et pause, marques de l'interrupteur et de l'avatar, carte, case à cocher) : il reste dessiné dans son composant et figure dans la liste des exceptions.
- Une application qui n'utilise aucun élément `cr-icon-*` : elle n'a rien à déclarer ni à charger de plus pour que les icônes des composants s'affichent.
- La PR #52 évolue avant sa fusion (icône renommée, tracé modifié) : la migration suit l'état fusionné.

## Requirements *(mandatory)*

### Functional Requirements

**Source unique**

- **FR-001**: Les 22 icônes internes qui ont un équivalent dans le jeu DOIVENT être tirées du jeu, sans copie de leur tracé dans les composants.
- **FR-002**: Le séparateur du fil d'Ariane, dessiné en CSS, DOIT utiliser le chevron du jeu.
- **FR-003**: La poignée de déplacement DOIT être ajoutée au jeu d'icônes et utilisée par le tiroir et la tuile de grille.
- **FR-004**: Les pictogrammes sans équivalent utilisés à un seul endroit et les dessins qui ne sont pas des icônes (illustrations, graphiques, animations) DOIVENT rester dans leur composant ; leur liste DOIT être tenue dans le plan de la fonctionnalité.

**Aspect**

- **FR-005**: Les icônes dont le tracé est déjà celui du jeu (chevrons, croix, coches, horloge) DOIVENT garder une apparence identique : même taille, même épaisseur visible, même alignement, dans les deux thèmes.
- **FR-006**: Les icônes harmonisées DOIVENT garder leur taille et leur alignement ; chaque changement d'aspect DOIT être décrit dans le changeset de la PR.
- **FR-007**: Les animations existantes des icônes (pictogramme d'alerte qui se dessine, étoiles de notation, confirmation de copie du bloc de code) DOIVENT être conservées et se couper avec « réduire les animations ».
- **FR-008**: Les icônes DOIVENT prendre la couleur du texte de leur composant et rester visibles en mode contraste élevé.

**Accessibilité et rendu**

- **FR-009**: Les icônes internes DOIVENT rester décoratives : le nom accessible des boutons et des composants ne change pas.
- **FR-010**: Les icônes DOIVENT être présentes dans le rendu serveur, sans flash ni décalage au chargement.
- **FR-011**: Une application NE DOIT PAS avoir à déclarer ou charger les éléments `cr-icon-*` pour que les icônes des composants s'affichent.

**Compatibilité et poids**

- **FR-012**: Les zones stylables, variables CSS, propriétés et événements des composants NE DOIVENT PAS changer.
- **FR-013**: Le poids compressé de chaque composant concerné NE DOIT PAS augmenter, et le poids total du paquet de composants NE DOIT PAS augmenter.

### Key Entities

- **Jeu d'icônes**: les 39 icônes de la PR #52, plus la poignée de déplacement ; chacune a un nom et un tracé, et sert à la fois aux applications et aux composants.
- **Icône interne**: une icône affichée par un composant dans un bouton, une option ou un état ; elle est décorative.
- **Exception**: un dessin qui reste propre à son composant (pictogramme unique, illustration, graphique, animation), avec la raison.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Les 22 icônes internes qui ont un équivalent et le séparateur du fil d'Ariane (23 dessins, 100 %) viennent du jeu ; aucune copie de leur tracé ne reste dans les composants.
- **SC-002**: Modifier le tracé d'une icône du jeu change son affichage dans 100 % des composants qui l'utilisent, en une seule modification.
- **SC-003**: Zéro différence dans les captures d'écran pour les icônes migrées à l'identique (US1), dans les deux thèmes.
- **SC-004**: Chaque différence d'aspect des icônes harmonisées (US2) est listée dans le changeset : zéro différence non listée.
- **SC-005**: Le poids compressé de chacun des composants concernés est inférieur ou égal à celui d'avant la migration.
- **SC-006**: Tous les tests existants des composants concernés (comportement, clavier, rendu serveur, accessibilité) passent sans modification.

## Assumptions

- Dépendance : la PR #52 (jeu d'icônes) est fusionnée avant le début de l'implémentation ; les noms et tracés retenus sont ceux de l'état fusionné.
- Dépendance : la spec 011 fournit les captures d'écran (US1) qui prouvent l'absence de différence et montrent les harmonisations, et le suivi du poids (US2) qui prouve SC-005 ; sans elle, la comparaison est faite avant et après à la main, composant par composant.
- La forme vient toujours du jeu ; la taille d'affichage et l'épaisseur visible restent réglées par chaque composant quand elles diffèrent volontairement (petites croix, coches d'étapes). Aucune nouvelle option publique n'est ajoutée pour cela.
- Le séparateur du fil d'Ariane change de technique de dessin mais pas de rôle : il reste purement décoratif.
- La version publiée est un correctif : aucun changement d'API, seulement des icônes harmonisées.
- La spec 010 (lecture de droite à gauche) profitera de chevrons et de flèches dessinés à un seul endroit pour les retourner ; ce retournement n'est pas traité ici.
- Hors périmètre : l'ajout au jeu d'autres pictogrammes que la poignée, le remplacement des illustrations des états vides, des graphiques et des animations de la bascule de thème, et un réglage permettant aux applications de remplacer les icônes internes par les leurs.
