# Feature Specification: Composants avancés

**Feature Branch**: `017-composants-avances`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Quatre composants plus lourds, livrables chacun seul : un carrousel accessible sans défilement automatique imposé, un sélecteur de couleur utilisable au clavier avec une valeur texte, des panneaux redimensionnables par un séparateur déplaçable à la souris et au clavier, et un éditeur de texte riche au périmètre strict (gras, italique, listes, liens)."

## Contexte

Cristal propose 57 composants, dont 16 champs de formulaire. Aucun ne couvre ces quatre besoins, fréquents dans une application comme Cristal Commerce (fiche produit, back-office, réglages de marque, descriptions de produits) :

- **carrousel** : aucun composant ne fait défiler des diapositives. Deux composants ont déjà un bouton pause pour leurs animations (la météo et le fond animé), qui démarrent en pause quand la personne demande moins d'animations ;
- **couleur** : aucun champ ne choisit une couleur. La documentation elle-même, dans son générateur de thème, utilise le sélecteur natif du navigateur et calcule à côté les contrastes de la couleur choisie ;
- **panneaux redimensionnables** : le tiroir et les tuiles de grille se redimensionnent déjà à la souris et aux flèches du clavier, mais rien ne partage une zone entre deux panneaux séparés par une barre déplaçable ;
- **texte riche** : aucun champ ne met en forme du texte ; la zone de texte ne saisit que du texte brut.

Ces composants sont plus lourds que la moyenne. Chacun doit donc être livrable seul, et ne rien coûter à une application qui ne l'utilise pas.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Carrousel accessible (Priority: P1)

Une développeuse affiche les photos d'un produit, puis une bannière de promotions en page d'accueil. Les visiteurs passent d'une diapositive à l'autre avec des boutons « précédente » et « suivante », des indicateurs de position, le clavier ou un glissement du doigt. Par défaut, rien ne défile tout seul ; si elle active le défilement automatique, un bouton pause est toujours présent et le défilement s'arrête dès que la personne survole le carrousel, y place le focus ou demande moins d'animations.

**Why this priority**: c'est le besoin le plus courant d'une application de commerce, et le carrousel est un motif souvent mal rendu accessible ; Cristal a déjà le bouton pause pour s'appuyer dessus.

**Independent Test**: une page avec un carrousel de 5 photos et une bannière à défilement automatique suffit à vérifier la navigation à la souris, au clavier et au toucher, les annonces, la pause et l'absence de défilement avec « réduire les animations ».

**Acceptance Scenarios**:

1. **Given** un carrousel de 5 diapositives sans réglage, **When** la page s'affiche, **Then** la première diapositive est visible, rien ne défile, et chaque diapositive est annoncée comme « 1 sur 5 », « 2 sur 5 »….
2. **Given** le carrousel, **When** la personne active « suivante », **Then** la diapositive suivante s'affiche et son titre ou sa position est annoncé.
3. **Given** des indicateurs de position, **When** la personne en choisit un, au clavier ou à la souris, **Then** la diapositive correspondante s'affiche et l'indicateur est marqué comme courant, sans reposer sur la couleur seule.
4. **Given** un écran tactile, **When** la personne glisse horizontalement, **Then** le carrousel passe à la diapositive voisine.
5. **Given** le défilement automatique activé, **When** la page s'affiche, **Then** un bouton pause est visible, atteignable en premier au clavier dans le carrousel, et le défilement ne fait aucune annonce pendant qu'il tourne.
6. **Given** le défilement automatique en cours, **When** la personne survole le carrousel ou y place le focus, **Then** il s'arrête ; quand elle l'a mis en pause elle-même, il ne repart pas sans son action.
7. **Given** la préférence « réduire les animations », **When** la page s'affiche, **Then** le défilement automatique ne démarre pas et le passage d'une diapositive à l'autre se fait sans animation.
8. **Given** le carrousel rendu côté serveur, **When** la page s'affiche avant le chargement des scripts, **Then** la première diapositive est visible, sans saut ni flash.

---

### User Story 2 - Panneaux redimensionnables (Priority: P2)

Un développeur construit l'écran de commandes du back-office : la liste à gauche, le détail à droite, et un journal repliable en bas. Les personnes déplacent la barre entre deux panneaux à la souris, au toucher ou au clavier, et peuvent replier un panneau d'un geste simple. Le développeur fixe les tailles de départ, des tailles minimales et maximales, et récupère les tailles choisies pour les retrouver à la visite suivante.

**Why this priority**: besoin courant des écrans de gestion ; le motif est bien défini et Cristal sait déjà redimensionner au clavier (tiroir, grille). Il vient après le carrousel, plus fréquent côté visiteurs.

**Independent Test**: une page avec deux panneaux côte à côte, dont le second est coupé en deux verticalement, suffit à vérifier le déplacement à la souris et au clavier, les limites, le repli et l'annonce des tailles.

**Acceptance Scenarios**:

1. **Given** deux panneaux séparés par une barre, **When** la personne fait glisser la barre, **Then** les deux panneaux se partagent l'espace en suivant le pointeur, dans les limites fixées.
2. **Given** le focus sur la barre, **When** la personne appuie sur les flèches, **Then** la barre se déplace d'un pas ; avec Maj, d'un grand pas ; Début et Fin l'amènent aux limites.
3. **Given** le focus sur la barre, **When** un lecteur d'écran la lit, **Then** il annonce son rôle de séparateur, le panneau qu'elle contrôle et sa taille en pourcentage.
4. **Given** un panneau repliable, **When** la personne appuie sur Entrée sur la barre ou utilise la commande de repli, **Then** le panneau se replie, et se déplie à sa taille précédente au geste suivant, sans glisser.
5. **Given** des tailles choisies, **When** elles changent, **Then** l'application reçoit un signal avec les nouvelles tailles ; si elle les redonne au chargement suivant, les panneaux s'affichent à ces tailles dès le rendu serveur, sans saut.
6. **Given** des panneaux imbriqués (horizontal dans vertical), **When** la personne déplace une barre, **Then** seule la zone concernée change.

---

### User Story 3 - Sélecteur de couleur (Priority: P3)

Une administratrice règle la couleur principale de sa boutique. Elle choisit une couleur dans une zone de nuances et une barre de teintes, ou parmi les couleurs proposées par l'application, ou la tape directement en hexadécimal. Le développeur peut demander au champ d'afficher le contraste de la couleur choisie avec une couleur de référence (par exemple le texte blanc d'un bouton), avec le résultat par rapport au seuil AA.

**Why this priority**: utile aux écrans de réglages et au générateur de thème de la documentation, mais moins fréquent que les deux premiers.

**Independent Test**: un formulaire avec un sélecteur de couleur, une palette de 6 couleurs et un contraste demandé avec le blanc suffit à vérifier la saisie au clavier, la saisie texte, la valeur envoyée et l'annonce du contraste.

**Acceptance Scenarios**:

1. **Given** le sélecteur fermé, **When** la personne l'ouvre, **Then** elle voit la zone de nuances, la barre de teintes, la palette éventuelle et un champ texte qui contient la valeur actuelle.
2. **Given** le focus dans la zone de nuances, **When** la personne appuie sur les flèches, **Then** la saturation (gauche, droite) ou la luminosité (haut, bas) change d'un pas, et la nouvelle valeur est annoncée en mots et en hexadécimal.
3. **Given** le champ texte, **When** la personne tape `#0F766E` ou `0f766e`, **Then** la valeur devient `#0f766e` et la zone, la teinte et l'aperçu suivent.
4. **Given** une saisie invalide, **When** la personne valide, **Then** un message d'erreur dans la langue de la page l'indique, et la valeur précédente est conservée.
5. **Given** un contraste demandé avec une couleur de référence, **When** la couleur change, **Then** le ratio (par exemple « 4,8:1 ») et « conforme AA » ou « non conforme AA » s'affichent en texte et sont annoncés après une courte pause dans la saisie.
6. **Given** un formulaire, **When** il est envoyé, **Then** la valeur hexadécimale fait partie des données envoyées, et le champ accepte les réglages communs des champs (libellé, aide, erreur, obligatoire, lecture seule, désactivé, taille).

---

### User Story 4 - Éditeur de texte riche au périmètre strict (Priority: P4)

Un vendeur rédige la description d'un produit. Il met des mots en gras ou en italique, fait une liste à puces ou numérotée, et ajoute un lien, par la barre d'outils ou les raccourcis clavier. Rien d'autre : pas de titres, de couleurs, d'images ni de tableaux. Le développeur reçoit une valeur HTML limitée à ces formats, envoyée avec le formulaire.

**Why this priority**: c'est le composant le plus coûteux et le plus risqué (collage depuis d'autres logiciels, sécurité de la valeur, poids) ; il vient en dernier et son périmètre est volontairement réduit.

**Independent Test**: un formulaire avec un éditeur suffit à vérifier chaque format à la souris et au clavier, le collage d'un texte mis en forme ailleurs, la valeur produite et son envoi.

**Acceptance Scenarios**:

1. **Given** du texte sélectionné, **When** la personne active « Gras » (bouton ou Ctrl/Cmd+B), **Then** le texte passe en gras et le bouton est annoncé comme enfoncé tant que le curseur est dans ce texte ; de même pour « Italique » (Ctrl/Cmd+I).
2. **Given** un paragraphe, **When** la personne active « Liste à puces » ou « Liste numérotée », **Then** il devient un élément de liste ; Entrée crée un élément, Entrée sur un élément vide sort de la liste.
3. **Given** du texte sélectionné, **When** la personne active « Lien » (bouton ou Ctrl/Cmd+K), **Then** elle saisit une adresse ; le lien est créé, modifiable et supprimable ; une adresse dont le protocole n'est pas autorisé est refusée avec un message.
4. **Given** la barre d'outils, **When** la personne y arrive par Tab, **Then** elle n'occupe qu'un arrêt de tabulation et les flèches passent d'un bouton à l'autre.
5. **Given** un contenu copié depuis un traitement de texte ou une page web, **When** la personne le colle, **Then** seuls le texte, les paragraphes, le gras, l'italique, les listes et les liens sont conservés.
6. **Given** un formulaire, **When** il est envoyé, **Then** la valeur est le HTML limité aux formats permis ; Ctrl/Cmd+Z et Ctrl/Cmd+Maj+Z annulent et rétablissent les modifications.
7. **Given** une valeur initiale fournie par l'application, **When** la page est rendue côté serveur, **Then** le contenu est visible avant le chargement des scripts, sans saut.

---

### Edge Cases

- **Carrousel** — une seule diapositive : ni boutons ni indicateurs ; deux diapositives ou plus sans défilement automatique : les boutons « précédente » et « suivante » sont indisponibles aux extrémités, et annoncés comme tels.
- **Carrousel** — le défilement automatique revient à la première diapositive après la dernière ; l'onglet du navigateur est masqué : le défilement s'arrête.
- **Carrousel** — une diapositive contient des liens ou des boutons : seuls ceux de la diapositive visible sont atteignables au clavier.
- **Carrousel** — les diapositives ont des hauteurs différentes : la hauteur ne fait pas sauter la page au passage de l'une à l'autre.
- **Panneaux** — la fenêtre rétrécit sous la somme des tailles minimales : les panneaux gardent leurs minimums et la zone défile, sans chevauchement.
- **Panneaux** — la barre est fine à l'écran : sa zone de saisie au pointeur fait au moins 24 × 24 pixels.
- **Panneaux** — des tailles redonnées au chargement qui dépassent les limites : elles sont ramenées dans les limites.
- **Couleur** — une saisie en trois chiffres (`#0f7`) est acceptée et développée en six ; une couleur avec transparence n'est pas acceptée.
- **Couleur** — la couleur de référence du contraste est invalide : aucun contraste n'est affiché, sans erreur pour la personne.
- **Couleur** — la valeur est changée par le code : la zone, la teinte et l'aperçu suivent, sans signal de modification.
- **Éditeur** — l'application donne une valeur qui contient des balises non permises (titre, image, script) : elles sont retirées, leur texte est conservé, sauf pour un script, retiré entièrement.
- **Éditeur** — un champ obligatoire qui ne contient que des espaces ou des paragraphes vides est considéré comme vide.
- **Éditeur** — un lien vers `javascript:` ou un protocole inconnu est refusé ; les adresses `http`, `https`, `mailto` et `tel` et les adresses relatives sont acceptées.
- **Tous** — thème sombre, langue française ou anglaise, préférence « réduire les animations » : les textes intégrés suivent la langue, les animations sont coupées, les contrastes restent conformes.

## Requirements *(mandatory)*

### Functional Requirements

**Commun aux quatre composants**

- **FR-001**: Chaque composant DOIT pouvoir être livré seul, dans une version mineure qui lui est propre, sans dépendre de la livraison des trois autres.
- **FR-002**: Une application qui n'importe pas un de ces composants NE DOIT rien payer de son poids.
- **FR-003**: Chaque composant DOIT suivre le motif ARIA connu quand il en existe un, passer le contrôle d'accessibilité automatisé sans violation dans les deux thèmes, et s'utiliser entièrement au clavier.
- **FR-004**: Chaque composant DOIT s'afficher dès le rendu serveur sans saut ni flash, fonctionner sans framework, dans React et dans Next.js.
- **FR-005**: Les textes intégrés (boutons, annonces, messages) DOIVENT exister en français et en anglais et suivre la langue de la page ; chaque composant DOIT avoir sa page de documentation dans les deux langues, avec des démos.
- **FR-006**: Couleurs, espacements, rayons et tailles DOIVENT venir des tokens ; les zones stylables et variables CSS propres DOIVENT être documentées.

**Carrousel**

- **FR-007**: Le carrousel DOIT afficher une diapositive à la fois, avec des boutons « précédente » et « suivante » et, en option, des indicateurs de position.
- **FR-008**: Chaque diapositive DOIT être annoncée avec sa position (« 2 sur 5 ») et, si elle en a un, son titre ; le changement de diapositive DOIT être annoncé quand il vient d'une action de la personne.
- **FR-009**: Le défilement automatique DOIT être désactivé par défaut ; activé, il DOIT s'accompagner d'un bouton pause visible, s'arrêter au survol, au focus et quand l'onglet est masqué, ne rien annoncer pendant qu'il tourne, et ne jamais démarrer avec « réduire les animations ».
- **FR-010**: Une pause demandée par la personne DOIT durer jusqu'à ce qu'elle relance le défilement.
- **FR-011**: Le carrousel DOIT permettre le glissement au toucher, et seuls les éléments interactifs de la diapositive visible DOIVENT être atteignables.

**Panneaux redimensionnables**

- **FR-012**: Le composant DOIT partager une zone entre deux panneaux ou plus, côte à côte ou l'un au-dessus de l'autre, séparés par une barre déplaçable à la souris, au toucher et au clavier (flèches, Maj + flèches, Début, Fin).
- **FR-013**: La barre DOIT être annoncée comme un séparateur avec la taille du panneau qu'elle contrôle, en pourcentage.
- **FR-014**: Chaque panneau DOIT accepter une taille de départ, une taille minimale et une taille maximale ; un panneau repliable DOIT se replier et se déplier sans geste de glissement.
- **FR-015**: Le composant DOIT signaler chaque changement de taille validé (fin du glissement, touche relâchée) avec les tailles de tous les panneaux, et DOIT accepter des tailles redonnées par l'application.
- **FR-016**: Les panneaux DOIVENT pouvoir s'imbriquer.

**Sélecteur de couleur**

- **FR-017**: Le sélecteur de couleur DOIT être un champ de formulaire qui accepte les réglages communs des champs (spec 001) et envoie sa valeur avec le formulaire.
- **FR-018**: La valeur DOIT être une couleur hexadécimale en minuscules à six chiffres (`#rrggbb`) ; la saisie DOIT accepter trois ou six chiffres, avec ou sans `#`, en majuscules ou minuscules.
- **FR-019**: Le choix DOIT pouvoir se faire par une zone de nuances, une barre de teintes, une palette fournie par l'application ou la saisie texte, chacune utilisable au clavier, et la valeur choisie DOIT être annoncée.
- **FR-020**: Le champ DOIT pouvoir afficher et annoncer, en texte, le ratio de contraste de la couleur choisie avec une couleur de référence et sa conformité au seuil AA (4,5:1 pour le texte courant).

**Éditeur de texte riche**

- **FR-021**: L'éditeur DOIT être un champ de formulaire qui accepte les réglages communs des champs (spec 001) et envoie sa valeur avec le formulaire.
- **FR-022**: L'éditeur DOIT proposer exactement ces formats : paragraphes, gras, italique, liste à puces, liste numérotée et lien ; aucun autre.
- **FR-023**: La valeur DOIT être du HTML limité aux formats de FR-022 ; tout autre contenu, qu'il vienne d'un collage ou d'une valeur donnée par l'application, DOIT être réduit à ces formats.
- **FR-024**: Les liens DOIVENT être limités aux adresses `http`, `https`, `mailto`, `tel` et relatives.
- **FR-025**: La barre d'outils DOIT suivre le motif de barre d'outils (un arrêt de tabulation, flèches entre les boutons), annoncer l'état actif de chaque format, et chaque format DOIT avoir un raccourci clavier (gras, italique, lien) ou une commande au clavier (listes).
- **FR-026**: Annuler et rétablir DOIVENT fonctionner au clavier.

### Key Entities

- **Diapositive**: un contenu du carrousel, avec une position, un titre éventuel et ses éléments interactifs.
- **Panneau**: une partie de la zone partagée, avec une taille de départ, des limites et un état replié ou déplié.
- **Couleur**: une valeur hexadécimale à six chiffres ; peut être comparée à une couleur de référence pour donner un ratio de contraste.
- **Contenu riche**: un texte fait de paragraphes, de gras, d'italique, de listes et de liens, représenté par du HTML limité à ces formats.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Les 4 composants passent le contrôle d'accessibilité automatisé avec zéro violation, dans les deux thèmes et les deux langues, et chacune de leurs actions à la souris a un équivalent au clavier (100 %).
- **SC-002**: Avec « réduire les animations », le carrousel ne fait aucun défilement automatique ni animation de transition, dans 100 % des cas.
- **SC-003**: Une personne au clavier seul amène une barre de séparation à une taille voulue en moins de 10 secondes.
- **SC-004**: Une personne saisit une couleur connue en hexadécimal en moins de 10 secondes, et le contraste affiché est égal, à 0,1 près, au ratio calculé selon la formule WCAG.
- **SC-005**: Le collage d'un document mis en forme ailleurs (titres, couleurs, tableaux, images) produit une valeur qui ne contient que les formats permis, dans 100 % des cas testés.
- **SC-006**: Une application qui n'importe aucun des quatre composants voit un poids inchangé ; le poids de chacun est suivi avec un seuil, comme les autres composants.
- **SC-007**: Chaque composant peut être fusionné et publié seul : la livraison de l'un ne modifie aucun test des trois autres.

## Assumptions

- **Ordre de livraison** : carrousel, panneaux redimensionnables, sélecteur de couleur, puis éditeur de texte riche ; l'ordre peut changer selon les besoins de Cristal Commerce, puisque chaque composant est indépendant.
- **Sortie de l'éditeur (tranchée)** : du HTML limité (paragraphes, gras, italique, listes, liens), parce qu'il s'affiche tel quel dans une page et se nettoie facilement côté serveur ; le Markdown et un format structuré propre sont écartés (conversion obligatoire avant affichage). L'éditeur limite ce qu'il produit, mais ne remplace pas le nettoyage côté serveur, qui reste à la charge de l'application.
- Hors périmètre de l'éditeur : titres, souligné, barré, couleurs, alignement, images, tableaux, citations, code, mentions, raccourcis de type Markdown, édition à plusieurs, suivi des modifications et compteur de mots. Chacun demandera sa propre spécification.
- Le carrousel montre une diapositive à la fois ; plusieurs diapositives visibles en même temps (rangée de produits) sont hors périmètre.
- Le sélecteur de couleur s'ouvre dans un panneau sous le champ, comme le sélecteur de date ; la transparence, les autres formats de couleur (rgb, hsl, noms), la pipette et l'historique des couleurs sont hors périmètre.
- Le pas clavier des panneaux est de 1 % de la zone (10 % avec Maj) ; les tailles sont exprimées en pourcentage de la zone.
- Garder les tailles des panneaux d'une visite à l'autre revient à l'application, comme le choix du thème pour la bascule de thème.
- Dépendances : la spec 001 (réglages communs des champs) pour le sélecteur de couleur et l'éditeur ; la spec 011 (captures d'écran et seuils de poids) pour suivre chaque composant ; la spec 015 (barre d'outils) pour la barre de l'éditeur si elle est livrée avant lui ; le jeu d'icônes (PR #52) pour les flèches, la pause et les formats.
- Le choix de construire ou de reprendre un moteur d'édition pour l'éditeur relève du plan, dans le respect du principe III (pas de dépendance pour quelques lignes, poids suivi).
