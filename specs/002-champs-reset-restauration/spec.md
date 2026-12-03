# Feature Specification: Réinitialisation et restauration des champs

**Feature Branch**: `002-champs-reset-restauration`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Corriger la réinitialisation et la restauration des champs de formulaire : la recherche ne se vide pas quand on réinitialise le formulaire, et aucun champ ne retrouve sa valeur quand on revient sur la page avec « Précédent » ou qu'on restaure l'onglet, alors qu'un champ natif le fait."

## Contexte

La constitution (principe II) et la documentation promettent que les 16 champs de formulaire de la spec 001 se comportent comme des champs natifs : valeur envoyée, validation et réinitialisation. Le code montre trois écarts.

- **La recherche ne se réinitialise pas.** 15 champs sur 16 reviennent à leur valeur de départ quand on réinitialise le formulaire ; la recherche garde le texte saisi et son état « touché ». C'est aussi le seul des 16 champs qui ne se désactive pas quand le groupe de champs qui le contient est désactivé.
- **Aucun champ n'est restauré.** Quand le navigateur recharge une page depuis l'historique (« Précédent », onglet rouvert, session restaurée), un champ natif retrouve la valeur que la personne avait saisie. Aucun des 16 champs ne le fait : la personne retrouve un formulaire vide ou revenu à ses valeurs de départ.
- **La valeur de départ dépend du champ.** 9 champs retiennent la valeur qu'ils avaient juste avant la première modification faite par la personne, puis ne la changent plus ; 3 champs (boutons radio, contrôle segmenté, quantité) retiennent la valeur qu'ils avaient à l'affichage, si bien qu'une valeur chargée ensuite par la page est perdue à la réinitialisation ; le code à usage unique revient toujours à vide, même s'il avait une valeur au départ. Seuls la carte bancaire et le dépôt de fichiers, qui n'ont pas de valeur de départ, reviennent à vide à juste titre.
- **Des traces de la saisie restent après la réinitialisation.** Par exemple, le champ texte garde l'indication « Complété pour vous » d'une suggestion acceptée, alors que la valeur suggérée a disparu.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - La recherche se réinitialise comme les autres champs (Priority: P1)

Un développeur construit un panneau de filtres : une recherche, une liste déroulante et des cases à cocher, avec un bouton « Effacer les filtres » qui réinitialise le formulaire. Aujourd'hui tous les filtres reviennent à leur valeur de départ sauf la recherche, qui garde le texte saisi ; la liste filtrée ne correspond plus à ce qui est affiché. Il veut aussi pouvoir désactiver tout le panneau d'un coup pendant un chargement.

**Why this priority**: c'est le seul champ qui ne tient pas la promesse de réinitialisation, et le défaut est visible dès le premier usage d'un bouton « Effacer ». La correction est petite et indépendante du reste.

**Independent Test**: un formulaire qui contient une recherche avec un texte de départ, une saisie, puis une réinitialisation, suffit à vérifier la valeur affichée, la valeur envoyée et l'absence d'erreur.

**Acceptance Scenarios**:

1. **Given** une recherche vide dans un formulaire, **When** la personne tape « chaussures » puis réinitialise le formulaire, **Then** le champ est vide, la valeur envoyée est vide et le texte indicatif réapparaît.
2. **Given** une recherche qui affichait « sacs » au départ, **When** la personne la modifie puis réinitialise le formulaire, **Then** le champ affiche de nouveau « sacs ».
3. **Given** une recherche obligatoire dont l'erreur « obligatoire » est affichée après un envoi refusé, **When** le formulaire est réinitialisé, **Then** l'erreur disparaît jusqu'à la prochaine interaction ou au prochain envoi.
4. **Given** une recherche placée dans un groupe de champs, **When** le groupe est désactivé, **Then** la recherche n'est plus atteignable au clavier, n'est plus modifiable et sa valeur n'est pas envoyée, comme les 15 autres champs.

---

### User Story 2 - Retrouver sa saisie après « Précédent » (Priority: P2)

Une cliente de Cristal Commerce remplit l'adresse de livraison (champs texte, liste des pays, date de livraison, quantité, case « adresse de facturation identique »), passe à l'étape suivante, puis revient avec le bouton « Précédent » du navigateur pour corriger une faute. Avec des champs natifs, elle retrouverait sa saisie ; avec les champs Cristal, tout est à refaire.

**Why this priority**: c'est la perte de données la plus coûteuse pour la personne qui remplit le formulaire, et elle touche les 16 champs. Elle vient après la recherche parce qu'elle demande plus de travail et de tests.

**Independent Test**: une page avec les 16 champs remplis, une navigation vers une autre page puis un retour qui recharge la page depuis l'historique, suffit à vérifier quels champs retrouvent leur valeur.

**Acceptance Scenarios**:

1. **Given** un formulaire rempli par la personne, **When** elle quitte la page puis y revient par l'historique et que le navigateur recharge la page, **Then** chaque champ restaurable affiche la valeur qu'elle avait saisie, et c'est cette valeur qui est envoyée.
2. **Given** un onglet fermé puis rouvert depuis l'historique du navigateur, **When** la page se recharge, **Then** les champs restaurables retrouvent leur valeur, comme les champs natifs de la même page.
3. **Given** une carte bancaire, un code à usage unique, un champ de mot de passe ou un dépôt de fichiers remplis, **When** la page est restaurée, **Then** ils reviennent vides : ces données ne sont jamais restaurées.
4. **Given** un champ restauré, **When** la personne réinitialise le formulaire, **Then** le champ revient à sa valeur de départ, pas à la valeur restaurée.
5. **Given** un champ restauré dont la valeur est invalide, **When** la page s'affiche, **Then** aucune erreur n'est montrée avant que la personne interagisse avec le champ ou envoie le formulaire.

---

### User Story 3 - Une réinitialisation propre sur tous les champs (Priority: P3)

Une développeuse charge une fiche client après l'affichage de la page, puis laisse la personne la modifier. Le bouton « Annuler les modifications » réinitialise le formulaire : chaque champ doit revenir à la valeur chargée, sans erreur ni message restés de la saisie précédente, quel que soit le type de champ.

**Why this priority**: les écarts entre champs ne se voient que dans certains parcours (valeur chargée après l'affichage, code à usage unique prérempli, suggestion acceptée), mais ils rendent la réinitialisation imprévisible.

**Independent Test**: une page qui donne une valeur aux 16 champs après leur affichage, une modification de chaque champ, puis une réinitialisation, suffit à vérifier valeurs, erreurs et messages.

**Acceptance Scenarios**:

1. **Given** un champ dont la page a posé la valeur après l'affichage, **When** la personne le modifie puis réinitialise le formulaire, **Then** le champ revient à la valeur posée par la page, quel que soit son type.
2. **Given** un code à usage unique prérempli, **When** la personne le modifie puis réinitialise le formulaire, **Then** il revient au code prérempli.
3. **Given** un champ touché qui affiche une erreur de validation automatique, **When** le formulaire est réinitialisé, **Then** l'erreur disparaît et le champ n'est plus considéré comme touché.
4. **Given** un champ texte qui affiche « Complété pour vous » après une suggestion acceptée, **When** le formulaire est réinitialisé, **Then** l'indication disparaît.
5. **Given** un champ réinitialisé, **When** la réinitialisation a lieu, **Then** aucun signal « modification en cours » ni « valeur validée » n'est émis, comme pour un champ natif.

---

### Edge Cases

- Un message d'erreur donné par le code (erreur serveur) reste affiché après la réinitialisation : il appartient à la page, qui le retire quand elle veut, comme un message de validité personnalisé natif.
- Le contrôle segmenté utilisé en onglets ne porte pas de valeur de formulaire : il n'est ni réinitialisé ni restauré.
- La page pose une valeur par le code juste après la restauration (état gardé par l'application) : la valeur posée par la page l'emporte, comme pour un champ natif piloté par l'application.
- Une valeur restaurée ne correspond plus à aucun choix possible (option retirée de la liste, date hors de l'intervalle permis) : le champ l'ignore pour une liste, ou l'affiche avec l'erreur habituelle au premier contact pour une date.
- Le texte d'une étiquette en cours de saisie, pas encore ajoutée, ne survit pas à une réinitialisation.
- Une navigation interne à une application d'une seule page ne recharge pas la page : la restauration du navigateur ne s'applique pas, c'est à l'application de garder son état.
- Langue de la page différente au retour : la date restaurée s'affiche dans le format de la langue courante.
- Un champ désactivé au moment de la restauration retrouve tout de même sa valeur, comme un champ natif.

## Requirements *(mandatory)*

### Functional Requirements

**Réinitialisation**

- **FR-001**: Chacun des 16 champs DOIT revenir à sa valeur de départ quand son formulaire est réinitialisé, y compris la recherche.
- **FR-002**: La valeur de départ d'un champ DOIT être la dernière valeur posée par la page (au chargement ou plus tard, par le code), jamais une valeur saisie par la personne ; cette règle DOIT être la même sur les 16 champs.
- **FR-003**: Un champ sans valeur de départ (carte bancaire, dépôt de fichiers, ou tout champ laissé vide par la page) DOIT revenir à vide.
- **FR-004**: La réinitialisation DOIT effacer l'état « touché », les erreurs de validation automatique et toute indication temporaire liée à la saisie précédente (suggestion acceptée, annonce en attente, texte en cours de saisie).
- **FR-005**: La réinitialisation NE DOIT émettre aucun signal « modification en cours » ni « valeur validée ».
- **FR-006**: Un message d'erreur donné par le code NE DOIT PAS être effacé par la réinitialisation.

**Groupe désactivé**

- **FR-007**: La recherche DOIT se désactiver quand le groupe de champs qui la contient est désactivé, et se réactiver avec lui, comme les 15 autres champs.

**Restauration**

- **FR-008**: Quand le navigateur restaure une page (retour par l'historique avec rechargement, onglet rouvert, session restaurée), chaque champ restaurable DOIT retrouver la valeur que la personne avait, et l'envoyer avec le formulaire.
- **FR-009**: Sont restaurables : champ texte (sauf mot de passe), zone de texte, liste déroulante (choix simple ou multiple), case à cocher, interrupteur, boutons radio, contrôle segmenté, curseur, notation, quantité, sélecteur de date, étiquettes et recherche.
- **FR-010**: La carte bancaire, le code à usage unique, le champ texte en mode mot de passe et le dépôt de fichiers NE DOIVENT JAMAIS être restaurés.
- **FR-011**: La restauration NE DOIT PAS changer la valeur de départ, NE DOIT PAS rendre le champ « touché » et NE DOIT émettre aucun signal.
- **FR-012**: Une valeur restaurée DOIT s'afficher dans le format de la langue courante du champ.

**Qualité**

- **FR-013**: Les tests de bout en bout DOIVENT couvrir, pour les 16 champs, la réinitialisation après une valeur posée par la page et, pour les champs restaurables, la restauration après un retour qui recharge la page.
- **FR-014**: La documentation (page « Formulaires », en français et en anglais) DOIT décrire la valeur de départ, la réinitialisation et la restauration, avec la liste des champs jamais restaurés et la raison.

### Key Entities

- **Valeur de départ**: dernière valeur posée par la page ; c'est vers elle que la réinitialisation ramène le champ.
- **Valeur restaurée**: valeur que la personne avait saisie, rendue par le navigateur au rechargement de la page depuis l'historique ; elle remplace la valeur affichée mais pas la valeur de départ.
- **Champ sensible**: champ dont la valeur n'est jamais restaurée (carte bancaire, code à usage unique, mot de passe, fichiers).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 16 champs sur 16 reviennent à leur valeur de départ à la réinitialisation ; aujourd'hui 15.
- **SC-002**: 16 champs sur 16 se désactivent avec leur groupe ; aujourd'hui 15.
- **SC-003**: 13 champs sur 13 restaurables retrouvent la valeur saisie après un retour qui recharge la page ; aujourd'hui aucun.
- **SC-004**: 0 donnée sensible restaurée : les 4 cas exclus reviennent vides dans 100 % des tests.
- **SC-005**: Après une valeur posée par la page puis une modification, une réinitialisation donne le même résultat sur les 16 champs : la valeur posée par la page, sans erreur ni message restant.
- **SC-006**: Aucune intégration existante ne casse : tous les tests actuels passent sans modification, et la version publiée est un correctif.

## Assumptions

- Dépendance : la spec 001 (les 16 champs et leurs réglages communs) ; ses noms de signaux et d'états servent de vocabulaire ici.
- « Dernière valeur posée par la page » remplace les deux règles actuelles. Elle garde le bon côté de la règle suivie par 9 champs (une valeur chargée après l'affichage est retenue) et corrige son défaut : une fiche rechargée par le code devient la nouvelle valeur de départ. Une valeur posée par le code identique à la valeur affichée ne compte pas comme nouvelle valeur de départ.
- Les données sensibles sont exclues de la restauration par choix de sécurité, comme le font les navigateurs pour les mots de passe et les champs marqués comme non mémorisables ; les fichiers sont exclus parce qu'ils doivent être choisis de nouveau par la personne.
- La recherche est restaurée bien qu'elle désactive les suggestions du navigateur : retrouver sa recherche en revenant sur une page de résultats est l'usage attendu.
- Le retour instantané par le cache de pages du navigateur garde déjà la page entière en mémoire et n'est pas concerné ; seule la restauration avec rechargement l'est.
- Hors périmètre : le remplissage automatique du navigateur dans les champs Cristal, la conservation d'un brouillon de formulaire par l'application, et les boutons, qui ne portent pas de valeur restaurable.
