# Feature Specification: Sélecteur de date plus complet

**Feature Branch**: `019-selecteur-date-complet`

**Created**: 2026-12-22

**Status**: Draft

**Input**: User description: "Sélecteur de date plus complet : jours indisponibles (week-ends, jours fériés), deux mois côte à côte, date et heure dans un même champ. Un besoin courant pour une livraison ou un rendez-vous."

## Contexte

Cristal a trois champs temporels (spec 006) : le sélecteur de date, la plage de dates et le sélecteur d'heure. Une première et une dernière date possibles limitent le choix, mais trois besoins courants ne sont pas couverts, et la spec 006 les a laissés hors périmètre :

- **bloquer des jours au milieu de l'intervalle** : une boutique ne livre ni le week-end ni les jours fériés. Aujourd'hui, la personne choisit un dimanche, envoie le formulaire, et n'apprend qu'après que ce jour est impossible ;
- **choisir une date et une heure ensemble** : un rendez-vous demande deux champs sans lien, deux libellés et deux valeurs que l'application doit recoller et valider elle-même ;
- **voir deux mois à la fois** : une période à cheval sur deux mois oblige à changer de mois entre le premier et le dernier jour, sans jamais la voir en entier.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Bloquer les jours impossibles (Priority: P1)

Une cliente choisit sa date de livraison. La boutique ne livre ni le samedi, ni le dimanche, ni le 25 décembre. Elle voit ces jours barrés dans le calendrier, ne peut pas les choisir, et si elle tape l'un d'eux au clavier, un message le lui dit tout de suite.

**Why this priority**: c'est le besoin le plus courant des trois, et le seul qui évite une erreur découverte trop tard ; il est utile seul, dans les champs qui existent déjà.

**Independent Test**: un formulaire de livraison avec un sélecteur de date qui bloque les week-ends et deux jours fériés suffit à vérifier le calendrier, le clavier, la saisie, l'annonce et l'envoi bloqué.

**Acceptance Scenarios**:

1. **Given** un sélecteur de date qui bloque le samedi et le dimanche, **When** le calendrier s'ouvre sur n'importe quel mois, **Then** tous les samedis et dimanches sont barrés et un clic sur l'un d'eux ne change rien.
2. **Given** le même champ, qui bloque aussi le 25 décembre 2026, **When** la personne tape « 25/12/2026 » et quitte le champ, **Then** un message dit que cette date n'est pas disponible, dans la langue de la page, et l'envoi est bloqué.
3. **Given** le calendrier ouvert sur un vendredi, **When** la personne appuie sur la flèche droite, **Then** le focus va sur le samedi, le lecteur d'écran l'annonce comme indisponible, et Entrée ne le choisit pas.
4. **Given** une plage de dates qui bloque les week-ends, **When** la personne choisit le jeudi puis le mardi suivant, **Then** la période est acceptée ; un samedi ne peut être ni son début ni sa fin.
5. **Given** une plage dont un raccourci commence ou finit un jour bloqué, **When** le calendrier s'ouvre, **Then** ce raccourci est désactivé et annoncé comme indisponible, comme un raccourci hors de l'intervalle permis.
6. **Given** un champ sans jour bloqué, **When** la personne l'utilise, **Then** rien ne change par rapport à aujourd'hui.

---

### User Story 2 - Choisir une date et une heure ensemble (Priority: P2)

Un client prend rendez-vous « le mardi 12 janvier à 14 h 30 ». Il remplit un seul champ : il tape ou choisit le jour, puis tape ou choisit l'heure parmi les horaires proposés. Le formulaire envoie une seule valeur.

**Why this priority**: besoin fréquent (rendez-vous, retrait en magasin, publication programmée), mais deux champs séparés permettent déjà de s'en sortir.

**Independent Test**: un formulaire de rendez-vous avec un champ de date et heure, ouvert de 9 h à 19 h, suffit à vérifier la saisie, les choix, les bornes, les messages et la valeur envoyée.

**Acceptance Scenarios**:

1. **Given** un champ de date et heure sur une page en français, **When** la personne tape « 12/1/2027 » puis « 14h30 » et quitte le champ, **Then** il affiche « 12/01/2027 » et « 14:30 », et le formulaire envoie la seule valeur 2027-01-12T14:30.
2. **Given** la même page en anglais, **When** la personne tape « 1/12/2027 » puis « 2:30 pm », **Then** le champ affiche « 01/12/2027 » et « 2:30 PM », et le formulaire envoie la même valeur.
3. **Given** le champ vide, **When** la personne choisit un jour dans le calendrier puis une heure dans la liste, à la souris ou au clavier, **Then** les deux s'affichent et la valeur est complète.
4. **Given** un champ dont seule la date est remplie, **When** la personne le quitte ou envoie le formulaire, **Then** un message dit que l'heure manque et l'envoi est bloqué ; à l'envoi, le focus va sur l'heure. De même pour une heure sans date.
5. **Given** un premier moment possible fixé au 12 janvier à 14 h, **When** la personne choisit le 12 janvier, **Then** les horaires d'avant 14 h ne sont pas proposés ; pour le 13 janvier, ils le sont.
6. **Given** un champ ouvert de 9 h à 19 h qui bloque les dimanches, **When** la personne tape une heure à 20 h, ou un dimanche, **Then** un message dit ce qui ne va pas et l'envoi est bloqué.
7. **Given** un lecteur d'écran, **When** la personne parcourt le champ, **Then** chaque saisie est annoncée avec le libellé du champ et « date » ou « heure », puis le format attendu.

---

### User Story 3 - Voir deux mois côte à côte (Priority: P3)

Un gestionnaire choisit une période du 20 mars au 10 avril. Il veut voir mars et avril ensemble, cliquer le premier jour puis le dernier sans changer de mois, et vérifier la période d'un coup d'œil.

**Why this priority**: gain de confort, surtout pour les périodes ; tout se choisit déjà avec un seul mois.

**Independent Test**: une plage de dates réglée sur deux mois, ouverte sur un écran large puis sur un téléphone, suffit à vérifier l'affichage, la navigation et le repli.

**Acceptance Scenarios**:

1. **Given** une plage réglée sur deux mois et un écran large, **When** le calendrier s'ouvre sur mars, **Then** mars et avril s'affichent côte à côte, chacun avec son nom, et une seule paire de boutons change de mois.
2. **Given** les deux mois affichés, **When** la personne choisit le 20 mars puis le 10 avril, **Then** la période est mise en évidence dans les deux mois, et chaque jour n'apparaît qu'une fois.
3. **Given** le focus sur le 31 mars, **When** la personne appuie sur la flèche droite, **Then** le focus passe au 1er avril dans le second mois, sans que l'affichage bouge.
4. **Given** le focus sur le dernier jour du second mois, **When** la personne appuie sur la flèche droite, **Then** l'affichage avance d'un mois et le focus suit.
5. **Given** un écran trop étroit pour deux mois, **When** le calendrier s'ouvre, **Then** un seul mois s'affiche, sans défilement horizontal.
6. **Given** le sélecteur de date ou le champ de date et heure réglés sur deux mois, **When** le calendrier s'ouvre, **Then** il se comporte de la même façon.

---

### User Story 4 - Le même champ que les autres (Priority: P4)

Une développeuse place le champ de date et heure dans un formulaire compact, avec une aide, une erreur du serveur ou la lecture seule. Elle retrouve les réglages, les signaux et les zones stylables des autres champs, et une page de documentation dans sa langue.

**Why this priority**: indispensable pour livrer, mais découle des règles déjà posées par les specs 001, 002 et 008.

**Independent Test**: la page de démonstration des formulaires, complétée du nouveau champ dans chaque état et chaque taille, suffit.

**Acceptance Scenarios**:

1. **Given** le champ de date et heure, **When** on lui donne une taille, une aide, une erreur, la marque obligatoire, la lecture seule ou l'état désactivé, **Then** il se comporte comme les autres champs.
2. **Given** le champ dans un formulaire, **When** le formulaire est réinitialisé, ou restauré après un retour par l'historique, **Then** il suit les règles de la spec 002.
3. **Given** la documentation, **When** la développeuse cherche à bloquer les week-ends et les jours fériés, **Then** elle trouve un exemple prêt à copier, en français et en anglais.

---

### Edge Cases

- **Valeur posée par le code sur un jour bloqué** : le champ l'affiche telle quelle et devient invalide, avec le même message ; il ne la corrige jamais en silence. L'erreur s'affiche au même moment que les autres erreurs du champ.
- **Aujourd'hui est un jour bloqué** : le calendrier s'ouvre quand même sur aujourd'hui, annoncé comme indisponible ; les flèches mènent aux jours voisins.
- **Un jour n'a plus aucun horaire possible** (premier moment à 20 h un jour qui ferme à 19 h) : dans le champ de date et heure, ce jour est indisponible, comme un jour bloqué.
- **La personne passe d'une saisie à l'autre dans le même champ** (de « du » à « au », de la date à l'heure) : aucun message ne lui dit que la seconde manque tant qu'elle n'a pas quitté le champ. La plage actuelle l'affiche trop tôt ; elle est corrigée ici.
- **Tous les jours d'un mois sont bloqués** : le mois s'affiche entièrement barré, et la navigation continue de marcher.
- **La liste des jours bloqués change pendant que le calendrier est ouvert** : l'affichage et la validité se mettent à jour, sans perdre le focus ni la saisie.
- **Une date de la liste est mal écrite ou n'existe pas** (2026-02-31) : elle est ignorée, les autres comptent.
- **Première date possible au milieu du premier mois affiché, dernière au milieu du second** : les jours hors de l'intervalle sont barrés dans les deux mois, et les boutons de mois s'arrêtent aux bornes.
- **La période traverse des jours bloqués** : elle est acceptée ; ces jours restent barrés et visibles à l'intérieur de la période.
- **L'heure tapée n'est pas dans la liste** (14:10 avec des horaires toutes les 30 minutes) : elle est acceptée, comme dans le sélecteur d'heure.
- **La date change après le choix de l'heure et rend celle-ci impossible** : l'heure reste affichée, et un message dit les heures possibles ; elle n'est pas effacée en silence.
- **Changement d'heure (été, hiver)** : le champ porte l'heure affichée, sans fuseau ; une heure sautée par le changement d'heure est acceptée telle quelle.
- **Lecture de droite à gauche** : le premier des deux mois est à droite, et les flèches suivent le sens de lecture.
- **Préférence « réduire les animations »** : les mois changent sans glisser, comme aujourd'hui.
- **Petit écran tourné pendant que le calendrier est ouvert** : il passe de un à deux mois, ou l'inverse, sans se fermer et sans perdre le jour qui a le focus.

## Requirements *(mandatory)*

### Functional Requirements

**Jours indisponibles**

- **FR-001**: Le sélecteur de date, la plage de dates et le champ de date et heure DOIVENT accepter des jours indisponibles, donnés par jour de la semaine (chaque samedi, chaque dimanche), par date précise, ou les deux à la fois.
- **FR-002**: Un jour indisponible DOIT être barré dans le calendrier, sans reposer sur la couleur seule, et ne DOIT pouvoir être choisi ni à la souris, ni au toucher, ni au clavier.
- **FR-003**: Un jour indisponible à l'intérieur de l'intervalle permis DOIT rester atteignable avec les flèches, et DOIT être annoncé comme indisponible par les lecteurs d'écran.
- **FR-004**: Une date indisponible tapée au clavier, ou posée par le code, DOIT rendre le champ invalide et bloquer l'envoi, avec un message qui dit que cette date n'est pas disponible, dans la langue de la page. Ce message DOIT être distinct de celui des dates hors de l'intervalle.
- **FR-005**: Dans une plage, ni le début ni la fin ne DOIVENT pouvoir être un jour indisponible ; une période PEUT en contenir. Un raccourci dont le début ou la fin est indisponible DOIT être désactivé.
- **FR-006**: Changer les jours indisponibles après l'affichage DOIT mettre à jour le calendrier et la validité du champ, sans modifier la valeur.

**Date et heure**

- **FR-007**: La bibliothèque DOIT proposer un champ de date et heure : un seul libellé, une seule valeur envoyée, une saisie pour la date et une pour l'heure.
- **FR-008**: La valeur DOIT s'écrire AAAA-MM-JJTHH:MM, sur 24 heures et sans fuseau horaire, quelle que soit la langue ; elle est vide tant que la date ou l'heure manque ou n'est pas reconnue.
- **FR-009**: La date DOIT se taper et se choisir comme dans le sélecteur de date, et l'heure comme dans le sélecteur d'heure : mêmes formats selon la langue, même tolérance, mêmes touches.
- **FR-010**: Le développeur DOIT pouvoir fixer un premier et un dernier moment possibles (date et heure), des heures d'ouverture communes à tous les jours, et l'intervalle entre les horaires proposés. Seuls les horaires possibles pour la date choisie DOIVENT être proposés.
- **FR-011**: Une date sans heure, une heure sans date, une valeur hors bornes, un jour indisponible ou une valeur absente quand elle est obligatoire DOIT bloquer l'envoi avec un message qui dit quoi corriger ; à l'envoi, le focus DOIT aller sur la saisie en cause, jamais quand la personne quitte le champ.
- **FR-012**: Chaque saisie DOIT avoir un nom accessible qui combine le libellé du champ et « date » ou « heure ».
- **FR-013**: Le champ DOIT suivre les règles communes des champs : réglages et signaux (spec 001), réinitialisation et restauration (spec 002), zones et états stylables (spec 008), densité (spec 009) et lecture de droite à gauche (spec 010).

**Deux mois**

- **FR-014**: Le calendrier des trois champs DOIT pouvoir afficher deux mois consécutifs côte à côte, sur demande du développeur ; un seul mois reste l'affichage par défaut.
- **FR-015**: Avec deux mois, le clavier DOIT parcourir les jours comme une suite continue, un seul jour DOIT recevoir l'arrêt de tabulation, et chaque grille DOIT porter le nom de son mois.
- **FR-016**: Quand la largeur ne suffit pas, le calendrier DOIT afficher un seul mois, sans défilement horizontal, jusqu'à 320 pixels de large.

**Qualité**

- **FR-017**: Les textes nouveaux DOIVENT exister en français et en anglais ; la documentation DOIT présenter le nouveau champ et les nouveaux réglages dans les deux langues, avec un exemple pour les week-ends et un pour les jours fériés.
- **FR-018**: Les trois champs DOIVENT passer le contrôle d'accessibilité automatisé sans violation, calendrier et liste ouverts, avec des jours indisponibles et avec deux mois, dans les deux thèmes et les trois moteurs de navigateur de la spec 018.

### Key Entities

- **Jours indisponibles**: un ensemble de jours de la semaine et de dates précises ; ils s'ajoutent à la première et à la dernière date possibles.
- **Moment**: une date et une heure, à la minute, sans fuseau horaire.
- **Heures d'ouverture**: une première et une dernière heure possibles, les mêmes chaque jour ; elles s'ajoutent au premier et au dernier moment possibles.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Aucun chemin (souris, toucher, clavier, saisie, raccourci) ne permet d'envoyer un jour indisponible, dans 100 % des tests.
- **SC-002**: Bloquer tous les week-ends d'une année demande un seul réglage, sans lister de dates.
- **SC-003**: Une date et une heure se saisissent entièrement au clavier, sans ouvrir ni calendrier ni liste, dans les deux langues, et donnent une seule valeur.
- **SC-004**: Avec deux mois, une période à cheval sur deux mois voisins se choisit en deux clics une fois le calendrier ouvert, contre trois aujourd'hui.
- **SC-005**: Aucun défilement horizontal à 320 pixels de large, avec un ou deux mois demandés.
- **SC-006**: Zéro violation d'accessibilité détectée automatiquement sur les trois champs, dans les 2 thèmes et les 3 moteurs.
- **SC-007**: Aucune intégration existante ne casse : les tests actuels des trois champs temporels passent sans modification, et la version publiée est mineure.

## Assumptions

- **Jours fériés** : l'application fournit la liste des dates. Cristal n'en calcule aucune : elles changent selon le pays, la région et l'entreprise.
- **Plage et jours indisponibles** : une période peut contenir des jours bloqués, car un délai ou un congé traverse les week-ends. Interdire de les traverser, comme pour une réservation d'hôtel, est un autre besoin.
- **Date et heure** : deux saisies sous un seul libellé, comme le début et la fin de la plage, plutôt qu'une saisie unique. Chaque partie garde ainsi son format, son message et son panneau, déjà connus et testés. Le nom du champ et de ses réglages est fixé au plan.
- **Heures d'ouverture** : les mêmes pour tous les jours. Des horaires différents selon le jour, ou des créneaux déjà pris, sont hors périmètre.
- **Deux mois** : surtout utile à la plage, mais le calendrier est commun aux trois champs ; le réglage y est donc partout le même.
- **Apparence** : un jour indisponible a le même aspect qu'un jour hors de l'intervalle permis, déjà barré aujourd'hui. Seuls le clavier et l'annonce diffèrent.
- Le numéro de version, le poids des composants et le découpage des fichiers sont traités au plan.
- Dépendances : la spec 006 (champs temporels) est livrée ; la spec 018 (trois moteurs, erreurs affichées au relâchement) doit être fusionnée avant la livraison de celle-ci.
- **Hors périmètre** : le calcul des jours fériés, une raison affichée par jour bloqué (« Noël »), le chargement des disponibilités mois par mois, l'interdiction de traverser des jours bloqués, une durée minimale ou maximale de période, plus de deux mois, une plage de dates avec heures, les secondes, les fuseaux horaires, et un calendrier affiché en permanence dans la page.
