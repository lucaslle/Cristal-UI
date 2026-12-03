# Feature Specification: APIs de formulaire uniformes

**Feature Branch**: `001-apis-formulaire-uniformes`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "APIs de formulaire uniformes : la même façon de régler la taille, l'aide, l'erreur, le caractère obligatoire, la lecture seule, les événements et le style sur tous les champs de formulaire de Cristal."

## Contexte

Cristal propose 16 champs de formulaire : champ texte, zone de texte, liste déroulante, case à cocher, interrupteur, boutons radio, curseur, notation, quantité, code à usage unique, sélecteur de date, dépôt de fichiers, étiquettes, carte bancaire, recherche et contrôle segmenté.

Aujourd'hui, chacun se règle un peu différemment :

- aucun ne propose de taille, alors que les boutons en ont une ;
- l'aide manque sur 7 champs, le message d'erreur sur 9, le caractère obligatoire sur 5 ;
- la lecture seule n'existe que sur la notation ;
- certains signalent chaque frappe et la valeur validée, d'autres une seule des deux (la zone de texte ne signale pas la valeur validée) ;
- les zones stylables portent des noms différents d'un champ à l'autre, si bien qu'on ne peut pas styler tous les libellés ou toutes les erreurs d'un coup.

Le développeur qui construit un formulaire doit donc consulter la documentation de chaque champ et ne peut pas appliquer une règle commune.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Aide et erreur sur n'importe quel champ (Priority: P1)

Une développeuse construit un formulaire de commande qui mélange champ texte, sélecteur de date, boutons radio, interrupteur et dépôt de fichiers. Elle veut afficher un texte d'aide sous chaque champ, marquer les champs obligatoires et afficher un message d'erreur venant du serveur sur n'importe lequel, de la même façon partout. Les personnes qui utilisent un lecteur d'écran doivent entendre l'aide et l'erreur quand elles arrivent sur le champ.

**Why this priority**: c'est le besoin le plus fréquent d'un formulaire réel, et l'écart le plus visible aujourd'hui (jusqu'à 9 champs sans message d'erreur). Sans lui, une erreur serveur ne peut pas être affichée de façon accessible sur près de la moitié des champs.

**Independent Test**: un formulaire de démonstration qui contient les 16 champs, chacun avec une aide, la marque obligatoire et un message d'erreur, suffit à vérifier que l'aide et l'erreur s'affichent, sont reliées au champ et sont annoncées.

**Acceptance Scenarios**:

1. **Given** un champ de n'importe quel type avec un texte d'aide, **When** la personne place le focus dessus avec un lecteur d'écran, **Then** le libellé puis l'aide sont annoncés.
2. **Given** un champ sans erreur, **When** le code lui donne un message d'erreur, **Then** le message s'affiche sous le champ, le champ est marqué invalide, et le message est annoncé au focus.
3. **Given** un champ en erreur, **When** le code retire le message, **Then** le champ redevient valide et le message disparaît.
4. **Given** un champ obligatoire vide, **When** la personne envoie le formulaire, **Then** l'envoi est bloqué et un message dans la langue de la page indique que le champ est obligatoire.
5. **Given** un champ obligatoire, **When** il s'affiche, **Then** son caractère obligatoire est visible à côté du libellé et annoncé, sans reposer sur la couleur seule.

---

### User Story 2 - Une taille pour tout le formulaire (Priority: P2)

Un développeur intègre un filtre compact dans une barre d'outils et un formulaire d'inscription aéré sur une autre page. Il veut choisir une taille (petite, moyenne, grande) pour chaque champ, ou une seule fois pour tout un bloc de champs, et obtenir des hauteurs cohérentes avec celles des boutons voisins.

**Why this priority**: sans taille, chaque intégration réécrit des hauteurs à la main, ce qui casse l'alignement avec les boutons. C'est le deuxième écart le plus visible.

**Independent Test**: une ligne qui aligne un champ texte, une liste déroulante, un sélecteur de date et un bouton, dans chacune des trois tailles, suffit à vérifier les hauteurs et l'alignement.

**Acceptance Scenarios**:

1. **Given** un champ sans taille précisée, **When** il s'affiche, **Then** il a la taille moyenne, identique à celle d'aujourd'hui.
2. **Given** un champ en taille petite et un bouton en taille petite côte à côte, **When** ils s'affichent, **Then** ils ont la même hauteur.
3. **Given** un bloc qui fixe la taille petite pour ses champs, **When** un champ de ce bloc ne précise pas de taille, **Then** il prend la taille petite ; un champ qui précise la taille grande garde la taille grande.
4. **Given** n'importe quelle taille, **When** le champ s'affiche, **Then** la zone cliquable reste d'au moins 24 × 24 pixels.

---

### User Story 3 - Des événements prévisibles (Priority: P3)

Une développeuse branche la validation en direct et l'enregistrement automatique sur plusieurs champs. Elle veut un signal à chaque modification en cours (frappe, glissement) et un signal quand la valeur est validée (perte du focus, choix fait, relâchement), avec les mêmes noms et le même contenu sur tous les champs.

**Why this priority**: les écarts d'événements obligent à écrire un cas particulier par champ, mais un contournement existe toujours ; l'impact est moindre que l'aide, l'erreur ou la taille.

**Independent Test**: un journal d'événements branché sur les 16 champs, que l'on manipule tour à tour, suffit à vérifier les noms, l'ordre et le contenu des signaux.

**Acceptance Scenarios**:

1. **Given** n'importe quel champ qui porte une valeur, **When** la valeur change en cours de saisie, **Then** un signal « modification en cours » est émis avec la nouvelle valeur.
2. **Given** n'importe quel champ qui porte une valeur, **When** la valeur est validée, **Then** un signal « valeur validée » est émis une seule fois avec la valeur finale.
3. **Given** un champ dont la valeur ne se saisit pas progressivement (case à cocher, interrupteur, choix dans une liste), **When** la valeur change, **Then** les deux signaux sont émis, dans l'ordre « en cours » puis « validée ».
4. **Given** un champ dont le code change la valeur, **When** le changement est fait par le code, **Then** aucun signal n'est émis.

---

### User Story 4 - Styler tous les champs d'un coup (Priority: P4)

Une intégratrice applique la charte de son entreprise : libellés en gras, erreurs dans une autre police, bordure de saisie plus épaisse. Elle veut écrire une seule règle de style pour tous les libellés, une pour toutes les zones de saisie, une pour toutes les aides et une pour toutes les erreurs, quel que soit le champ.

**Why this priority**: utile pour les intégrations qui ont une charte forte, mais des règles par champ restent possibles en attendant.

**Independent Test**: une feuille de style qui ne cible que les quatre zones communes, appliquée au formulaire de démonstration, suffit à vérifier que les 16 champs changent tous.

**Acceptance Scenarios**:

1. **Given** une règle de style qui cible la zone « libellé » commune, **When** elle est appliquée, **Then** le libellé des 16 champs change.
2. **Given** des règles pour les zones « saisie », « aide » et « erreur », **When** elles sont appliquées, **Then** chaque champ qui a ces zones les reçoit.
3. **Given** un champ qui a des zones propres (une étoile de notation, une case de code), **When** les zones communes sont stylées, **Then** ses zones propres gardent leur nom actuel et restent stylables.

---

### User Story 5 - Lecture seule partout (Priority: P5)

Un développeur affiche une fiche de commande validée : les valeurs doivent rester lisibles, sélectionnables, atteignables au clavier et envoyées avec le formulaire, mais non modifiables.

**Why this priority**: besoin réel mais moins fréquent ; l'état désactivé sert aujourd'hui de contournement, au prix de l'accessibilité (il n'est ni atteignable au clavier ni envoyé).

**Independent Test**: le formulaire de démonstration passé en lecture seule suffit à vérifier que chaque valeur reste atteignable au clavier, non modifiable et envoyée.

**Acceptance Scenarios**:

1. **Given** un champ en lecture seule, **When** la personne essaie de le modifier à la souris, au clavier ou au toucher, **Then** la valeur ne change pas.
2. **Given** un champ en lecture seule, **When** la personne parcourt le formulaire au clavier, **Then** le champ reçoit le focus et son état « lecture seule » est annoncé.
3. **Given** un formulaire qui contient des champs en lecture seule, **When** il est envoyé, **Then** leurs valeurs font partie des données envoyées.

---

### User Story 6 - Une icône ou un texte avant et après la valeur (Priority: P6)

Une développeuse veut une loupe devant un champ de recherche, « € » après un montant, ou un bouton « afficher » au bout d'un mot de passe, sur tous les champs où l'on saisit du texte.

**Why this priority**: amélioration de confort, rendue simple par le nouveau jeu d'icônes ; elle peut venir après les autres.

**Independent Test**: un champ texte, une zone de texte, une liste déroulante, un sélecteur de date et une recherche, chacun avec un contenu avant et après, suffisent à vérifier l'emplacement, l'alignement et l'accessibilité.

**Acceptance Scenarios**:

1. **Given** un champ de saisie de texte avec un contenu placé avant la valeur, **When** il s'affiche, **Then** le contenu est à l'intérieur de la bordure, avant la valeur, aligné verticalement.
2. **Given** un contenu placé après la valeur, **When** la valeur est longue, **Then** la valeur ne passe jamais sous le contenu.
3. **Given** un contenu décoratif (une icône), **When** un lecteur d'écran lit le champ, **Then** il n'est pas annoncé ; un contenu interactif (un bouton) reste atteignable au clavier.

---

### Edge Cases

- Un champ a à la fois une aide et une erreur : les deux restent visibles et annoncées, l'erreur en premier.
- Le message d'erreur est long : il passe à la ligne sans déborder ni décaler les champs voisins horizontalement.
- Le code met une erreur sur un champ qui n'a pas encore été touché : elle s'affiche tout de suite (cas des erreurs serveur).
- Un champ est à la fois en lecture seule et obligatoire : la lecture seule l'emporte pour l'interaction, et un champ en lecture seule vide ne bloque pas l'envoi.
- Un champ est à la fois désactivé et en lecture seule : l'état désactivé l'emporte (pas de focus, valeur non envoyée).
- La carte bancaire regroupe plusieurs sous-champs : une erreur générale s'affiche pour l'ensemble, et les erreurs propres à chaque sous-champ restent possibles comme aujourd'hui.
- La taille est réglée sur un bloc et sur un champ précis : le réglage du champ l'emporte.
- Une valeur de taille inconnue : le champ garde la taille moyenne.
- Thème sombre, langue anglaise ou française, préférence « réduire les animations » : l'aide, l'erreur et la marque obligatoire restent lisibles et dans la bonne langue, sans animation imposée.

## Requirements *(mandatory)*

### Functional Requirements

**Réglages communs**

- **FR-001**: Chacun des 16 champs DOIT accepter les mêmes réglages de base : libellé, aide, message d'erreur, obligatoire, désactivé, lecture seule, nom, valeur et taille, sous les mêmes noms et avec le même sens.
- **FR-002**: Les réglages qui existent déjà DOIVENT garder leur nom et leur comportement actuels ; la fonctionnalité n'ajoute que des réglages, sans en retirer ni en renommer.

**Aide, erreur, obligatoire**

- **FR-003**: Le texte d'aide DOIT s'afficher sous le champ et être relié au champ, pour être annoncé par les lecteurs d'écran au focus.
- **FR-004**: Un message d'erreur donné par le code DOIT s'afficher sous le champ, marquer le champ invalide pour le formulaire et les technologies d'assistance, et être annoncé au focus ; le retirer DOIT rendre le champ de nouveau valide.
- **FR-005**: Un champ obligatoire vide DOIT bloquer l'envoi du formulaire avec un message dans la langue de la page (français ou anglais), comme les champs natifs.
- **FR-006**: Le caractère obligatoire DOIT être visible à côté du libellé et annoncé, sans reposer sur la couleur seule.
- **FR-007**: L'aide et l'erreur DOIVENT avoir le même aspect et la même place sur les 16 champs.

**Taille**

- **FR-008**: Chaque champ DOIT proposer trois tailles, petite, moyenne et grande, la moyenne par défaut, et l'aspect par défaut DOIT rester celui d'aujourd'hui.
- **FR-009**: À taille égale, la hauteur d'un champ DOIT être celle d'un bouton, pour qu'un champ et un bouton s'alignent sur une ligne.
- **FR-010**: Une taille réglée une fois sur un bloc DOIT s'appliquer à tous les champs qu'il contient qui ne précisent pas la leur.
- **FR-011**: Quelle que soit la taille, la cible cliquable DOIT rester d'au moins 24 × 24 pixels (critère WCAG 2.5.8).

**Événements**

- **FR-012**: Chaque champ qui porte une valeur DOIT émettre un signal « modification en cours » à chaque changement fait par la personne, et un signal « valeur validée » quand elle valide, sous les mêmes noms et avec la valeur dans le même format sur tous les champs.
- **FR-013**: Les champs qui émettent déjà ces signaux DOIVENT continuer à les émettre comme aujourd'hui ; les champs qui n'en émettent qu'un DOIVENT gagner l'autre.
- **FR-014**: Un changement de valeur fait par le code NE DOIT émettre aucun signal.

**Style**

- **FR-015**: Les zones libellé, saisie, aide et erreur DOIVENT porter le même nom de zone stylable sur tous les champs qui les ont ; les zones propres à un champ DOIVENT garder leur nom actuel.

**Lecture seule**

- **FR-016**: Un champ en lecture seule DOIT refuser toute modification (souris, clavier, toucher), rester atteignable au clavier, annoncer son état et envoyer sa valeur avec le formulaire.

**Contenu avant et après**

- **FR-017**: Le champ texte, la zone de texte, la liste déroulante, le sélecteur de date et la recherche DOIVENT accepter un contenu placé avant et un contenu placé après la valeur, à l'intérieur de la bordure.
- **FR-018**: La valeur ne DOIT jamais passer sous ce contenu ; un contenu décoratif NE DOIT PAS être annoncé, un contenu interactif DOIT rester atteignable au clavier.

**Documentation et qualité**

- **FR-019**: La documentation DOIT présenter les réglages communs une fois, dans une page « Formulaires » en français et en anglais, et chaque page de champ DOIT les lister dans le même ordre.
- **FR-020**: Chaque champ DOIT passer le contrôle d'accessibilité automatisé sans violation dans ses états normal, aide, erreur, obligatoire, lecture seule et désactivé, dans les deux thèmes.

### Key Entities

- **Champ de formulaire**: l'un des 16 composants qui porte une valeur envoyée avec un formulaire ; il a un libellé, et peut avoir une aide, une erreur, des états (obligatoire, désactivé, lecture seule, invalide) et une taille.
- **Taille**: petite, moyenne ou grande ; partagée avec les boutons ; réglable par champ ou pour un bloc.
- **Message d'aide / message d'erreur**: textes liés au champ, affichés sous lui et annoncés au focus ; l'erreur rend le champ invalide.
- **Zones stylables communes**: libellé, saisie, aide, erreur.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Les 16 champs (100 %) acceptent les 9 réglages communs ; aujourd'hui, aucun ne les accepte tous.
- **SC-002**: Un formulaire de 10 champs de types différents passe de la taille moyenne à la petite en modifiant un seul réglage.
- **SC-003**: Afficher une erreur serveur sur n'importe quel champ demande le même geste partout : une seule ligne de code par champ, sans cas particulier.
- **SC-004**: Zéro violation d'accessibilité détectée automatiquement sur les 16 champs, dans les 6 états et les 2 thèmes.
- **SC-005**: Une feuille de style de 4 règles (libellé, saisie, aide, erreur) change l'aspect des 16 champs.
- **SC-006**: Aucune intégration existante ne casse : tous les tests actuels des champs passent sans modification, et la version publiée est une version mineure.
- **SC-007**: Dans une même ligne, un champ et un bouton de même taille ont la même hauteur au pixel près, dans les 3 tailles.

## Assumptions

- Les trois tailles reprennent les hauteurs de contrôle déjà définies dans les tokens (petite, moyenne, grande) ; la taille « très petite » des boutons reste propre aux boutons.
- Le comportement actuel du champ texte (aide, erreur, obligatoire, message de validation en français ou en anglais) sert de référence pour les autres champs.
- Les noms actuels des signaux (« modification en cours », « valeur validée ») et des zones stylables (libellé, saisie, aide, erreur) du champ texte servent de noms communs, ce qui évite toute rupture.
- Le réglage de taille par bloc passe par un mécanisme de style hérité, sans nouveau composant conteneur.
- Hors périmètre : un nouveau composant « champ de formulaire » générique, un récapitulatif des erreurs à l'échelle du formulaire, la lecture de droite à gauche, et de nouveaux types de champs. Ils feront l'objet de spécifications séparées.
- Dépendance : le jeu d'icônes (PR « Icônes ») est disponible pour les exemples de contenu avant et après la valeur, sans être obligatoire.
