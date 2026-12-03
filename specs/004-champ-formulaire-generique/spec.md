# Feature Specification: Champ générique, groupe de champs et récapitulatif des erreurs

**Feature Branch**: `004-champ-formulaire-generique`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Un composant qui pose libellé, aide, erreur et marque obligatoire autour de n'importe quel contrôle, natif ou tiers, avec les mêmes règles que les 16 champs ; un groupe de champs avec titre ; et un récapitulatif des erreurs à l'envoi du formulaire, avec des liens vers chaque champ en erreur et le focus sur le récapitulatif."

## Contexte

Depuis la spec 001, les 16 champs de Cristal se règlent de la même façon : libellé, aide, erreur, obligatoire, lecture seule, taille, avec le même aspect et les mêmes zones stylables. Mais ces règles ne valent que pour eux.

- **Aucun moyen d'habiller un autre contrôle.** Un contrôle natif (sélecteur de couleur, champ d'heure) ou tiers (éditeur de texte riche, carte, sélecteur d'une autre bibliothèque) placé dans un formulaire Cristal n'a ni le libellé, ni l'aide, ni l'erreur, ni la marque obligatoire des 16 champs ; le développeur les recrée à la main, avec les liens d'accessibilité entre libellé, aide, erreur et contrôle.
- **Aucun groupe de champs.** Seuls les boutons radio forment un groupe nommé, pour eux seuls. Une adresse, une date de naissance en trois parties ou un ensemble de cases à cocher n'ont pas de titre de groupe annoncé, ni d'erreur commune, ni de désactivation d'un bloc entier avec un aspect Cristal.
- **Aucun récapitulatif des erreurs.** À un envoi refusé, le focus va sur le premier champ en erreur et chaque message s'affiche à côté de son champ. Dans un long formulaire (commande, inscription), la personne ne sait pas combien d'erreurs il reste ni où elles sont ; avec un lecteur d'écran, elle doit parcourir tout le formulaire pour les trouver.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Habiller n'importe quel contrôle (Priority: P1)

Une développeuse de Cristal Commerce ajoute au formulaire produit un sélecteur de couleur natif et un éditeur de description venu d'une autre bibliothèque. Elle veut leur donner un libellé, une aide, la marque obligatoire et un message d'erreur, avec exactement l'aspect, la place et l'accessibilité des 16 champs Cristal, sans écrire de liens d'accessibilité à la main.

**Why this priority**: c'est le manque le plus fréquent dans une application réelle, qui mélange toujours des contrôles d'origines différentes ; c'est aussi la brique du groupe et du récapitulatif.

**Independent Test**: un formulaire qui habille un champ natif d'une couleur, une case native et un contrôle tiers, chacun avec libellé, aide, erreur et marque obligatoire, à côté d'un champ texte Cristal, suffit à vérifier l'aspect, l'annonce et la validation.

**Acceptance Scenarios**:

1. **Given** un contrôle natif habillé avec un libellé et une aide, **When** la personne place le focus dessus avec un lecteur d'écran, **Then** le libellé puis l'aide sont annoncés, comme pour un champ Cristal.
2. **Given** un contrôle habillé, **When** le code lui donne un message d'erreur, **Then** le message s'affiche à la même place et avec le même aspect que sur un champ Cristal, le contrôle est annoncé invalide et le message est lu au focus ; le retirer rend le contrôle de nouveau valide.
3. **Given** un contrôle natif habillé et obligatoire, laissé vide, **When** la personne envoie le formulaire, **Then** l'envoi est bloqué et le message « obligatoire » s'affiche dans la langue de la page, comme sur un champ Cristal.
4. **Given** un contrôle natif habillé, **When** la personne le quitte après une saisie invalide, **Then** le message de validation de Cristal s'affiche, dans la langue de la page.
5. **Given** un clic sur le libellé, **When** le contrôle peut recevoir le focus, **Then** il le reçoit.
6. **Given** une feuille de style qui cible les zones libellé, aide et erreur communes, **When** elle est appliquée, **Then** le contrôle habillé change comme les 16 champs.

---

### User Story 2 - Un récapitulatif des erreurs à l'envoi (Priority: P2)

Une cliente remplit le formulaire d'inscription de Cristal Commerce (douze champs) et l'envoie avec trois erreurs. Un encadré « Le formulaire contient 3 erreurs » apparaît en haut du formulaire, reçoit le focus et liste les trois erreurs ; chaque entrée est un lien qui mène au champ concerné.

**Why this priority**: gain d'accessibilité majeur pour les longs formulaires, recommandé par les méthodes d'évaluation ; il vient après le champ générique parce qu'il doit pouvoir lister aussi les contrôles habillés.

**Independent Test**: un formulaire de dix champs, dont trois en erreur à l'envoi, avec le récapitulatif placé en haut, suffit à vérifier l'apparition, le focus, les liens et la mise à jour.

**Acceptance Scenarios**:

1. **Given** un formulaire avec un récapitulatif et trois champs invalides, **When** la personne l'envoie, **Then** l'envoi est bloqué, le récapitulatif apparaît, reçoit le focus et son titre annonce le nombre d'erreurs.
2. **Given** le récapitulatif affiché, **When** la personne le parcourt, **Then** chaque erreur est un lien qui donne le libellé du champ et son message, dans l'ordre des champs dans le formulaire.
3. **Given** un lien du récapitulatif, **When** la personne l'active, **Then** le focus va sur le champ concerné, qui défile à l'écran avec son libellé visible.
4. **Given** des erreurs corrigées, **When** la personne envoie de nouveau le formulaire, **Then** le récapitulatif ne liste que les erreurs restantes, ou disparaît si l'envoi réussit.
5. **Given** un formulaire avec récapitulatif, **When** l'envoi est refusé, **Then** les messages restent aussi affichés à côté de chaque champ.
6. **Given** une réponse du serveur qui renvoie des erreurs sur deux champs, **When** le code pose ces erreurs puis demande l'affichage du récapitulatif, **Then** il apparaît avec ces deux erreurs et reçoit le focus.
7. **Given** un formulaire sans récapitulatif, **When** l'envoi est refusé, **Then** le focus va sur le premier champ en erreur, comme aujourd'hui.

---

### User Story 3 - Un groupe de champs avec un titre (Priority: P3)

Un développeur regroupe les champs de l'adresse de livraison sous le titre « Adresse de livraison », et les trois parties d'une date de naissance sous « Date de naissance ». Le titre doit être annoncé en entrant dans le groupe ; le groupe peut avoir une aide, une erreur commune (« La date de naissance est incomplète ») et la marque obligatoire, et se désactiver d'un bloc.

**Why this priority**: améliore la structure et l'accessibilité des formulaires longs, mais un groupe natif reste utilisable en attendant, au prix de l'aspect.

**Independent Test**: un groupe de trois champs Cristal et d'un contrôle habillé, avec titre, aide et erreur, puis désactivé, suffit à vérifier l'annonce, l'erreur commune et la désactivation.

**Acceptance Scenarios**:

1. **Given** un groupe titré « Adresse de livraison », **When** la personne entre dans le groupe avec un lecteur d'écran, **Then** le titre du groupe est annoncé avant le premier champ.
2. **Given** un groupe avec une aide et une erreur commune, **When** la personne entre dans le groupe, **Then** l'aide et l'erreur sont annoncées et affichées sous le titre, avec l'aspect des champs.
3. **Given** un groupe obligatoire, **When** il s'affiche, **Then** la marque obligatoire est visible à côté du titre et annoncée, sans reposer sur la couleur seule.
4. **Given** un groupe désactivé, **When** il s'affiche, **Then** tous les champs qu'il contient, Cristal, natifs ou habillés, sont désactivés et leurs valeurs ne sont pas envoyées.
5. **Given** un groupe avec une erreur commune, **When** l'envoi est refusé et le formulaire a un récapitulatif, **Then** l'erreur du groupe y figure, et son lien mène au premier champ du groupe.

---

### Edge Cases

- Le contrôle tiers est lui-même un composant cloisonné qui ne laisse pas recevoir un nom de l'extérieur : la documentation indique ce que le contrôle doit accepter pour être habillé, et le contrôle d'accessibilité automatisé de la démonstration le vérifie.
- Le contrôle habillé n'a pas de validation propre (contrôle tiers) : seule l'erreur donnée par le code s'applique ; la marque obligatoire reste visible et annoncée, et c'est au code de poser l'erreur si le contrôle est vide.
- Un champ Cristal est placé dans le champ générique : ce n'est pas prévu, puisqu'il a déjà son libellé ; la documentation le déconseille.
- Le champ générique contient plusieurs contrôles : seul le premier contrôle focalisable reçoit le libellé ; pour plusieurs contrôles, le groupe est le bon outil.
- Le récapitulatif est déjà affiché et la personne corrige une erreur : l'entrée reste jusqu'au prochain envoi, pour que la liste ne bouge pas pendant la lecture.
- Le formulaire est réinitialisé : le récapitulatif disparaît.
- Un champ en erreur est masqué (section repliée, onglet inactif) : il figure dans le récapitulatif ; le rendre visible avant d'y mettre le focus reste à la charge de la page.
- Un message d'erreur est long : il passe à la ligne dans le récapitulatif comme à côté du champ.
- Un groupe à la fois désactivé et en lecture seule : la désactivation l'emporte, comme pour un champ.
- Groupe dans un groupe : chaque titre est annoncé à l'entrée dans son groupe.
- Page en anglais, thème sombre, préférence « réduire les animations » : titres, nombre d'erreurs et messages sont dans la bonne langue, lisibles, sans animation imposée.

## Requirements *(mandatory)*

### Functional Requirements

**Champ générique**

- **FR-001**: La bibliothèque DOIT proposer un champ générique qui pose autour d'un contrôle placé à l'intérieur un libellé, une aide, un message d'erreur et la marque obligatoire, avec les réglages de la spec 001 (libellé, aide, erreur, obligatoire, désactivé, lecture seule) sous les mêmes noms et avec le même sens.
- **FR-002**: Le libellé DOIT devenir le nom accessible du contrôle, l'aide et l'erreur sa description, et l'erreur DOIT marquer le contrôle invalide pour les technologies d'assistance, sans lien à écrire par le développeur.
- **FR-003**: Le libellé, l'aide, l'erreur et la marque obligatoire DOIVENT avoir le même aspect, la même place et les mêmes zones stylables que sur les 16 champs.
- **FR-004**: Pour un contrôle natif, le champ générique DOIT appliquer les règles de validation des 16 champs : erreur affichée après que la personne a quitté le contrôle modifié ou tenté d'envoyer, message de Cristal dans la langue de la page, envoi bloqué si obligatoire et vide, erreur donnée par le code prioritaire.
- **FR-005**: Les réglages obligatoire, désactivé et lecture seule DOIVENT s'appliquer au contrôle natif placé à l'intérieur ; pour un contrôle tiers, ils DOIVENT au moins être affichés et annoncés.
- **FR-006**: Un clic sur le libellé DOIT mettre le focus sur le contrôle.

**Groupe de champs**

- **FR-007**: La bibliothèque DOIT proposer un groupe de champs avec un titre, annoncé comme nom du groupe quand la personne y entre.
- **FR-008**: Le groupe DOIT accepter une aide, une erreur commune et la marque obligatoire, affichées sous le titre avec l'aspect des champs et annoncées à l'entrée dans le groupe.
- **FR-009**: Désactiver le groupe DOIT désactiver tous les champs qu'il contient (Cristal, natifs, habillés), comme un groupe de champs natif.

**Récapitulatif des erreurs**

- **FR-010**: La bibliothèque DOIT proposer un récapitulatif des erreurs que le développeur place dans un formulaire ; il reste masqué tant qu'il n'y a rien à récapituler.
- **FR-011**: À chaque envoi refusé, le récapitulatif DOIT lister tous les champs invalides du formulaire (champs Cristal, contrôles habillés, groupes en erreur, champs natifs), dans l'ordre du formulaire, et recevoir le focus à la place du premier champ en erreur.
- **FR-012**: Son titre DOIT donner le nombre d'erreurs, accordé au singulier ou au pluriel, en français ou en anglais selon la langue de la page.
- **FR-013**: Chaque entrée DOIT être un lien qui donne le libellé du champ et son message, et qui met le focus sur le champ en le faisant défiler à l'écran avec son libellé visible.
- **FR-014**: Le code DOIT pouvoir demander l'affichage du récapitulatif à partir des erreurs présentes (erreurs renvoyées par le serveur), avec le même focus.
- **FR-015**: Le récapitulatif DOIT disparaître quand l'envoi réussit ou que le formulaire est réinitialisé, et NE DOIT se mettre à jour qu'à un nouvel envoi ou une nouvelle demande du code.
- **FR-016**: Un formulaire sans récapitulatif DOIT garder le comportement actuel : focus sur le premier champ en erreur.

**Documentation et qualité**

- **FR-017**: La page « Formulaires » DOIT présenter le champ générique, le groupe et le récapitulatif en français et en anglais, avec une démonstration qui mélange champs Cristal, contrôle natif et contrôle tiers, et dire ce qu'un contrôle tiers doit accepter pour être habillé.
- **FR-018**: Le champ générique, le groupe et le récapitulatif DOIVENT passer le contrôle d'accessibilité automatisé sans violation dans les états normal, aide, erreur, obligatoire et désactivé, dans les deux thèmes.

### Key Entities

- **Champ générique**: enveloppe d'un contrôle qui n'est pas un champ Cristal ; libellé, aide, erreur, états obligatoire, désactivé, lecture seule.
- **Contrôle habillé**: le contrôle placé dans le champ générique, natif ou tiers ; il reçoit le nom, la description et l'état invalide.
- **Groupe de champs**: ensemble titré de champs ; aide, erreur commune, obligatoire, désactivé.
- **Récapitulatif des erreurs**: liste, en haut d'un formulaire, des erreurs présentes au dernier envoi refusé ou à la dernière demande du code ; une entrée par champ ou groupe en erreur.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Donner à un contrôle natif ou tiers le libellé, l'aide, l'erreur et la marque obligatoire des 16 champs demande un seul composant, sans aucun lien d'accessibilité écrit à la main.
- **SC-002**: Dans une même page, un contrôle habillé et un champ texte Cristal ont un libellé, une aide et une erreur identiques au pixel près, dans les 2 thèmes.
- **SC-003**: Après un envoi refusé, 100 % des champs en erreur sont listés dans le récapitulatif, et chacun est atteint en une seule activation de lien.
- **SC-004**: Dans 100 % des envois refusés d'un formulaire qui a un récapitulatif, le focus arrive sur le récapitulatif et le nombre d'erreurs est annoncé.
- **SC-005**: Zéro violation d'accessibilité détectée automatiquement sur le champ générique, le groupe et le récapitulatif, dans les 5 états et les 2 thèmes.
- **SC-006**: Aucune intégration existante ne casse : un formulaire sans les nouveaux composants se comporte exactement comme aujourd'hui, et la version publiée est une version mineure.

## Assumptions

- Dépendance : la spec 001 (réglages communs, aspect, zones stylables, messages de validation des 16 champs). La spec 002 assure que la recherche se désactive avec son groupe, ce dont dépend FR-009.
- L'aide et l'erreur occupent la même place que sur les 16 champs, entre le libellé et le contrôle ; le champ générique ne change pas cet emplacement.
- Le champ générique ne change pas l'aspect ni la taille du contrôle placé à l'intérieur : seuls le libellé, l'aide, l'erreur et la marque relèvent de lui.
- Le groupe n'ajoute pas de réglage de taille : le réglage par bloc de la spec 001 suffit.
- Le récapitulatif suit le modèle des systèmes de design publics et le RGAA (critère 11.10, contrôle de saisie) : encadré en haut du formulaire, focus à l'envoi refusé, liens vers les champs, messages conservés à côté de chaque champ.
- Les noms des trois composants sont fixés au plan, avec le préfixe de la bibliothèque.
- Hors périmètre : la mention « Les champs marqués d'un astérisque sont obligatoires » en tête de formulaire, la validation entre plusieurs champs (confirmation de mot de passe), un moteur de règles de validation, et la révélation automatique d'une section repliée qui contient un champ en erreur.
