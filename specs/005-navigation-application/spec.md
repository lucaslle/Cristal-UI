# Feature Specification: Navigation d'application

**Feature Branch**: `005-navigation-application`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Le cadre d'une application : une barre latérale (rubriques et sous-rubriques, élément actif, repli en icônes, ouverture en panneau sur mobile), une barre du haut (titre, actions, zone utilisateur) et un lien d'évitement « Aller au contenu », pour que chaque application cesse de recoder les siennes."

## Contexte

Cristal compte 57 composants, mais aucun ne forme le cadre d'une application : pas de barre latérale, pas de barre du haut, pas de lien d'évitement. Le seul « Aller au contenu » du dépôt est celui de l'outil qui génère la documentation, pas un composant de la bibliothèque.

Chaque application recode donc son cadre ; Cristal Commerce, l'application de test, a sa propre barre latérale (hors de ce dépôt). Les briques utiles existent déjà, mais aucune ne suffit :

- le fil d'Ariane (`cr-breadcrumb`) montre le chemin jusqu'à la page, pas les rubriques de l'application ;
- le menu (`cr-menu`) suit le modèle « menu button », mais son bouton n'affiche qu'un texte : il ne peut pas montrer un avatar ;
- le drawer (`cr-drawer`) est un panneau modal qui s'ouvre sur le bord gauche ou droit, avec focus piégé puis restauré et Échap ;
- l'avatar (`cr-avatar`) affiche une photo ou des initiales, sans être interactif ;
- la bascule de thème (`cr-theme-toggle`) et le bouton-icône (`cr-icon-button`, avec son infobulle) servent déjà d'actions de barre.

Résultat : des barres latérales sans élément actif annoncé, des liens d'évitement absents ou cassés, et un repli sur mobile différent d'une application à l'autre.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Naviguer entre les rubriques (Priority: P1)

Un développeur construit le back-office de Cristal Commerce : « Tableau de bord », « Commandes » (avec « En cours », « Expédiées », « Retours »), « Catalogue », « Clients ». Il veut une barre latérale qui liste ces rubriques et sous-rubriques, montre la page courante, et se parcourt au clavier comme au lecteur d'écran.

**Why this priority**: c'est la pièce que chaque application recode, et celle dont les défauts (élément actif non annoncé, groupes non dépliables au clavier) gênent le plus les utilisateurs.

**Independent Test**: une page avec une barre latérale de 4 rubriques, dont une avec 3 sous-rubriques, et une page courante marquée, suffit à vérifier l'affichage, l'élément actif, l'ouverture des groupes et le parcours au clavier.

**Acceptance Scenarios**:

1. **Given** une barre latérale dont une rubrique est marquée comme page courante, **When** elle s'affiche, **Then** cette rubrique se distingue visuellement autrement que par la couleur seule et est annoncée comme page courante.
2. **Given** une sous-rubrique marquée comme page courante, **When** la page se charge, **Then** son groupe est déjà ouvert, sans animation ni décalage au chargement.
3. **Given** un groupe fermé, **When** la personne active son en-tête à la souris, au clavier (Entrée ou Espace) ou au toucher, **Then** le groupe s'ouvre, son état « ouvert » est annoncé, et l'activer de nouveau le referme.
4. **Given** la barre latérale, **When** la personne la parcourt avec Tab, **Then** le focus passe par chaque rubrique et chaque en-tête de groupe visibles, dans l'ordre d'affichage, avec un focus visible.
5. **Given** une rubrique, **When** la personne l'ouvre avec Ctrl/Cmd+clic ou le clic molette, **Then** la page s'ouvre dans un nouvel onglet comme avec un lien ordinaire.

---

### User Story 2 - Sauter la navigation (Priority: P2)

Une personne qui navigue au clavier ou avec un lecteur d'écran arrive sur une page. Elle veut, dès la première tabulation, un lien « Aller au contenu » qui l'amène au contenu principal sans traverser la barre du haut et toute la barre latérale.

**Why this priority**: exigé par le RGAA (critère 12.7) dès qu'un bloc de navigation se répète ; petit, et utile même dans une application qui n'utilise pas les autres pièces.

**Independent Test**: une page qui commence par le lien d'évitement, puis 20 liens de navigation, puis le contenu principal, suffit à vérifier l'apparition au focus, le saut et la langue du texte.

**Acceptance Scenarios**:

1. **Given** une page qui contient le lien d'évitement, **When** elle s'affiche, **Then** le lien est invisible ; **When** la personne appuie une première fois sur Tab, **Then** il apparaît et reçoit le focus.
2. **Given** le lien d'évitement focalisé, **When** la personne l'active, **Then** le focus passe au contenu principal, le lecteur d'écran y lit la suite, et la tabulation suivante atteint le premier élément du contenu.
3. **Given** une page en français ou en anglais, **When** le lien s'affiche, **Then** son texte est « Aller au contenu » ou « Skip to content », et un texte donné par le développeur le remplace.

---

### User Story 3 - La barre latérale sur mobile (Priority: P3)

Sur un téléphone, la barre latérale prendrait toute la largeur. La développeuse veut qu'elle se masque sous une largeur donnée et s'ouvre en panneau, depuis un bouton « Menu » de la barre du haut ou de la page.

**Why this priority**: indispensable pour utiliser l'application sur mobile, mais suppose la barre latérale de la US1.

**Independent Test**: la page de la US1 affichée à 375 pixels de large suffit à vérifier le masquage, l'ouverture en panneau, le piège du focus et la fermeture.

**Acceptance Scenarios**:

1. **Given** un écran plus étroit que le seuil, **When** la page s'affiche, **Then** la barre latérale n'occupe aucune place et un bouton « Menu », nommé et annonçant son état, permet de l'ouvrir.
2. **Given** le panneau ouvert, **When** la personne le parcourt au clavier, **Then** le focus reste dans le panneau, Échap le ferme et rend le focus au bouton « Menu ».
3. **Given** le panneau ouvert, **When** la personne choisit une rubrique, **Then** le panneau se ferme et la page demandée s'affiche.
4. **Given** le panneau ouvert, **When** l'écran redevient plus large que le seuil (rotation), **Then** le panneau se ferme et la barre latérale reprend sa place, sans que la page reste bloquée.

---

### User Story 4 - Une barre du haut commune (Priority: P4)

Une développeuse veut, en haut de chaque page, le titre de l'application ou de la page, quelques actions (recherche, notifications, bascule de thème) et une zone utilisateur : avatar, nom, et un menu « Profil », « Paramètres », « Se déconnecter ».

**Why this priority**: elle évite de recoder l'alignement et la zone utilisateur, mais une application peut s'en passer plus facilement que d'une barre latérale.

**Independent Test**: une barre du haut avec un titre, deux boutons-icônes, la bascule de thème et une zone utilisateur avec 3 actions suffit à vérifier la disposition, le menu utilisateur et l'accessibilité.

**Acceptance Scenarios**:

1. **Given** une barre du haut avec titre, actions et zone utilisateur, **When** elle s'affiche, **Then** le titre est au début, les actions puis la zone utilisateur à la fin, alignés verticalement.
2. **Given** la zone utilisateur, **When** la personne l'active, **Then** un menu de compte s'ouvre avec le même clavier que le menu de Cristal, et le choix d'une action est signalé avec sa valeur.
3. **Given** la zone utilisateur, **When** un lecteur d'écran l'atteint, **Then** il annonce un bouton qui ouvre un menu et le nom de la personne (« Compte de Mia Laurent »).
4. **Given** une barre du haut sur un écran étroit, **When** la place manque, **Then** le nom de la personne se masque au profit de l'avatar, et le titre se tronque avec des points de suspension sans chevaucher les actions.

---

### User Story 5 - Replier la barre latérale en icônes (Priority: P5)

Sur un écran de bureau, un développeur veut laisser plus de place à un grand tableau : la barre latérale se replie en une colonne d'icônes, puis se déplie, à la demande de la personne.

**Why this priority**: confort sur les écrans chargés ; la barre latérale reste utilisable sans.

**Independent Test**: la page de la US1, avec une icône par rubrique et un bouton de repli, suffit à vérifier le repli, les infobulles, l'accès aux sous-rubriques et le signal.

**Acceptance Scenarios**:

1. **Given** la barre latérale dépliée, **When** la personne active le bouton « Replier », **Then** seules les icônes restent visibles, le contenu de la page gagne la place libérée, et le bouton annonce son nouvel état.
2. **Given** la barre repliée, **When** une rubrique reçoit le survol ou le focus, **Then** son libellé s'affiche dans une infobulle, et le lecteur d'écran l'annonce comme quand la barre est dépliée.
3. **Given** la barre repliée, **When** la personne active une rubrique qui a des sous-rubriques, **Then** celles-ci s'affichent dans un panneau à côté de l'icône, Échap le ferme et rend le focus à l'icône.
4. **Given** n'importe quel changement de repli, **When** il a lieu, **Then** un signal donne le nouvel état, pour que l'application le mémorise, et l'état fourni au chargement s'affiche sans flash.

---

### Edge Cases

- Aucune rubrique n'est marquée comme page courante (page hors navigation) : aucune n'est mise en avant, et rien n'est annoncé comme page courante.
- Plusieurs rubriques sont marquées : seule la première l'est réellement, et un avertissement est écrit dans la console de développement.
- Libellé de rubrique très long : il passe à la ligne dans la barre dépliée, et s'affiche en entier dans l'infobulle de la barre repliée.
- Rubrique sans icône dans la barre repliée : son initiale s'affiche à la place de l'icône.
- Barre latérale plus haute que l'écran : elle défile seule, sans faire défiler la page, et la barre du haut reste visible.
- Repli demandé sur un écran étroit : sans effet, la barre latérale y est toujours un panneau complet.
- Le lien d'évitement vise une zone absente de la page : il ne fait rien de cassant, et un avertissement est écrit dans la console de développement.
- Plusieurs liens d'évitement (« Aller au contenu », « Aller à la recherche ») : chacun fonctionne et apparaît au focus à la même place.
- Zone utilisateur sans photo : l'avatar affiche les initiales, comme `cr-avatar` aujourd'hui.
- Thème sombre, français ou anglais, « réduire les animations » : les trois pièces restent lisibles, dans la bonne langue, et le repli comme le panneau s'affichent sans mouvement.

## Requirements *(mandatory)*

### Functional Requirements

**Barre latérale**

- **FR-001**: La barre latérale DOIT afficher des rubriques et, sous une rubrique, un niveau de sous-rubriques regroupées.
- **FR-002**: Chaque rubrique et sous-rubrique DOIT être un vrai lien, pour garder Ctrl/Cmd+clic, le clic molette et « Ouvrir dans un nouvel onglet ».
- **FR-003**: La barre latérale DOIT être un bloc de navigation nommé (« Navigation principale » par défaut, en français ou en anglais, remplaçable).
- **FR-004**: Le développeur DOIT pouvoir marquer la page courante ; elle DOIT être distinguée visuellement sans reposer sur la couleur seule, et annoncée comme page courante.
- **FR-005**: Un groupe de sous-rubriques DOIT s'ouvrir et se fermer depuis son en-tête à la souris, au clavier et au toucher, annoncer son état, et être ouvert dès le chargement s'il contient la page courante.
- **FR-006**: Le parcours au clavier DOIT suivre l'ordre d'affichage avec Tab, sans piège, avec un focus visible sur chaque élément.

**Panneau sur mobile**

- **FR-007**: Sous une largeur d'écran donnée (768 pixels par défaut, réglable), la barre latérale DOIT se masquer et s'ouvrir dans un panneau modal depuis le bord de début, avec le comportement du drawer de Cristal : focus piégé puis restauré, Échap, page inerte et défilement bloqué.
- **FR-008**: Le bouton qui ouvre ce panneau DOIT être nommé (« Menu ») et annoncer si le panneau est ouvert.
- **FR-009**: Le choix d'une rubrique dans le panneau DOIT le fermer ; un passage au-dessus du seuil de largeur DOIT le fermer et rendre à la barre sa place.

**Repli en icônes**

- **FR-010**: Au-dessus du seuil, la barre latérale DOIT pouvoir se replier en icônes et se déplier, par un bouton nommé qui annonce son état, et par le code.
- **FR-011**: Repliée, chaque rubrique DOIT garder son nom pour les lecteurs d'écran et afficher son libellé dans une infobulle au survol et au focus.
- **FR-012**: Repliée, une rubrique à sous-rubriques DOIT les montrer dans un panneau flottant à côté d'elle, fermable par Échap avec retour du focus.
- **FR-013**: Chaque changement de repli DOIT émettre un signal avec le nouvel état ; l'état donné au chargement DOIT s'afficher dès le rendu serveur, sans flash.

**Barre du haut**

- **FR-014**: La barre du haut DOIT être la bannière de la page et proposer trois zones : titre au début, actions, puis zone utilisateur à la fin, chacune facultative.
- **FR-015**: La zone actions DOIT accepter les composants existants (bouton, bouton-icône, bascule de thème, menu) sans réglage particulier.
- **FR-016**: La zone utilisateur DOIT montrer un avatar et un nom, et ouvrir un menu de compte qui reprend le comportement et le clavier du menu de Cristal et signale l'action choisie.
- **FR-017**: La barre du haut DOIT rester visible quand la page défile, et sur écran étroit masquer le nom au profit de l'avatar et tronquer le titre sans chevauchement.

**Lien d'évitement**

- **FR-018**: Le lien d'évitement DOIT être invisible jusqu'à ce qu'il reçoive le focus, puis visible au-dessus du reste avec un contraste suffisant.
- **FR-019**: L'activer DOIT déplacer le focus sur le contenu principal (désigné par le développeur, la zone principale de la page par défaut), de sorte que la tabulation suivante parte de là.
- **FR-020**: Son texte DOIT suivre la langue de la page (« Aller au contenu », « Skip to content ») et pouvoir être remplacé.

**Ensemble, documentation et qualité**

- **FR-021**: Les trois pièces DOIVENT fonctionner seules ou ensemble, sans framework, dans React et dans Next.js, avec un rendu serveur sans flash.
- **FR-022**: La documentation DOIT présenter chaque pièce et un exemple de cadre complet (lien d'évitement, barre du haut, barre latérale, contenu), en français et en anglais.
- **FR-023**: Chaque pièce DOIT passer le contrôle d'accessibilité automatisé sans violation, dépliée, repliée et en panneau, dans les deux thèmes.

### Key Entities

- **Rubrique**: un lien de la barre latérale, avec un libellé, une destination, une icône facultative et un état « page courante ».
- **Groupe**: une rubrique qui porte des sous-rubriques au lieu d'une destination ; ouvert ou fermé.
- **Barre latérale**: liste de rubriques et de groupes ; dépliée, repliée en icônes ou en panneau sur mobile.
- **Barre du haut**: bannière avec titre, actions et zone utilisateur.
- **Zone utilisateur**: avatar et nom de la personne connectée, qui ouvrent un menu de compte.
- **Lien d'évitement**: lien caché jusqu'au focus, qui mène au contenu principal.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Le cadre complet d'une application (lien d'évitement, barre du haut, barre latérale de 5 rubriques dont un groupe) s'écrit sans aucun script propre à l'application, hormis le choix de la page courante et la mémorisation du repli, et avec pour tout style la grille qui place les pièces.
- **SC-002**: Au clavier, le contenu principal est atteint en 2 appuis (Tab puis Entrée) depuis le haut de la page, quel que soit le nombre de rubriques.
- **SC-003**: Zéro violation d'accessibilité détectée automatiquement, dans les états déplié, replié, panneau ouvert et menu de compte ouvert, dans les deux thèmes.
- **SC-004**: À 375 pixels de large, aucune barre de défilement horizontal n'apparaît et toutes les rubriques restent atteignables.
- **SC-005**: Au chargement d'une page, la page courante est marquée et son groupe ouvert dès le premier affichage, sans décalage visible (aucun saut de mise en page mesuré).
- **SC-006**: Cristal Commerce peut remplacer sa barre latérale par celle de Cristal sans perdre de fonction : rubriques, sous-rubriques, page courante, repli et mobile.

## Assumptions

- Les trois pièces sont trois composants séparés, utilisables chacun seul ; aucun composant « mise en page » ne les assemble : la documentation montre l'assemblage, que le développeur place lui-même.
- La page courante est indiquée par le développeur, pas devinée depuis l'adresse : cela marche avec tous les routeurs et dès le rendu serveur.
- La barre latérale suit le modèle « navigation par divulgation » (liens et en-têtes de groupe parcourus avec Tab), pas le modèle « menu » à flèches, qui convient aux actions et non à la navigation de site.
- Un seul niveau de sous-rubriques : c'est ce que montrent les applications visées ; plus de niveaux relèvent de l'arborescence (spec 016).
- L'état replié n'est pas mémorisé par la bibliothèque : le signal de FR-013 permet à l'application de le garder (cookie, préférences), ce qui évite tout flash au rendu serveur.
- Le panneau sur mobile reprend le comportement et l'aspect du drawer, et la zone utilisateur celui du menu ; le seuil de 768 pixels est la largeur courante des tablettes en portrait.
- Les icônes des rubriques sont fournies par le développeur, comme pour le bouton-icône ; les chevrons internes suivront la spec 013 si elle est livrée avant.
- Dépendances : aucune bloquante. La spec 013 (icônes internes) et la spec 008 (zones et états stylables) s'appliquent si elles sont livrées avant ; la lecture de droite à gauche (bord de début à droite) relève de la spec 010.

## Hors périmètre

- Un composant de mise en page global, un pied de page d'application, des onglets de navigation horizontaux.
- Plus d'un niveau de sous-rubriques, la recherche dans la navigation, le réordonnancement des rubriques par la personne.
- Les badges de compteur sur les rubriques (les placer dans le libellé reste possible).
- Le contenu des menus de compte (profil, changement d'organisation) : l'application fournit les actions.
