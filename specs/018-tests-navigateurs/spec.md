# Feature Specification: Tests sur Firefox et Safari

**Feature Branch**: `018-tests-navigateurs`

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: "Tests Firefox et WebKit (Safari) : faire tourner les suites e2e et axe existantes sur Firefox et WebKit en CI."

## Contexte

Cristal compte 86 composants, environ 960 tests de bout en bout et une trentaine de fichiers d'audits d'accessibilité. Tous tournent dans un seul navigateur, Chromium : la CI n'installe que lui. Pourtant :

- **la documentation promet Firefox et Safari** : la page « Lecture de droite à gauche » annonce Firefox 49 et Safari 16.4, la page « Thème » annonce Firefox 126 et Safari 17.4 pour les états stylables, et la cible de compilation vise Safari 16. Rien de tout cela n'est vérifié ;
- **sept specs finissent sur « seul Chromium est testé »** (002, 004, 005, 006, 010, 014, 017) ;
- **certains comportements ont été réglés sur Chromium** :
  - le focus dans un dialogue modal (005) ;
  - l'icône collée au dernier mot d'un lien (014) ;
  - la restauration des champs avec « Précédent » (002), qui dépend de la façon dont le navigateur garde la page ;
  - la sélection dans l'éditeur de texte riche (017), dont l'essai dans Firefox et Safari (T037) n'a pas été fait.
- **une partie des utilisateurs n'est pas couverte** : sur iPhone et iPad, tous les navigateurs utilisent le moteur de Safari. Une application Cristal ouverte sur un téléphone Apple tourne donc dans un moteur jamais testé.

Les captures d'écran (spec 011) restent dans Chromium : le rendu des polices diffère d'un moteur à l'autre, et ce n'est pas l'objet de cette spec.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - La CI teste les trois moteurs (Priority: P1)

Un mainteneur ouvre une PR. Il veut que la CI fasse tourner les tests de bout en bout et d'accessibilité dans Chromium, Firefox et le moteur de Safari, et qu'elle bloque la PR si un seul de ces moteurs échoue, comme elle le fait aujourd'hui pour Chromium.

**Why this priority**: sans exécution sur les trois moteurs, aucun écart n'est visible ; c'est le socle de tout le reste.

**Independent Test**: ajouter un test qui n'échoue que dans Firefox, ouvrir une PR : la CI échoue en nommant Firefox et le test, Chromium et le moteur de Safari passent ; retirer le test : tout repasse.

**Acceptance Scenarios**:

1. **Given** une PR qui ne change rien au comportement, **When** la CI tourne, **Then** les trois moteurs passent.
2. **Given** une régression qui ne touche qu'un moteur, **When** la CI tourne, **Then** elle échoue, nomme le moteur et le test, et laisse à disposition la trace de l'échec.
3. **Given** un test qui ne peut pas s'appliquer à un moteur, parce que le navigateur lui-même n'offre pas ce que le test vérifie, **When** la suite tourne, **Then** ce test est écarté pour ce moteur seulement, avec sa raison écrite à côté du test, et le rapport le compte.
4. **Given** les trois moteurs, **When** la CI tourne, **Then** ils tournent en même temps, et la CI ne dure pas plus de 5 minutes de plus qu'aujourd'hui.

---

### User Story 2 - Chaque composant marche dans les trois moteurs (Priority: P1)

Une développeuse construit une application utilisée sur iPhone et dans Firefox. Elle veut que chaque composant Cristal y marche comme dans Chrome : clavier, focus, panneaux qui s'ouvrent, formulaires, annonces aux lecteurs d'écran, lecture de droite à gauche, éditeur de texte riche.

**Why this priority**: l'US1 rend les écarts visibles ; cette histoire les corrige. Sans elle, la CI ne peut pas être verte.

**Independent Test**: lancer toute la suite dans les trois moteurs : elle passe, hors exceptions listées ; chaque exception porte une raison qui relève du navigateur, pas de Cristal.

**Acceptance Scenarios**:

1. **Given** l'éditeur de texte riche dans Firefox et dans le moteur de Safari, **When** la développeuse tape, met en forme, ajoute un lien, colle un texte et annule, **Then** le résultat est le même que dans Chromium.
2. **Given** un dialogue, un tiroir ou une barre latérale mobile ouverts, **When** elle appuie sur Tab ou Maj + Tab dans chaque moteur, **Then** le focus n'atteint jamais la page derrière.
3. **Given** un formulaire rempli puis quitté, **When** elle revient avec « Précédent » dans chaque moteur, **Then** les champs se comportent comme la spec 002 le décrit, ou l'écart est documenté.
4. **Given** les pages et les états audités aujourd'hui, **When** l'audit d'accessibilité tourne dans chaque moteur, **Then** il ne trouve aucune violation, en thème clair et en thème sombre.
5. **Given** une page en lecture de droite à gauche, **When** les tests de miroir, de clavier et d'icônes tournent dans chaque moteur, **Then** ils passent.

---

### User Story 3 - Reproduire un échec sur son poste (Priority: P2)

Un mainteneur voit la CI échouer dans Firefox. Il veut relancer le test fautif dans Firefox sur sa machine, en une commande, sans installer Firefox ni le moteur de Safari dans son système, et obtenir le même résultat que la CI.

**Why this priority**: sans reproduction locale, chaque correction demande un aller-retour par la CI ; utile, mais l'US1 et l'US2 passent avant.

**Independent Test**: sur un poste qui n'a que Chromium, suivre la documentation : la commande lance un fichier de test dans Firefox puis dans le moteur de Safari, et donne le même résultat que la CI.

**Acceptance Scenarios**:

1. **Given** un poste de mainteneur, **When** il lance la commande documentée avec le nom d'un moteur, **Then** toute la suite tourne dans ce moteur, dans le même environnement que la CI.
2. **Given** la même commande suivie d'un fichier de test, **When** il la lance, **Then** seul ce fichier tourne.

---

### User Story 4 - Savoir quels navigateurs sont pris en charge (Priority: P3)

Une développeuse qui évalue Cristal veut savoir, avant de l'adopter, quels navigateurs elle peut promettre à ses utilisateurs, à partir de quelle version, et ce qui se dégrade dans une version plus ancienne.

**Why this priority**: l'information existe en morceaux sur deux pages ; la réunir rend la promesse lisible, mais ne change rien au comportement.

**Independent Test**: ouvrir la documentation, en français puis en anglais : une page « Navigateurs » donne les moteurs testés, la version minimale de chacun, les dégradations et les exceptions connues ; les versions citées ailleurs dans la doc sont les mêmes.

**Acceptance Scenarios**:

1. **Given** la page « Navigateurs », **When** la développeuse la lit, **Then** elle y trouve Chrome et Edge, Firefox, Safari sur macOS et sur iPhone, avec la version minimale de chacun.
2. **Given** une version plus ancienne qu'une fonction de la plateforme qu'utilise Cristal (états stylables, sens de lecture), **When** la développeuse cherche ce qui change, **Then** la page le dit, composant ou fonction par fonction.
3. **Given** une exception retenue par l'US2, **When** elle lit la page, **Then** l'exception y est, avec sa raison et le composant concerné.
4. **Given** les pages « Thème » et « Lecture de droite à gauche », **When** elles citent une version de navigateur, **Then** c'est la même que sur la page « Navigateurs ».

---

### Edge Cases

- Un test s'appuie sur une possibilité que l'outil de test n'offre que pour Chromium (permissions du presse-papiers, émulation tactile, accès bas niveau au navigateur) : le test est réécrit pour marcher partout, ou écarté pour ce moteur avec sa raison ; jamais écarté sans raison.
- Un test ne passe dans un moteur qu'une fois sur deux : il n'est pas relancé jusqu'à passer ; il est rendu stable (attente d'un état plutôt que d'une durée) ou corrigé.
- Une animation, un chargement de police ou un défilement dure plus longtemps dans un moteur : les tests attendent l'état final, pas un délai fixe.
- Un test qui ne regarde que le HTML envoyé par le serveur, sans exécuter le navigateur : il peut ne tourner qu'une fois, puisque le moteur ne change rien à ce qu'il vérifie.
- Safari, sur macOS, ne met pas les liens dans l'ordre de Tab par défaut (réglage du système) : les tests suivent le comportement du moteur testé ; la page « Navigateurs » signale ce réglage.
- Le raccourci de l'éditeur ou de la palette de commandes utilise Cmd sur macOS et Ctrl ailleurs : la CI ne tourne pas sous macOS, les tests vérifient Ctrl ; Cmd reste vérifié par le code qui choisit la touche.
- Une mise à jour de l'outil de test apporte de nouvelles versions des moteurs et casse un test : la mise à jour se fait dans sa propre PR, comme toute dépendance.
- Un écart vient d'un défaut du navigateur, sans contournement raisonnable : il est documenté comme exception, avec le lien vers le défaut signalé chez l'éditeur du navigateur s'il existe.

## Requirements *(mandatory)*

### Functional Requirements

**Exécution**

- **FR-001**: La CI DOIT exécuter tous les tests de bout en bout et d'accessibilité dans Chromium, Firefox et le moteur de Safari, à chaque PR et sur la branche principale.
- **FR-002**: Un échec dans un seul moteur DOIT faire échouer la CI, en nommant le moteur et le test, et DOIT laisser à disposition la trace de l'échec.
- **FR-003**: Un test écarté pour un moteur DOIT porter sa raison écrite à côté du test ; la raison DOIT relever du navigateur ou de l'outil de test, jamais d'un défaut de Cristal ; le nombre de tests écartés par moteur DOIT apparaître dans le résultat de la CI.
- **FR-004**: Aucune relance automatique ne DOIT transformer un échec en réussite.
- **FR-005**: Les tests qui ne regardent que le HTML envoyé par le serveur PEUVENT ne tourner que dans un moteur.
- **FR-006**: Les captures d'écran DOIVENT rester produites et comparées dans un seul moteur, comme aujourd'hui.

**Comportement**

- **FR-007**: Chaque composant DOIT se comporter de la même façon dans les trois moteurs pour tout ce que la suite vérifie : clavier, focus, ouverture et placement des panneaux, formulaires et réinitialisation, événements, annonces, lecture de droite à gauche.
- **FR-008**: L'éditeur de texte riche DOIT être vérifié dans les trois moteurs : saisie, formats, liens, collage nettoyé, annulation. Si la sélection dans sa zone d'édition ne marche pas dans un moteur, le repli prévu par la spec 017 (zone d'édition hors du shadow DOM) DOIT être appliqué.
- **FR-009**: L'audit d'accessibilité DOIT ne trouver aucune violation dans les trois moteurs, sur les mêmes pages, états et thèmes qu'aujourd'hui.
- **FR-010**: Un écart qui vient d'une limite du navigateur DOIT être documenté sur la page du composant, en français et en anglais, et sur la page « Navigateurs ».

**Reproduction locale**

- **FR-011**: Une commande documentée DOIT lancer la suite, ou un fichier de test, dans un moteur choisi, dans le même environnement que la CI, sans installer de navigateur dans le système du poste.

**Documentation**

- **FR-012**: La documentation DOIT avoir une page « Navigateurs », en français et en anglais, qui donne : les moteurs testés et comment, la version minimale de chaque navigateur, ce qui se dégrade en dessous, et les exceptions connues.
- **FR-013**: Les versions de navigateur citées ailleurs dans la documentation DOIVENT être les mêmes que celles de la page « Navigateurs ».

### Key Entities

- **Moteur testé**: Chromium, Firefox ou le moteur de Safari, dans la version que fournit l'outil de test ; chacun a son exécution dans la CI.
- **Exception de moteur**: un test écarté pour un moteur, avec sa raison, le composant concerné et, s'il existe, le lien vers le défaut signalé du navigateur.
- **Version minimale**: la plus ancienne version d'un navigateur dans laquelle chaque composant marche ; elle découle des fonctions de la plateforme que Cristal utilise.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Tous les tests de bout en bout et d'accessibilité tournent dans les trois moteurs ; les tests écartés pour un moteur sont au plus 2 % de la suite, chacun avec sa raison. Aujourd'hui, un seul moteur.
- **SC-002**: Zéro test en échec dans les trois moteurs sur la branche principale, à la fin de la spec.
- **SC-003**: Trois exécutions de la CI d'affilée, sans changement de code, donnent zéro échec dans chacun des trois moteurs.
- **SC-004**: La CI, du push au résultat, ne dure pas plus de 5 minutes de plus qu'aujourd'hui (environ 12 minutes et demie).
- **SC-005**: Une régression volontaire qui ne touche qu'un moteur bloque la PR dans 100 % des cas.
- **SC-006**: Les scénarios de l'éditeur de texte riche passent dans Firefox et le moteur de Safari ; la tâche T037 de la spec 017 est close.
- **SC-007**: Un mainteneur reproduit sur son poste un échec de la CI dans Firefox en moins de 5 minutes, en suivant la documentation.

## Assumptions

- « Safari » désigne ici le moteur WebKit fourni par l'outil de test et lancé sous Linux : c'est le plus proche de Safari qu'une CI sans machine Apple puisse tester. Safari lui-même, sur macOS, iPhone et iPad, n'est pas testé automatiquement ; un essai à la main reste conseillé avant une version majeure.
- Seules les dernières versions des moteurs, celles que fournit l'outil de test, sont testées. Les versions minimales de la page « Navigateurs » se déduisent des fonctions de la plateforme utilisées ; elles ne sont pas testées une à une.
- Edge, Opera et Brave reposent sur Chromium et sont couverts par les tests de Chromium.
- Chaque moteur tourne dans sa propre tâche de CI, en parallèle ; l'exécution de Chromium ne change pas.
- Les défauts trouvés sont corrigés dans cette spec, chacun avec le test qui le montre, y compris le repli de l'éditeur s'il le faut.
- La documentation elle-même (le site) n'est testée dans aucun moteur supplémentaire.
- Dépendances : la spec 011 (suite de tests et CI) et la spec 017 (éditeur de texte riche) sont livrées.
- Hors périmètre : les captures d'écran dans d'autres moteurs, les tests sur de vrais appareils ou sur macOS, les anciennes versions des navigateurs, les lecteurs d'écran réels, les mesures de performance par moteur, et le test du site de documentation.
