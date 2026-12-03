# Feature Specification: Plage de dates et sélecteur d'heure

**Feature Branch**: `006-plage-dates-heure`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Une sélection de plage de dates (du… au…, avec des raccourcis comme « 7 derniers jours ») et un sélecteur d'heure, qui reprennent le vocabulaire du sélecteur de date et suivent les réglages communs des champs de formulaire."

## Contexte

Cristal a un seul champ temporel, le sélecteur de date, et il ne gère qu'une date :

- on y tape la date dans le format de la langue de la page (JJ/MM/AAAA en français, MM/DD/YYYY en anglais, rappelé sous le libellé), avec des séparateurs libres, ou on la choisit dans un calendrier qui suit le motif Date Picker Dialog de l'APG ;
- la valeur, la première et la dernière date possibles s'écrivent au format ISO AAAA-MM-JJ, quelle que soit la langue ; les noms des mois et des jours viennent de la langue du composant, et la semaine commence le lundi en français, le dimanche en anglais ;
- une date impossible, hors de l'intervalle permis ou absente quand elle est obligatoire bloque l'envoi avec un message qui dit quoi corriger ;
- il suit tous les réglages communs de la spec 001 (taille, aide, erreur, obligatoire, lecture seule, signaux « modification en cours » et « valeur validée », zones stylables, contenu avant et après la valeur).

Aucun champ ne permet de choisir une période (« du 1er au 15 mars », « 7 derniers jours »), ni une heure : le champ texte ne propose pas de type heure. Une application comme Cristal Commerce (filtre des commandes, créneau de retrait) doit donc combiner deux sélecteurs de date sans lien entre eux, ou un champ texte libre pour l'heure, sans format ni validation.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Choisir une période (Priority: P1)

Un gestionnaire de Cristal Commerce filtre les commandes « du 1er au 15 mars ». Il tape les deux dates au clavier dans le format de sa langue, ou ouvre un calendrier où il choisit le premier jour puis le dernier ; les jours de la période sont mis en évidence, et le formulaire envoie la date de début et la date de fin.

**Why this priority**: c'est le besoin le plus courant des écrans de gestion (filtres, rapports, réservations) et le cœur du chantier ; les raccourcis s'ajoutent ensuite.

**Independent Test**: un formulaire de filtre avec une plage de dates, remplie une fois au clavier et une fois au calendrier, puis envoyée, suffit à vérifier la saisie, le calendrier, l'annonce et les valeurs envoyées.

**Acceptance Scenarios**:

1. **Given** une plage de dates sur une page en français, **When** la personne tape « 1/3/2025 » dans « Du » et « 15/03/2025 » dans « Au » puis quitte le champ, **Then** les dates s'affichent « 01/03/2025 » et « 15/03/2025 », et le formulaire envoie 2025-03-01 et 2025-03-15.
2. **Given** le calendrier ouvert, **When** la personne choisit le 1er mars puis le 15 mars, à la souris ou au clavier, **Then** le 1er et le 15 sont marqués comme début et fin, les jours entre eux comme compris dans la période, sans reposer sur la couleur seule, et le calendrier se ferme.
3. **Given** le premier jour choisi dans le calendrier, **When** la personne choisit un jour antérieur, **Then** les deux jours sont remis dans l'ordre : la période va du plus ancien au plus récent.
4. **Given** une plage avec une première et une dernière date possibles, **When** le calendrier s'ouvre, **Then** les jours hors de l'intervalle sont barrés et désactivés, comme dans le sélecteur de date.
5. **Given** une plage obligatoire dont seule la date de début est remplie, **When** la personne envoie le formulaire, **Then** l'envoi est bloqué et le message dit que la date de fin manque, dans la langue de la page.
6. **Given** une date de fin tapée avant la date de début, **When** la personne quitte le champ, **Then** un message indique que la fin doit suivre le début, et l'envoi est bloqué.
7. **Given** un lecteur d'écran, **When** la personne parcourt la plage, **Then** chaque saisie est annoncée avec le libellé du champ et « du » ou « au », puis le format attendu.

---

### User Story 2 - Des raccourcis de période (Priority: P2)

Le même gestionnaire veut choisir d'un geste « 7 derniers jours », « 30 derniers jours » ou « Ce mois-ci », et l'équipe veut ajouter ses propres raccourcis (« Soldes d'hiver »).

**Why this priority**: gain de temps important sur les filtres répétés, mais une période se choisit déjà sans eux.

**Independent Test**: une plage avec trois raccourcis prêts à l'emploi et un raccourci propre suffit à vérifier le choix, le calcul par rapport à aujourd'hui et l'annonce.

**Acceptance Scenarios**:

1. **Given** une plage qui propose « 7 derniers jours », **When** la personne choisit ce raccourci le 10 mars 2025, **Then** la période va du 4 au 10 mars 2025 inclus et le calendrier se ferme.
2. **Given** une plage avec un raccourci propre défini par un libellé et une période, **When** la personne le choisit, **Then** la période est celle du raccourci.
3. **Given** une période qui correspond à un raccourci, **When** la personne rouvre le calendrier, **Then** ce raccourci est marqué comme choisi, et annoncé comme tel.
4. **Given** un raccourci dont la période sort de l'intervalle permis, **When** le calendrier s'ouvre, **Then** le raccourci est désactivé et annoncé comme indisponible.
5. **Given** une page en anglais, **When** les raccourcis prêts à l'emploi s'affichent, **Then** leurs libellés sont en anglais.

---

### User Story 3 - Choisir une heure (Priority: P3)

Une cliente choisit un créneau de retrait en magasin « à 14 h 30 ». Elle tape l'heure dans le format de sa langue (« 14:30 » en français, « 2:30 PM » en anglais), ou la choisit dans une liste d'horaires proposés toutes les 30 minutes, entre l'ouverture et la fermeture du magasin.

**Why this priority**: besoin réel mais moins fréquent que la période ; il est indépendant et peut être livré seul.

**Independent Test**: un formulaire de réservation avec un sélecteur d'heure borné entre 9 h et 19 h suffit à vérifier la saisie, la liste, les bornes et la valeur envoyée.

**Acceptance Scenarios**:

1. **Given** un sélecteur d'heure sur une page en français, **When** la personne tape « 14h30 » puis quitte le champ, **Then** l'heure s'affiche « 14:30 » et le formulaire envoie 14:30.
2. **Given** une page en anglais, **When** la personne tape « 2:30 pm », **Then** l'heure s'affiche « 2:30 PM » et le formulaire envoie 14:30.
3. **Given** la liste des horaires ouverte, **When** la personne la parcourt avec les flèches et valide avec Entrée, **Then** l'heure choisie s'affiche dans le champ, la liste se ferme et le focus reste dans le champ.
4. **Given** une heure saisie, **When** la liste s'ouvre, **Then** l'horaire proposé le plus proche est mis en avant.
5. **Given** un sélecteur borné entre 9:00 et 19:00, **When** la personne tape « 20:00 » et quitte le champ, **Then** un message indique les bornes, et l'envoi est bloqué ; les horaires hors bornes ne sont pas proposés.
6. **Given** une heure impossible (« 25:10 »), **When** la personne quitte le champ, **Then** un message rappelle le format attendu.

---

### User Story 4 - Les mêmes réglages que les autres champs (Priority: P4)

Une développeuse place la plage de dates et le sélecteur d'heure dans un formulaire compact, avec une aide, une erreur serveur, la lecture seule sur une réservation validée, et les mêmes signaux et zones stylables que les 16 autres champs.

**Why this priority**: indispensable pour livrer, mais découle directement des règles de la spec 001 ; il se vérifie une fois les deux champs en place.

**Independent Test**: le formulaire de démonstration de la page « Formulaires », complété des deux nouveaux champs dans les états normal, aide, erreur, obligatoire, lecture seule et désactivé, et dans les trois tailles, suffit.

**Acceptance Scenarios**:

1. **Given** les deux champs, **When** on leur donne une taille, une aide, une erreur, la marque obligatoire, la lecture seule ou l'état désactivé, **Then** ils se comportent comme les 16 champs de la spec 001.
2. **Given** les deux champs, **When** la personne modifie puis valide une valeur, **Then** ils émettent « modification en cours » puis « valeur validée », avec la valeur au format ISO (deux dates pour la plage, une heure pour le sélecteur d'heure).
3. **Given** les deux champs dans un formulaire, **When** il est réinitialisé, ou restauré après un retour par l'historique, **Then** ils suivent les règles de la spec 002.

---

### Edge Cases

- Une période d'un seul jour (début et fin identiques) est valide.
- La personne ferme le calendrier après avoir choisi seulement le début : le début est gardé, la fin reste vide, et l'erreur « fin manquante » ne s'affiche qu'au départ du champ ou à l'envoi.
- La valeur posée par le code a une fin antérieure au début : le champ l'affiche telle quelle, avec le message d'ordre, sans la corriger en silence.
- « Ce mois-ci » le 31 du mois, « Mois dernier » en janvier : les périodes suivent le calendrier réel (fin de mois, changement d'année).
- Le fuseau horaire de la machine ne décale jamais un jour, comme dans le sélecteur de date.
- Heure : « 0:00 » et « 12:00 » sont lus sans ambiguïté en anglais (12:00 AM pour minuit, 12:00 PM pour midi).
- Une heure tapée qui n'est pas dans la liste (14:10 avec des horaires toutes les 30 minutes) est acceptée : la liste ne fait que proposer.
- La langue de la page change : les dates et l'heure s'affichent dans le nouveau format, la valeur ISO ne change pas.
- Petit écran : le calendrier et les raccourcis restent utilisables sans défilement horizontal, avec des cibles d'au moins 24 × 24 pixels.
- Préférence « réduire les animations » : calendrier et liste apparaissent sans glisser, comme dans le sélecteur de date.

## Requirements *(mandatory)*

### Functional Requirements

**Plage de dates**

- **FR-001**: La bibliothèque DOIT proposer une plage de dates qui porte une date de début et une date de fin, sous un seul libellé.
- **FR-002**: Chaque date DOIT pouvoir se taper au clavier dans le format de la langue de la page, avec des séparateurs libres, puis être remise au format en quittant la saisie, exactement comme dans le sélecteur de date ; le format attendu DOIT être rappelé sous le libellé.
- **FR-003**: Un calendrier DOIT permettre de choisir le début puis la fin, avec le clavier et les annonces du sélecteur de date, et marquer début, fin et jours compris dans la période sans reposer sur la couleur seule.
- **FR-004**: Deux jours choisis dans le calendrier DOIVENT former une période du plus ancien au plus récent.
- **FR-005**: La valeur, la première et la dernière date possibles DOIVENT s'écrire au format ISO AAAA-MM-JJ quelle que soit la langue ; le formulaire DOIT recevoir le début et la fin séparément, au format ISO.
- **FR-006**: Une date impossible, hors de l'intervalle permis, une fin antérieure au début, ou une date manquante dans une plage obligatoire DOIT bloquer l'envoi avec un message qui dit quoi corriger, dans la langue de la page.
- **FR-007**: Chaque saisie DOIT avoir un nom accessible qui combine le libellé du champ et « du » ou « au ».

**Raccourcis**

- **FR-008**: La plage DOIT pouvoir proposer des raccourcis prêts à l'emploi, calculés par rapport à aujourd'hui : « Aujourd'hui », « 7 derniers jours », « 30 derniers jours », « Ce mois-ci » et « Mois dernier », traduits en anglais.
- **FR-009**: Le développeur DOIT pouvoir ajouter ses propres raccourcis, chacun défini par un libellé et une période.
- **FR-010**: Choisir un raccourci DOIT remplir le début et la fin et fermer le calendrier ; le raccourci qui correspond à la période en cours DOIT être marqué et annoncé comme choisi ; un raccourci qui sort de l'intervalle permis DOIT être désactivé.

**Sélecteur d'heure**

- **FR-011**: La bibliothèque DOIT proposer un sélecteur d'heure dont la valeur, la première et la dernière heure possibles s'écrivent au format HH:MM sur 24 heures, quelle que soit la langue.
- **FR-012**: L'heure DOIT s'afficher et se taper dans le format de la langue de la page (24 heures en français, 12 heures avec AM et PM en anglais), avec une saisie tolérante (« 14h30 », « 1430 », « 2:30 pm ») remise au format en quittant le champ ; le format attendu DOIT être rappelé sous le libellé.
- **FR-013**: Une liste d'horaires proposés, à intervalle réglable (30 minutes par défaut) et limitée aux bornes, DOIT s'ouvrir depuis le champ et se parcourir au clavier selon le motif combobox de l'APG.
- **FR-014**: Une heure impossible ou hors bornes, ou absente quand elle est obligatoire, DOIT bloquer l'envoi avec un message qui dit quoi corriger, dans la langue de la page.

**Réglages communs et qualité**

- **FR-015**: Les deux champs DOIVENT accepter tous les réglages communs de la spec 001 (libellé, aide, erreur, obligatoire, désactivé, lecture seule, nom, valeur, taille), émettre les deux signaux, porter les zones stylables communes et accepter un contenu avant et après la valeur.
- **FR-016**: Les deux champs DOIVENT suivre les règles de réinitialisation et de restauration de la spec 002.
- **FR-017**: Chaque champ DOIT avoir sa page de documentation en français et en anglais, et la page « Formulaires » DOIT les compter parmi les champs qui partagent les réglages communs.
- **FR-018**: Les deux champs DOIVENT passer le contrôle d'accessibilité automatisé sans violation dans les états normal, aide, erreur, obligatoire, lecture seule et désactivé, calendrier ou liste ouverts, dans les deux thèmes.

### Key Entities

- **Période**: une date de début et une date de fin, au format ISO, du plus ancien au plus récent ; un seul jour est une période valide.
- **Raccourci de période**: un libellé et une période, prêt à l'emploi (calculé par rapport à aujourd'hui) ou défini par le développeur.
- **Heure**: heures et minutes sur 24 heures, sans date ni fuseau horaire.
- **Horaires proposés**: liste d'heures à intervalle régulier entre la première et la dernière heure possibles.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Les 18 champs de formulaire (les 16 de la spec 001 et les 2 nouveaux) acceptent les 9 réglages communs.
- **SC-002**: Une période et une heure se saisissent entièrement au clavier, sans ouvrir le calendrier ni la liste, dans 100 % des tests.
- **SC-003**: Choisir « 7 derniers jours » demande deux actions : ouvrir le calendrier, choisir le raccourci.
- **SC-004**: Toute date acceptée par le sélecteur de date est acceptée et affichée de la même façon par la plage, dans les deux langues, sur un même jeu de cas de test.
- **SC-005**: Zéro violation d'accessibilité détectée automatiquement sur les deux champs, dans les 6 états, calendrier ou liste ouverts, dans les 2 thèmes.
- **SC-006**: Aucune intégration existante ne casse : les tests actuels du sélecteur de date passent sans modification, et la version publiée est une version mineure.

## Assumptions

- Dépendances : la spec 001 (réglages communs, signaux, zones stylables) et la spec 002 (réinitialisation et restauration).
- La plage reprend le vocabulaire du sélecteur de date : valeur et bornes en ISO, format de saisie selon la langue, calendrier du motif Date Picker Dialog, mêmes touches, mêmes messages d'erreur complétés d'un message d'ordre et d'un message de date manquante.
- Le calendrier de la plage montre un mois à la fois, comme le sélecteur de date.
- Le début et la fin sont envoyés sous deux noms dérivés du nom du champ, comme les parties de la carte bancaire ; les noms exacts sont fixés au plan.
- Les raccourcis prêts à l'emploi ne s'affichent que si le développeur les demande ; « 7 derniers jours » inclut aujourd'hui.
- L'intervalle de 30 minutes par défaut couvre les créneaux et rendez-vous courants ; il ne fait que proposer, il ne bloque pas une heure tapée hors intervalle.
- La langue suit l'attribut `lang` du champ ou de la page, comme tous les composants : français ou anglais.
- Hors périmètre : deux mois côte à côte, une durée maximale de période, des jours non sélectionnables (week-ends, jours fériés), les secondes, les fuseaux horaires, un champ qui combine date et heure, et une plage d'heures.
