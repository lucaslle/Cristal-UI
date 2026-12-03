# Feature Specification: Notifications et confirmation appelables par code

**Feature Branch**: `003-notifications-par-code`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Afficher une notification depuis n'importe où dans le code en un seul appel, dans une zone annoncée aux lecteurs d'écran, avec durée, fermeture, empilement et action éventuelle, et demander une confirmation par code qui répond oui ou non, en complément de la confirmation en une ligne."

## Contexte

Cristal sait déjà afficher une notification et demander une confirmation, mais seulement en posant des composants dans la page :

- la zone de notifications n'a aucune propriété, aucun événement ni aucune méthode : c'est un conteneur fixé dans un coin, où la page insère elle-même un bandeau par message ;
- pour afficher « Modifications enregistrées » depuis un service, une fonction d'enregistrement ou la réponse d'un serveur, la page doit tenir une liste de messages dans son état, la passer à la zone, puis retirer chaque message à sa fermeture : c'est ce que fait la démonstration de la documentation (36 lignes pour trois boutons) ;
- le bandeau n'accepte pas de bouton d'action (« Annuler », « Voir le panier ») prévu pour la notification ;
- la confirmation en une ligne ne fonctionne qu'en entourant un bouton déjà présent, et la modale de confirmation de la documentation demande 32 lignes (état d'ouverture, deux boutons, fermeture) pour obtenir un simple oui ou non ;
- le paquet principal n'exporte aujourd'hui que des types : aucune fonction n'est appelable par code.

Les comportements accessibles du bandeau et de la modale existent et sont testés (zone annoncée créée avant le message, pause au survol et au focus, Échap, glissement, préfixe lu « Erreur : », focus piégé puis rendu). Il s'agit de les rendre accessibles en un appel, sans les réécrire.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Une notification en un appel (Priority: P1)

Un développeur de Cristal Commerce veut afficher « Article ajouté au panier » après la réponse du serveur, depuis la fonction qui appelle le serveur, loin de tout composant affiché. Il écrit un seul appel avec un titre, un message facultatif et un type (information, réussite, avertissement, erreur), sans état à tenir ni zone à poser dans la page.

**Why this priority**: c'est l'usage quotidien d'une application ; il remplace la liste de messages que chaque page tient aujourd'hui, et il suffit seul à livrer de la valeur.

**Independent Test**: une page sans zone de notifications, avec un bouton qui fait un appel, suffit à vérifier l'affichage, l'annonce, la fermeture automatique et l'empilement.

**Acceptance Scenarios**:

1. **Given** une page sans zone de notifications, **When** le code fait un appel avec un titre et le type « réussite », **Then** une notification apparaît dans le coin, avec l'icône et le préfixe lu du type, et un lecteur d'écran l'annonce sans que le focus bouge.
2. **Given** une notification d'information, de réussite ou d'avertissement sans durée précisée, **When** 5 secondes passent sans survol ni focus, **Then** elle se ferme seule.
3. **Given** une notification d'erreur sans durée précisée, **When** le temps passe, **Then** elle reste jusqu'à ce que la personne la ferme.
4. **Given** une notification affichée, **When** la personne la ferme (bouton Fermer, Échap avec le focus dedans, glissement), **Then** elle disparaît et la suivante prend sa place.
5. **Given** cinq appels rapprochés, **When** ils s'affichent, **Then** trois notifications au plus sont visibles, la plus récente en bas ; les autres attendent leur tour.
6. **Given** une page qui contient déjà une zone de notifications posée à la main, **When** le code fait un appel, **Then** la notification arrive dans cette zone, à côté des bandeaux que la page y a placés.

---

### User Story 2 - Une confirmation qui répond oui ou non (Priority: P2)

Une développeuse doit demander « Vider le panier ? » avant d'appeler le serveur, dans une fonction qui n'a pas de bouton à entourer (raccourci clavier, action d'un menu, fin d'un glisser-déposer). Elle veut écrire un seul appel qui pose la question dans une modale et attendre la réponse : oui si la personne confirme, non dans tous les autres cas.

**Why this priority**: c'est le second besoin le plus fréquent, et aujourd'hui le plus long à écrire ; il complète la confirmation en une ligne, qui reste le bon choix quand un bouton est déjà là.

**Independent Test**: un raccourci clavier qui demande la confirmation et affiche la réponse reçue suffit à vérifier la modale, le focus, le clavier et les deux réponses.

**Acceptance Scenarios**:

1. **Given** un appel de confirmation avec la question « Vider le panier ? », une explication et le libellé « Vider », **When** il est fait, **Then** une modale s'ouvre, annoncée comme une demande de confirmation avec la question pour nom et l'explication pour description, et le focus va sur Annuler.
2. **Given** la modale ouverte, **When** la personne choisit « Vider », **Then** la modale se ferme, la réponse est « oui », et le focus revient où il était avant l'appel.
3. **Given** la modale ouverte, **When** la personne choisit Annuler, appuie sur Échap ou clique à côté de la fenêtre, **Then** la réponse est « non » et le focus revient où il était.
4. **Given** aucun libellé précisé, **When** la modale s'ouvre, **Then** les boutons portent « Confirmer » et « Annuler » dans la langue de la page.
5. **Given** une confirmation déjà ouverte, **When** le code en demande une seconde, **Then** la seconde s'ouvre seulement après la réponse à la première.

---

### User Story 3 - Une action dans la notification (Priority: P3)

Après la suppression d'une adresse, un développeur affiche « Adresse supprimée » avec un bouton « Annuler » qui la rétablit, ou « Article ajouté » avec « Voir le panier ». La personne qui navigue au clavier ou avec un lecteur d'écran doit pouvoir atteindre l'action avant que la notification disparaisse.

**Why this priority**: utile pour l'annulation d'une action, mais un contournement existe (un lien ailleurs dans la page) ; l'action pose aussi des contraintes d'accessibilité propres.

**Independent Test**: une notification avec action, déclenchée puis atteinte au clavier, suffit à vérifier l'action, la fermeture et la durée.

**Acceptance Scenarios**:

1. **Given** une notification avec une action « Annuler », **When** la personne active l'action à la souris ou au clavier, **Then** ce que le code a prévu s'exécute et la notification se ferme.
2. **Given** une notification avec action et sans durée précisée, **When** le temps passe, **Then** elle reste jusqu'à ce que la personne agisse ou la ferme.
3. **Given** une notification avec action, **When** un lecteur d'écran l'annonce, **Then** l'annonce indique qu'une action est disponible.

---

### User Story 4 - Fermer une notification par code (Priority: P4)

Un développeur affiche « Envoi en cours… » sans durée, puis veut la fermer quand le serveur répond et afficher le résultat ; il veut aussi savoir quand une notification s'est fermée, et pourquoi (temps écoulé, fermeture par la personne, action).

**Why this priority**: complète l'appel de base pour les traitements longs ; rare mais impossible à faire proprement sans lui.

**Independent Test**: une notification ouverte puis fermée par le code suffit à vérifier la fermeture et le signal de fin.

**Acceptance Scenarios**:

1. **Given** une notification affichée, **When** le code demande sa fermeture, **Then** elle part comme si la personne l'avait fermée.
2. **Given** une notification, **When** elle se ferme pour une raison quelconque, **Then** le code est prévenu une seule fois, avec la raison.

---

### Edge Cases

- Le message contient des balises ou du code : il s'affiche tel quel, comme du texte, sans jamais être interprété.
- L'appel est fait pendant le rendu côté serveur : il n'a aucun effet et ne provoque pas d'erreur.
- L'appel est fait avant que les composants soient prêts dans le navigateur : la notification s'affiche dès qu'ils le sont, sans être perdue.
- Une modale est ouverte quand une notification arrive : la notification reste visible et annoncée au-dessus de la page inerte.
- La personne a demandé à réduire les animations : notifications et confirmation apparaissent et disparaissent sans glisser, comme le bandeau et la modale aujourd'hui.
- Page en anglais : préfixes lus, Fermer, Confirmer et Annuler sont en anglais.
- Deux notifications identiques sont demandées coup sur coup : les deux s'affichent ; éviter le doublon reste le choix de la page.
- L'élément qui avait le focus avant la confirmation a disparu pendant la question : le focus va au début du contenu principal de la page plutôt que d'être perdu.
- Une notification en attente de son tour est fermée par le code : elle ne s'affiche jamais, et le code est prévenu.

## Requirements *(mandatory)*

### Functional Requirements

**Notification par code**

- **FR-001**: La bibliothèque DOIT permettre d'afficher une notification en un seul appel, depuis n'importe quel code de la page, sans composant à poser ni état à tenir.
- **FR-002**: Une notification DOIT accepter un titre, un message facultatif, un type (information, réussite, avertissement, erreur), une durée et une action facultative ; seul le titre ou le message est obligatoire.
- **FR-003**: La notification DOIT avoir l'aspect et le comportement accessible d'un bandeau placé dans la zone de notifications : icône et préfixe lu selon le type, annonce polie pour information, réussite et avertissement, immédiate pour une erreur, pas de prise de focus, bouton Fermer, Échap, glissement, pause au survol et au focus, barre du temps restant.
- **FR-004**: Sans durée précisée, une notification DOIT se fermer seule après 5 secondes, sauf une erreur ou une notification avec action, qui restent jusqu'à leur fermeture par la personne.
- **FR-005**: La zone de notifications DOIT être créée au premier appel si la page n'en a pas, et réutilisée si elle en a une ; elle DOIT exister vide avant la première annonce.
- **FR-006**: Trois notifications au plus DOIVENT être visibles en même temps, la plus récente en bas ; les suivantes DOIVENT s'afficher dans l'ordre des appels à mesure que des places se libèrent.
- **FR-007**: Le texte d'une notification DOIT être affiché comme du texte, jamais interprété comme du contenu de page.
- **FR-008**: Chaque appel DOIT permettre de fermer la notification par code et de savoir quand et pourquoi elle s'est fermée (temps écoulé, personne, action, code).

**Action**

- **FR-009**: Une action DOIT être un bouton nommé par son libellé, atteignable au clavier, qui exécute ce que le code a prévu puis ferme la notification.
- **FR-010**: Une notification avec action DOIT l'indiquer aux lecteurs d'écran au moment de l'annonce.

**Confirmation par code**

- **FR-011**: La bibliothèque DOIT permettre de demander une confirmation en un seul appel, qui répond « oui » quand la personne confirme et « non » dans tous les autres cas.
- **FR-012**: La confirmation DOIT accepter une question, une explication facultative, le libellé du bouton qui confirme et celui du bouton qui annule ; par défaut « Confirmer » et « Annuler », dans la langue de la page.
- **FR-013**: La confirmation DOIT s'ouvrir dans une modale annoncée comme une demande de confirmation, avec la question pour nom et l'explication pour description, et reprendre les garanties de la modale actuelle (focus piégé, page inerte, défilement bloqué, Échap).
- **FR-014**: Le focus DOIT aller sur le bouton qui annule à l'ouverture, et revenir à l'élément qui l'avait avant l'appel à la fermeture.
- **FR-015**: Une seule confirmation DOIT être ouverte à la fois ; les demandes suivantes DOIVENT attendre leur tour.

**Compatibilité et qualité**

- **FR-016**: La zone de notifications, le bandeau et la confirmation en une ligne DOIVENT continuer à fonctionner comme aujourd'hui quand on les pose à la main.
- **FR-017**: Les deux appels DOIVENT être utilisables sans framework, dans React et dans Next.js, sans composant fournisseur à placer dans l'application, et sans effet pendant le rendu côté serveur.
- **FR-018**: La documentation DOIT présenter les deux appels en français et en anglais, avec démonstrations, et dire quand préférer la confirmation en une ligne, la confirmation par code ou une modale complète.
- **FR-019**: Notifications (1 et 3 à la fois, avec et sans action) et confirmation ouverte DOIVENT passer le contrôle d'accessibilité automatisé sans violation, dans les deux thèmes.

### Key Entities

- **Notification**: message temporaire dans la zone de notifications ; titre, message, type, durée, action facultative ; se ferme pour une raison (temps écoulé, personne, action, code).
- **Action de notification**: un libellé et ce qui se passe quand on l'active ; une seule par notification.
- **Zone de notifications**: l'endroit unique, fixé dans un coin, où les notifications s'empilent ; trois visibles au plus, les autres en attente.
- **Demande de confirmation**: question, explication, libellés des deux boutons ; sa réponse est oui ou non.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Afficher une notification depuis du code qui n'est pas un composant demande une seule ligne ; aujourd'hui il faut un état, une zone posée dans la page et un retrait à chaque fermeture.
- **SC-002**: Obtenir un oui ou un non demande une seule ligne ; la modale de confirmation de la documentation en compte 32 aujourd'hui.
- **SC-003**: Dans 100 % des tests, chaque notification est annoncée par une zone qui existait avant elle, et le focus ne bouge pas à son arrivée.
- **SC-004**: Zéro violation d'accessibilité détectée automatiquement, dans les 4 types, avec 1 et 3 notifications à la fois, et avec la confirmation ouverte, dans les 2 thèmes.
- **SC-005**: Dans 100 % des fermetures de la confirmation, le focus revient à l'élément qui l'avait avant l'appel.
- **SC-006**: Aucune intégration existante ne casse : les tests actuels du bandeau, de la zone de notifications, de la modale et de la confirmation en une ligne passent sans modification, et la version publiée est une version mineure.

## Assumptions

- Aucune spec préalable n'est requise ; la spec s'appuie sur le bandeau, la zone de notifications, la modale et la confirmation en une ligne existants, dont elle reprend l'aspect et les garanties d'accessibilité.
- « Toast » est le nom de travail de l'appel de notification, comme dans la demande ; les noms définitifs des deux appels sont fixés au plan, en évitant tout nom qui masquerait une fonction du navigateur.
- La durée par défaut de 5 secondes est celle du bandeau en notification ; garder les erreurs et les notifications avec action jusqu'à leur fermeture suit la recommandation déjà écrite dans la documentation et le critère WCAG 2.2.1 (temps suffisant).
- Trois notifications visibles au plus évitent de couvrir l'écran sur mobile ; c'est un choix de départ, ajustable au plan sans changer le reste.
- La zone reste en bas à droite, comme aujourd'hui ; aucune autre position n'est ajoutée.
- La confirmation par code reprend l'aspect de la modale existante ; le bouton qui confirme garde l'aspect du bouton principal.
- Hors périmètre : une notification qui suit une promesse (« en cours », puis « réussi » ou « échec »), la mise à jour du contenu d'une notification affichée, une saisie dans la confirmation (taper le nom pour confirmer), et l'historique des notifications passées.
