# Feature Specification: Page « Nouveautés »

**Feature Branch**: `012-page-nouveautes`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Une page « Nouveautés » dans la documentation, en français et en anglais, qui montre ce qui change à chaque version de Cristal à partir des journaux de modifications produits par les changesets, pour savoir quoi faire en mettant à jour la librairie dans une application."

## Contexte

Chaque modification d'un paquet publié s'accompagne d'un changeset (principe VII de la constitution). À chaque version, ces changesets alimentent trois journaux de modifications, un par paquet (`@cristal-ui/core`, `@cristal-ui/react`, `@cristal-ui/tokens`). Aujourd'hui :

- deux versions sont publiées, 0.1.0 et 0.1.1 ; les trois paquets partagent toujours le même numéro de version ;
- les trois journaux totalisent 112 entrées pour 54 changements distincts : 44 changements sont recopiés dans deux journaux et 7 dans les trois, et le journal React contient 53 lignes « Updated dependencies » qui n'apprennent rien au lecteur ;
- ces journaux ne sont lisibles que dans le dépôt ; la documentation n'en montre rien ;
- les 54 entrées publiées sont rédigées en anglais, alors que le changeset en attente (spec 001) est rédigé en français, comme le veut la constitution pour la documentation ; rien ne fixe la langue d'un changeset, et le README du dépôt ne parle pas des changesets ;
- certaines entrées d'une version mineure demandent une action à qui met à jour (en 0.1.0, `closeLabel` de la boîte de dialogue et du tiroir ne vaut plus un texte français par défaut), mais rien ne les distingue des simples ajouts.

Une équipe qui met à jour Cristal dans son application (par exemple Cristal Commerce) doit donc lire trois fichiers en anglais ou en français, en retirer les doublons, et deviner ce qui la concerne.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lire les nouveautés de chaque version (Priority: P1)

Un développeur ouvre la documentation et clique sur « Nouveautés ». Il voit les versions de la plus récente à la plus ancienne, chacune avec sa date, son type (majeure, mineure, correctif) et ses changements, une seule fois chacun, classés en « À faire en mettant à jour », « Nouveautés » et « Corrections ». La page existe en français et en anglais, et chaque changement s'y lit dans la langue de la page.

**Why this priority**: c'est le cœur de la demande ; sans elle, l'information reste enfouie dans trois fichiers du dépôt.

**Independent Test**: ouvrir la page dans les deux langues après une version : chaque changement de la version apparaît une fois, dans la bonne rubrique et dans la langue de la page.

**Acceptance Scenarios**:

1. **Given** une version publiée, **When** la documentation est mise en ligne, **Then** la page « Nouveautés » montre cette version en tête, avec sa date, son type et ses changements.
2. **Given** un changement qui touche plusieurs paquets, **When** la page s'affiche, **Then** il n'apparaît qu'une fois, avec les paquets concernés.
3. **Given** les lignes de simple mise à jour de dépendance interne, **When** la page s'affiche, **Then** elles ne sont pas montrées.
4. **Given** la page en anglais et la page en français, **When** on les compare, **Then** elles montrent les mêmes versions et les mêmes changements, chacun dans la langue de la page quand il existe dans cette langue.
5. **Given** un changement qui nomme un composant (`cr-select`), **When** la page s'affiche, **Then** le nom mène à la page de ce composant dans la même langue.

---

### User Story 2 - Savoir quoi faire en mettant à jour (Priority: P2)

Une développeuse utilise la version 0.1.0 dans son application et veut passer à la dernière. Elle indique sa version actuelle : la page lui montre d'un bloc tout ce qui change entre les deux, en commençant par les actions à faire dans son application, puis les nouveautés et les corrections.

**Why this priority**: c'est ce qui rend la page utile au moment de la mise à jour, mais l'US1 apporte déjà l'essentiel en lisant les versions une à une.

**Independent Test**: choisir 0.1.0 comme version de départ : la page rassemble les changements de toutes les versions suivantes, avec les actions à faire en tête.

**Acceptance Scenarios**:

1. **Given** une version de départ choisie, **When** la page se met à jour, **Then** elle ne montre que les changements des versions plus récentes, regroupés par rubrique.
2. **Given** un changement qui demande une action (rupture, valeur par défaut qui change, réglage retiré), **When** il fait partie de l'intervalle, **Then** il apparaît en tête, sous « À faire en mettant à jour », avec la consigne.
3. **Given** aucune action requise dans l'intervalle, **When** la page s'affiche, **Then** elle l'indique explicitement (« Aucune action requise »).
4. **Given** une version de départ, **When** la développeuse partage l'adresse de la page, **Then** la personne qui l'ouvre voit le même intervalle.

---

### User Story 3 - Des changesets dans les deux langues (Priority: P3)

Un mainteneur rédige le changeset de sa PR. Il veut savoir clairement dans quelle langue l'écrire, et que la CI lui signale un oubli avant la fusion, plutôt qu'une page « Nouveautés » à moitié traduite après la version.

**Why this priority**: c'est ce qui garde les versions futures complètes dans les deux langues ; la page de l'US1 fonctionne sans, avec un repli.

**Independent Test**: ouvrir une PR avec un changeset en une seule langue : la CI échoue en nommant le changeset et la langue manquante ; le compléter : elle repasse.

**Acceptance Scenarios**:

1. **Given** un changeset qui contient un texte français et un texte anglais, **When** la CI tourne, **Then** elle passe.
2. **Given** un changeset dans une seule langue, **When** la CI tourne, **Then** elle échoue en indiquant le fichier et la langue manquante.
3. **Given** un changeset qui demande une action à l'utilisateur, **When** il est rédigé, **Then** la consigne d'action est écrite dans les deux langues et se distingue du reste du texte.
4. **Given** le README du dépôt, **When** un mainteneur cherche la règle, **Then** il trouve le format d'un changeset bilingue avec un exemple.

---

### Edge Cases

- Une entrée publiée avant cette spec n'existe que dans une langue (les 54 entrées de 0.1.0 et 0.1.1 sont en anglais) : elle s'affiche dans sa langue d'origine sur l'autre page, avec la mention de cette langue ; elle n'est pas traduite après coup.
- Le changeset en attente de la spec 001, rédigé en français seulement : il est complété en anglais avant la version qui le publie.
- Une version ne contient que des corrections : les rubriques vides ne s'affichent pas.
- Une version majeure : elle est signalée comme telle et sa note de migration (principe VII) apparaît sous « À faire en mettant à jour ».
- Un changement mineur qui modifie un comportement par défaut : il est classé sous « À faire en mettant à jour » s'il porte une consigne, même si la version est mineure.
- Une version de départ inconnue, plus récente que la dernière ou mal saisie : la page affiche toutes les versions et l'indique.
- Les paquets publiés ensemble mais un seul touché par un changement : seul ce paquet est nommé.
- Une entrée longue avec du code ou une liste : la mise en forme (code, listes, liens) est conservée.
- Une PR qui ne modifie aucun paquet publié n'a pas de changeset : la vérification de langue ne s'applique pas.

## Requirements *(mandatory)*

### Functional Requirements

**Page « Nouveautés »**

- **FR-001**: La documentation DOIT avoir une page « Nouveautés » en français et « What's new » en anglais, atteignable depuis la navigation principale dans les deux langues.
- **FR-002**: La page DOIT être construite à partir des journaux de modifications des paquets publiés, à chaque mise en ligne de la documentation, sans recopie à la main.
- **FR-003**: La page DOIT lister les versions de la plus récente à la plus ancienne, avec pour chacune son numéro, sa date de publication et son type (majeure, mineure, correctif).
- **FR-004**: Un changement présent dans plusieurs journaux DOIT apparaître une seule fois, avec la liste des paquets concernés.
- **FR-005**: Les lignes de simple mise à jour de dépendance interne NE DOIVENT PAS apparaître.
- **FR-006**: Les changements d'une version DOIVENT être classés en trois rubriques, dans cet ordre : « À faire en mettant à jour », « Nouveautés », « Corrections » ; une rubrique vide ne s'affiche pas.
- **FR-007**: Un changement DOIT s'afficher dans la langue de la page quand il existe dans cette langue, sinon dans sa langue d'origine avec la mention de cette langue.
- **FR-008**: Un nom de composant cité dans un changement DOIT mener à la page de ce composant dans la langue de la page.
- **FR-009**: La mise en forme d'une entrée (code, listes, liens) DOIT être conservée.

**Mise à jour depuis une version**

- **FR-010**: La page DOIT permettre de choisir une version de départ et n'afficher alors que les changements des versions plus récentes, regroupés par rubrique, les actions à faire en tête.
- **FR-011**: Le choix de la version de départ DOIT se refléter dans l'adresse de la page, pour être partagé.
- **FR-012**: Quand l'intervalle choisi ne contient aucune action à faire, la page DOIT l'indiquer explicitement.
- **FR-013**: Le choix de version DOIT être utilisable au clavier et annoncé aux lecteurs d'écran, et la mise à jour de la liste DOIT être annoncée.

**Changesets bilingues**

- **FR-014**: Un changeset DOIT contenir un texte en français et un texte en anglais.
- **FR-015**: Un changeset DOIT pouvoir porter une consigne d'action pour la mise à jour, distincte du reste du texte, dans les deux langues ; un changeset de version majeure DOIT en porter une.
- **FR-016**: La CI DOIT échouer quand un changeset ne contient pas les deux langues, en nommant le fichier et la langue manquante.
- **FR-017**: Le README du dépôt DOIT décrire, pour les contributeurs, le format d'un changeset bilingue, avec un exemple.

### Key Entities

- **Version**: un numéro partagé par les trois paquets, une date, un type (majeure, mineure, correctif) et une liste de changements.
- **Changement**: un texte en français et en anglais (ou dans une seule langue pour les versions passées), les paquets concernés, une rubrique (action, nouveauté, correction) et une consigne d'action éventuelle.
- **Consigne d'action**: ce que l'application qui met à jour doit modifier ; toujours présente pour une rupture.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: La page montre les 2 versions publiées et leurs 54 changements distincts, sans doublon et sans ligne de mise à jour de dépendance, contre 112 entrées éparpillées dans trois fichiers aujourd'hui.
- **SC-002**: Pour une version publiée après cette spec, 100 % des changements s'affichent dans la langue de la page, en français comme en anglais.
- **SC-003**: Une développeuse qui passe de 0.1.0 à la dernière version trouve la liste complète des actions à faire en moins d'une minute, en une seule page.
- **SC-004**: Zéro changeset fusionné sans ses deux langues à partir de la livraison de l'US3.
- **SC-005**: La page apparaît en ligne au plus tard à la mise en ligne de la documentation qui suit la publication d'une version, sans geste manuel.
- **SC-006**: Zéro violation d'accessibilité détectée automatiquement sur la page, dans les deux langues et les deux thèmes.

## Assumptions

- **Langue des changesets (tranchée)** : chaque changeset contient les deux langues, le français d'abord puis l'anglais. Le journal de modifications de chaque paquet contient donc les deux textes ; la page n'affiche que celui de sa langue. Raison : la constitution veut la documentation en français et chaque page en deux langues (principe VI), le public npm lit l'anglais, et l'historique publié est en anglais alors que le changeset en attente est en français. Les autres options écartées : tout en anglais (contraire à la règle de rédaction en français), tout en français avec traduction au moment de la mise en ligne (traduction non relue, page anglaise incomplète).
- Les versions passées (0.1.0 et 0.1.1) ne sont pas traduites après coup ; elles s'affichent en anglais sur la page française, avec la mention de la langue.
- La rubrique d'un changement découle de son type de version (correctif → « Corrections », mineur → « Nouveautés », majeur → « À faire ») et, pour un changement mineur ou correctif, de la présence d'une consigne d'action.
- La date d'une version est celle de sa publication ; elle est prise dans l'historique du dépôt si le journal ne la contient pas.
- La page se range dans le groupe « Démarrer » / « Getting started » de la navigation, après les pages existantes ; l'anglais reste la langue par défaut de la documentation.
- Inscrire la règle des changesets bilingues dans la constitution (principe VII) relève d'une modification de la constitution, proposée à part.
- Aucune dépendance à une autre spec ; la spec 001 fournit le premier changeset à compléter en anglais.
- Hors périmètre : un flux d'abonnement (RSS) ou une notification de nouvelle version, les notes de version sur la plateforme d'hébergement du code, les changements non publiés (encore en attente de version), et la traduction des entrées passées.
