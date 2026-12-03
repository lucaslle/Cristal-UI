# Feature Specification: Barre d'outils et menu contextuel

**Feature Branch**: `015-barre-outils-menu-contextuel`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Une barre d'outils où les flèches déplacent le focus d'un contrôle à l'autre et où Tab sort de la barre, et un menu contextuel ouvert au clic droit, à l'appui long sur écran tactile et au clavier (touche Menu, Maj+F10), qui réutilise le comportement du menu de Cristal."

## Contexte

**Barre d'outils.** Cristal n'a pas de composant barre d'outils. Le rôle « toolbar » est posé à la main dans 4 fichiers : la démo « bascule » du bouton-icône (en français et en anglais), la page d'accueil de la documentation et le playground. Aucun ne gère les flèches : chaque bouton est un arrêt de tabulation, si bien qu'il faut 3 appuis sur Tab pour traverser les 3 boutons « Gras, Italique, Souligné ». Le rôle promet aux lecteurs d'écran un comportement (flèches, un seul arrêt de Tab) que la page ne tient pas. Ce comportement existe pourtant déjà dans la bibliothèque : les boutons radio et le contrôle segmenté n'ont qu'un arrêt de Tab et se parcourent aux flèches.

**Menu contextuel.** Aucun composant ne s'ouvre au clic droit, ni à la touche Menu ou Maj+F10 : une recherche de ces gestes dans le code ne donne rien. Le menu (`cr-menu`) a tout le reste : actions écrites comme des options, actions indisponibles, flèches, Début/Fin, recherche par lettres, Échap, animations, affichage au-dessus de la page, et le signal `crSelect`. Mais il s'ouvre seulement depuis son propre bouton.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Une barre d'outils au clavier (Priority: P1)

Une développeuse place au-dessus d'un éditeur les boutons « Gras », « Italique », « Souligné », un séparateur, puis « Aligner à gauche », « Centrer » et un menu « Insérer ». Une personne au clavier veut entrer dans la barre en une tabulation, passer d'un outil à l'autre aux flèches, et en sortir d'une tabulation.

**Why this priority**: corrige un défaut présent aujourd'hui dans la documentation (un rôle sans son comportement) et sert toutes les barres d'actions ; ne dépend d'aucun autre chantier.

**Independent Test**: une barre de 6 contrôles (dont un désactivé et un menu) entre deux champs de saisie suffit à vérifier l'entrée, le parcours, la sortie et le retour.

**Acceptance Scenarios**:

1. **Given** le focus sur le champ avant la barre, **When** la personne appuie sur Tab, **Then** le focus arrive sur le premier contrôle de la barre ; un nouvel appui sur Tab l'amène au champ après la barre.
2. **Given** le focus dans une barre horizontale, **When** la personne appuie sur flèche droite ou gauche, **Then** le focus passe au contrôle suivant ou précédent, en passant du dernier au premier et inversement ; Début et Fin vont au premier et au dernier.
3. **Given** la personne a quitté la barre depuis le quatrième contrôle, **When** elle y revient par Tab ou Maj+Tab, **Then** le focus revient sur ce quatrième contrôle.
4. **Given** un contrôle désactivé dans la barre, **When** la personne parcourt la barre aux flèches, **Then** il est sauté.
5. **Given** la barre, **When** un lecteur d'écran l'atteint, **Then** il annonce une barre d'outils, son nom (« Mise en forme ») et son orientation.
6. **Given** un menu dans la barre, **When** la personne l'ouvre avec flèche bas puis le ferme avec Échap, **Then** le focus revient sur le bouton du menu, toujours dans la barre.

---

### User Story 2 - Un menu contextuel à la souris et au clavier (Priority: P2)

Un développeur affiche une liste de commandes. Il veut qu'un clic droit sur une ligne ouvre « Ouvrir », « Dupliquer », « Archiver », « Supprimer », et qu'une personne au clavier ouvre le même menu sur la ligne focalisée avec la touche Menu ou Maj+F10.

**Why this priority**: c'est le geste attendu dans une application de gestion ; il ne remplace aucune fonction, mais il accélère le travail.

**Independent Test**: une liste de 5 lignes focalisables, munie d'un menu contextuel de 4 actions dont une indisponible, suffit à vérifier l'ouverture à la souris et au clavier, le choix et le retour du focus.

**Acceptance Scenarios**:

1. **Given** une zone munie d'un menu contextuel, **When** la personne fait un clic droit dedans, **Then** le menu de Cristal s'ouvre à l'endroit du pointeur à la place de celui du navigateur, le focus sur la première action.
2. **Given** le focus sur un élément de la zone, **When** la personne appuie sur la touche Menu ou sur Maj+F10, **Then** le menu s'ouvre contre cet élément, le focus sur la première action.
3. **Given** le menu ouvert, **When** la personne utilise les flèches, Début, Fin, les lettres, Entrée, Échap ou Tab, **Then** le menu réagit exactement comme le menu de Cristal ouvert depuis son bouton.
4. **Given** le menu ouvert depuis un élément, **When** la personne choisit une action, **Then** un signal donne la valeur de l'action et l'élément sur lequel le menu a été ouvert, puis le focus revient à cet élément.
5. **Given** le menu ouvert, **When** la personne appuie sur Échap, clique ailleurs ou fait défiler la page, **Then** le menu se ferme sans choix ; après Échap, le focus revient à l'élément d'origine.

---

### User Story 3 - Le menu contextuel au toucher (Priority: P3)

Sur une tablette, une personne veut ouvrir le même menu en gardant le doigt appuyé sur une ligne.

**Why this priority**: étend la US2 aux écrans tactiles ; utile sur tablette, mais les mêmes actions restent atteignables ailleurs.

**Independent Test**: la liste de la US2 sur un écran tactile simulé suffit à vérifier l'appui long, l'annulation par glissement et l'absence du menu natif.

**Acceptance Scenarios**:

1. **Given** une zone munie d'un menu contextuel sur écran tactile, **When** la personne garde le doigt immobile une demi-seconde, **Then** le menu s'ouvre à l'endroit du doigt, sans sélection de texte ni menu du système.
2. **Given** un appui en cours, **When** le doigt bouge pour faire défiler, **Then** le menu ne s'ouvre pas et la page défile normalement.
3. **Given** un appui bref, **When** le doigt se lève avant la demi-seconde, **Then** c'est un toucher ordinaire, qui active l'élément comme d'habitude.

---

### Edge Cases

- Barre d'outils vide, ou dont tous les contrôles sont désactivés : elle n'est pas un arrêt de tabulation.
- Contrôle ajouté ou retiré pendant que la barre est affichée : le parcours aux flèches le prend en compte ; si le contrôle retiré était le dernier focalisé, le premier contrôle redevient l'arrêt de Tab.
- Contrôle qui se sert lui-même des flèches dans l'axe de la barre (champ texte, curseur, contrôle segmenté) : il garde ses flèches, et l'on en sort par Tab ; la documentation conseille de le placer en dernier.
- Barre plus large que son conteneur : ses contrôles passent à la ligne, sans changer l'ordre du parcours.
- Clic droit dans un champ de saisie de la zone : le menu du navigateur est conservé (copier, coller, correcteur).
- Zone sans élément focalisable : le menu ne s'ouvre pas au clavier, et un avertissement est écrit dans la console de développement.
- Menu ouvert près d'un bord de l'écran : il se place pour rester entièrement visible.
- Deux zones imbriquées, chacune avec son menu : seul le menu de la zone la plus proche s'ouvre.
- Thème sombre, français ou anglais, « réduire les animations » : barre et menu restent lisibles, dans la bonne langue, et le menu s'ouvre sans mouvement.

## Requirements *(mandatory)*

### Functional Requirements

**Barre d'outils**

- **FR-001**: La barre d'outils DOIT être annoncée comme barre d'outils, avec un nom obligatoire et son orientation.
- **FR-002**: La barre DOIT former un seul arrêt de tabulation : Tab et Maj+Tab DOIVENT en sortir, et y revenir DOIT redonner le focus au dernier contrôle focalisé (au premier la première fois).
- **FR-003**: Dans une barre horizontale, flèche droite et flèche gauche DOIVENT déplacer le focus au contrôle suivant et précédent, en bouclant aux extrémités ; Début et Fin DOIVENT aller au premier et au dernier contrôle.
- **FR-004**: La barre DOIT pouvoir être verticale ; flèche bas et flèche haut y DOIVENT remplacer flèche droite et flèche gauche.
- **FR-005**: Les contrôles désactivés DOIVENT être sautés par les flèches, comme dans le menu.
- **FR-006**: La barre DOIT accepter sans réglage particulier le bouton, le bouton-icône (y compris en bascule), le menu, la liste déroulante et le séparateur vertical, et laisser à chaque contrôle les touches qu'il utilise déjà hors de l'axe de la barre.
- **FR-007**: Les espacements entre contrôles et autour des séparateurs DOIVENT venir des tokens.

**Menu contextuel**

- **FR-008**: Le menu contextuel DOIT s'attacher à une zone de la page et s'ouvrir, dans cette zone, au clic droit (à l'endroit du pointeur), à la touche Menu et à Maj+F10 (contre l'élément focalisé), et à l'appui long sur écran tactile (à l'endroit du doigt).
- **FR-009**: Dans la zone, le menu du navigateur DOIT être remplacé, sauf dans les champs de saisie ; hors de la zone, il NE DOIT PAS changer.
- **FR-010**: Une fois ouvert, le menu contextuel DOIT avoir le comportement, le clavier, les actions indisponibles, les animations, l'aspect et le placement au-dessus de la page du menu de Cristal, avec des actions écrites de la même façon.
- **FR-011**: Le choix d'une action DOIT émettre un signal avec la valeur de l'action et l'élément sur lequel le menu a été ouvert.
- **FR-012**: À la fermeture par un choix ou par Échap, le focus DOIT revenir à l'élément d'origine ; un clic ailleurs ou un défilement DOIT fermer le menu sans choix.
- **FR-013**: L'appui long DOIT durer une demi-seconde, être annulé par un mouvement du doigt, et NE DOIT PAS provoquer de sélection de texte ni de menu du système.
- **FR-014**: Le menu DOIT rester entièrement visible, quel que soit l'endroit où il s'ouvre.

**Documentation et qualité**

- **FR-015**: La documentation DOIT présenter la barre d'outils et le menu contextuel en français et en anglais, avec un tableau des touches, et rappeler que les actions d'un menu contextuel doivent aussi être atteignables autrement (bouton ou menu visible).
- **FR-016**: Les 4 fichiers qui posent le rôle « toolbar » à la main DOIVENT passer au composant barre d'outils.
- **FR-017**: Les deux composants DOIVENT passer le contrôle d'accessibilité automatisé sans violation, barre horizontale et verticale, menu fermé et ouvert, dans les deux thèmes.

### Key Entities

- **Barre d'outils**: groupe nommé de contrôles, horizontal ou vertical, formant un seul arrêt de tabulation ; elle se souvient du dernier contrôle focalisé.
- **Zone de menu contextuel**: partie de la page où le clic droit, la touche Menu, Maj+F10 et l'appui long ouvrent le menu.
- **Élément d'origine**: l'élément sous le pointeur ou focalisé à l'ouverture ; transmis avec le choix, il reprend le focus à la fermeture.
- **Action**: une entrée du menu, avec un libellé, une valeur et un état indisponible, écrite comme pour le menu.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Passer d'un champ placé avant une barre de 7 contrôles au champ placé après demande 2 appuis sur Tab, contre 8 aujourd'hui.
- **SC-002**: Les 4 barres d'outils écrites à la main dans le dépôt utilisent le composant et se parcourent aux flèches.
- **SC-003**: Ouvert par chacun des 4 gestes (clic droit, touche Menu, Maj+F10, appui long), le menu contextuel répond aux 7 lignes du tableau des touches du menu de Cristal exactement comme le menu ouvert depuis son bouton.
- **SC-004**: Zéro violation d'accessibilité détectée automatiquement, barre et menu, dans les deux thèmes.
- **SC-005**: Un défilement tactile qui commence sur la zone n'ouvre jamais le menu par erreur sur 20 essais.
- **SC-006**: Aucune intégration existante ne casse : les tests actuels du menu passent sans modification, et la version publiée est une version mineure.

## Assumptions

- La barre d'outils suit le modèle « Toolbar » des ARIA Authoring Practices : un seul arrêt de Tab, flèches dans l'axe, retour au dernier contrôle focalisé, et bouclage aux extrémités comme dans l'exemple de ce modèle.
- Les contrôles désactivés sont sautés, par cohérence avec le menu, les boutons radio et le contrôle segmenté de Cristal ; le modèle permet aussi de les garder focalisables, ce qui reste possible plus tard sans rupture.
- Le menu contextuel réutilise le menu de Cristal (mêmes actions, même clavier, même signal de choix) au lieu d'en recopier le comportement ; seule l'ouverture change.
- Le signal de choix indique l'élément d'origine, pour qu'un seul menu serve à toute une liste (une ligne de tableau, un fichier) sans un menu par élément.
- La demi-seconde d'appui long est la durée courante des systèmes mobiles ; Ctrl+clic sur macOS déclenche déjà le clic droit et ouvre donc le menu.
- Le séparateur vertical vient de la spec 014 ; en attendant, la barre fonctionne sans séparateur.
- Dépendances : 014 (séparateur vertical) pour les groupes visuels, sans blocage.

## Hors périmètre

- Sous-menus, actions cochables, groupes titrés et raccourcis affichés dans le menu (contextuel ou non).
- Barre d'outils qui replie les contrôles en trop dans un menu « Plus » quand la place manque.
- Raccourcis clavier globaux pour déclencher les actions sans ouvrir le menu.
