# Feature Specification: Outillage qualité

**Feature Branch**: `011-outillage-qualite`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Outillage qualité : des tests par captures d'écran pour voir les régressions d'apparence, le suivi du poids de la librairie dans la CI, l'autocomplétion des balises et attributs `cr-*` dans l'éditeur, et des fichiers CSS ramenés sous 200 lignes."

## Contexte

Cristal compte 57 composants et 313 tests de bout en bout répartis dans 57 fichiers. Ces tests vérifient le comportement, le clavier, le rendu serveur et l'accessibilité, mais rien ne garde l'apparence ni le poids, et rien n'aide le développeur dans son éditeur :

- **apparence** : aucun test ne compare d'image de référence. Une seule capture d'écran est prise dans toute la suite, pour mesurer un contraste sur la météo, jamais pour comparer. Un changement de token, de marge ou de bordure passe donc la CI sans que personne ne le voie. La spec 007 (tokens complets) va toucher l'apparence de tous les composants : sans filet, ses régressions passeront inaperçues ;
- **poids** : la CI installe, teste, construit et lance les tests de bout en bout, mais ne mesure pas la taille de ce qui est publié. Un composant peut doubler de poids sans alerte ;
- **éditeur** : la construction produit un fichier de description des composants pour la documentation, mais aucun fichier que les éditeurs savent lire. En HTML, dans un template Vue ou Angular, taper `<cr-` ne propose rien : il faut ouvrir la documentation pour connaître les balises, les attributs et leurs valeurs permises ;
- **taille des fichiers** : la constitution (principe III) demande des fichiers source de moins de 200 lignes. Tous les fichiers TypeScript la respectent (hors fichier de types généré), mais 9 fichiers CSS sur 82 la dépassent :

| Fichier | Lignes |
|---|---|
| `global/popup.css` | 340 |
| `cr-search/cr-search.css` | 337 |
| `cr-table/cr-table.css` | 315 |
| `cr-card-input/card-visual.css` | 290 |
| `cr-segmented/cr-segmented.css` | 276 |
| `cr-chart/cr-chart.css` | 274 |
| `cr-stepper/cr-stepper.css` | 259 |
| `cr-stepper/shapes.css` | 229 |
| `cr-date-picker/cr-date-picker.css` | 227 |

Deux autres en sont proches : `cr-alert.css` (198 lignes) et `cr-number.css` (193). Rien n'empêche aujourd'hui un nouveau fichier de dépasser la limite.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Voir les régressions d'apparence (Priority: P1)

Une mainteneuse change la valeur d'un token d'espacement. Elle veut que la CI lui montre, composant par composant, ce qui a changé à l'écran, en thème clair et en thème sombre, et pour les champs dans chacune des trois tailles (petite, moyenne, grande) introduites par la spec 001. Si le changement est voulu, elle met à jour les images de référence dans la même PR, et la personne qui relit voit l'avant et l'après.

**Why this priority**: c'est le prérequis de la spec 007, qui change les tokens et donc l'apparence de tout, et de l'US4 de cette spec, qui découpe des fichiers CSS sans devoir rien changer à l'écran. Aucun autre filet n'existe pour l'apparence.

**Independent Test**: modifier volontairement une couleur de bordure dans un token, lancer la suite : elle échoue sur les composants concernés et fournit pour chacun l'image attendue, l'image obtenue et leur différence ; annuler la modification : elle repasse.

**Acceptance Scenarios**:

1. **Given** la suite de captures sur la branche principale, **When** une PR ne change aucun style, **Then** toutes les comparaisons passent.
2. **Given** une PR qui change la couleur, l'espacement ou la bordure d'un composant, **When** la CI tourne, **Then** la comparaison de ce composant échoue et la CI met à disposition les images attendue, obtenue et la différence.
3. **Given** un changement d'apparence voulu, **When** la mainteneuse régénère les références en une commande et les ajoute à sa PR, **Then** la CI repasse et la PR montre les nouvelles images à la relecture.
4. **Given** chaque composant, **When** la suite tourne, **Then** il est capturé au moins dans son état par défaut, en thème clair et en thème sombre.
5. **Given** chacun des 16 champs de formulaire, **When** la suite tourne, **Then** il est capturé dans les tailles petite, moyenne et grande, dans les deux thèmes.

---

### User Story 2 - Suivre le poids de la librairie (Priority: P2)

Un développeur ajoute une animation à un composant. Il veut voir dans sa PR combien pèse chaque composant avant et après, et que la CI l'arrête si un composant dépasse le poids qui lui est alloué. Une développeuse qui choisit Cristal pour son application veut connaître ce poids avant de l'adopter.

**Why this priority**: la prise de poids est lente et invisible ; plus elle est détectée tard, plus elle coûte à corriger. C'est aussi la mesure dont la spec 013 (icônes internes) a besoin pour prouver que le poids n'augmente pas.

**Independent Test**: ajouter du code inutile à un composant au-delà de sa marge, ouvrir une PR : la CI échoue en nommant le composant, son poids et son seuil ; un ajout sous la marge passe et apparaît dans le rapport.

**Acceptance Scenarios**:

1. **Given** une PR qui touche un composant, **When** la CI tourne, **Then** un rapport donne le poids compressé de chaque composant et le poids total, avec l'écart par rapport à la branche principale.
2. **Given** un composant qui dépasse son seuil, **When** la CI tourne, **Then** elle échoue et nomme le composant, son poids mesuré et son seuil.
3. **Given** une prise de poids voulue (nouveau composant, nouvelle fonctionnalité), **When** le développeur relève le seuil dans sa PR, **Then** la CI repasse et le relèvement est visible à la relecture.
4. **Given** la documentation, **When** une développeuse cherche le poids d'un composant, **Then** elle le trouve, mesuré sur la dernière version publiée.

---

### User Story 3 - Autocomplétion des balises `cr-*` dans l'éditeur (Priority: P3)

Une développeuse intègre Cristal dans une page HTML, puis dans une application Vue et une application Angular. Dans son éditeur, elle tape `<cr-` : l'éditeur lui propose les balises, puis les attributs de la balise choisie, puis les valeurs permises d'un attribut à choix (par exemple les tailles), chacun avec sa description et un lien vers la page de documentation.

**Why this priority**: gain de confort quotidien pour les intégrations sans React (en React, les types fournissent déjà l'autocomplétion) ; utile mais sans risque de régression, donc après les deux filets.

**Independent Test**: installer le paquet publié dans un projet vierge, suivre la consigne d'une ligne de la page « Installation », ouvrir un fichier HTML, un template Vue et un template Angular : la saisie de `<cr-` propose les 57 balises.

**Acceptance Scenarios**:

1. **Given** l'éditeur configuré selon la documentation, **When** la développeuse tape `<cr-` dans un fichier HTML, **Then** l'éditeur propose toutes les balises publiques, chacune avec sa description.
2. **Given** une balise `cr-*` ouverte, **When** elle tape un espace, **Then** l'éditeur propose les attributs de cette balise, avec leur description.
3. **Given** un attribut à valeurs fixes, **When** elle tape `=`, **Then** l'éditeur propose les valeurs permises.
4. **Given** un template Vue ou un template Angular dans un fichier séparé, **When** elle tape `<cr-`, **Then** les mêmes propositions apparaissent.
5. **Given** une nouvelle version qui ajoute un composant ou un attribut, **When** la développeuse met à jour le paquet, **Then** les propositions suivent sans autre geste.

---

### User Story 4 - Des fichiers CSS de moins de 200 lignes (Priority: P4)

Un mainteneur reprend le style de la recherche (337 lignes). Il veut des fichiers courts, chacun consacré à une partie du composant, pour trouver vite la règle à modifier, comme le demande la constitution. Il veut aussi que la CI empêche qu'un fichier repasse au-dessus de la limite.

**Why this priority**: dette de lisibilité réelle mais sans effet pour les utilisateurs ; elle doit venir après l'US1, qui prouve que le découpage ne change rien à l'écran.

**Independent Test**: compter les lignes des fichiers CSS de `packages/core/src` : aucun n'atteint 200 ; les captures de l'US1 et tous les tests existants passent sans mise à jour des références ; ajouter une ligne à un fichier de 199 lignes fait échouer la CI.

**Acceptance Scenarios**:

1. **Given** les 9 fichiers listés dans le Contexte, **When** ils sont découpés, **Then** chaque fichier qui en résulte fait moins de 200 lignes.
2. **Given** le découpage terminé, **When** la suite de captures tourne, **Then** aucune image ne diffère de sa référence, sans régénération.
3. **Given** une PR qui porte un fichier source à 200 lignes ou plus, **When** la CI tourne, **Then** elle échoue en nommant le fichier et son nombre de lignes.
4. **Given** un fichier généré (types, composants React), **When** la CI vérifie les tailles, **Then** il est ignoré.

---

### Edge Cases

- Une animation, un curseur clignotant ou un contenu aléatoire (météo, fond animé, initiales colorées) : la capture est prise sur une image stable (animations réduites, valeurs fixées), sinon la comparaison échouerait au hasard.
- Le rendu des polices diffère d'une machine à l'autre : les références sont produites et comparées dans le même environnement que la CI ; une capture prise sur un poste personnel n'est pas une référence.
- Une différence d'anticrénelage de quelques pixels : elle ne fait pas échouer la comparaison ; un trait de 1 pixel déplacé ou une couleur de token changée la fait échouer.
- Un composant qui s'ouvre au-dessus de la page (liste déroulante, menu, dialogue, info-bulle) : il est capturé ouvert, en plus de son état fermé.
- Un nouveau composant sans capture : la CI échoue en le nommant.
- Un nouveau composant sans seuil de poids : il reçoit un seuil égal à son poids mesuré plus la marge, et la PR le montre.
- Le poids baisse : le rapport l'affiche ; le seuil n'est pas abaissé automatiquement.
- Les éléments d'icônes de la PR #52 (`cr-icon-*`), déclarés hors du système de composants : ils apparaissent eux aussi dans l'autocomplétion une fois la PR fusionnée.
- Un attribut dont la valeur est libre (texte, nombre) : l'éditeur propose l'attribut sans liste de valeurs.
- Un composant interne non destiné aux utilisateurs : il n'est pas proposé.
- Un fichier CSS ne peut pas être découpé par partie du composant sans casser l'ordre des règles : l'ordre d'application reste identique, vérifié par les captures.

## Requirements *(mandatory)*

### Functional Requirements

**Captures d'écran**

- **FR-001**: La suite de tests DOIT comparer l'apparence de chaque composant public à une image de référence, au moins dans son état par défaut, en thème clair et en thème sombre ; un composant public sans référence DOIT faire échouer la CI.
- **FR-002**: Les 16 champs de formulaire DOIVENT être comparés dans les trois tailles (petite, moyenne, grande), dans les deux thèmes.
- **FR-003**: Les composants qui s'ouvrent au-dessus de la page DOIVENT aussi être comparés ouverts.
- **FR-004**: Une différence d'apparence DOIT faire échouer la CI et laisser à disposition l'image attendue, l'image obtenue et l'image des différences.
- **FR-005**: La comparaison DOIT tolérer les écarts d'anticrénelage et DOIT détecter un changement de couleur de token ou un déplacement de 1 pixel d'une bordure.
- **FR-006**: Les captures DOIVENT être stables : animations réduites, contenus aléatoires ou dépendants de l'heure fixés ; la même suite lancée deux fois sans changement DOIT donner le même résultat.
- **FR-007**: Les références DOIVENT être régénérables par une seule commande documentée et produites dans le même environnement que la CI.
- **FR-008**: Les captures DOIVENT exister sur la branche principale avant le début de l'implémentation de la spec 007.

**Poids**

- **FR-009**: La CI DOIT mesurer à chaque PR le poids compressé de chaque composant, tel qu'une application le paie en l'important seul, et le poids total du paquet de composants et de la feuille de tokens.
- **FR-010**: Chaque composant DOIT avoir un seuil de poids ; la CI DOIT échouer quand un composant dépasse le sien, en nommant le composant, son poids et son seuil.
- **FR-011**: La CI DOIT publier dans la PR un rapport des poids avec l'écart par rapport à la branche principale.
- **FR-012**: Les seuils DOIVENT être versionnés avec le code, pour qu'un relèvement soit visible et relu dans la PR.
- **FR-013**: La documentation DOIT indiquer le poids de chaque composant pour la dernière version publiée, en français et en anglais.

**Autocomplétion**

- **FR-014**: Le paquet publié DOIT contenir une description standard des éléments personnalisés (balises, attributs, valeurs permises, événements, zones stylables, variables CSS) et une description lisible par l'éditeur pour l'autocomplétion HTML.
- **FR-015**: Ces descriptions DOIVENT être produites à chaque construction à partir des composants, sans copie à la main.
- **FR-016**: Chaque balise et chaque attribut proposés DOIVENT avoir une description et un lien vers la page de documentation du composant.
- **FR-017**: La page « Installation » DOIT expliquer, en français et en anglais, comment activer l'autocomplétion pour HTML, Vue et Angular.

**Taille des fichiers**

- **FR-018**: Chaque fichier CSS de `packages/core/src` DOIT faire moins de 200 lignes, sans changement d'apparence ni de comportement.
- **FR-019**: La CI DOIT échouer quand un fichier source écrit à la main atteint 200 lignes, et DOIT ignorer les fichiers générés.

### Key Entities

- **Image de référence**: l'apparence attendue d'un composant dans un état, un thème et, pour les champs, une taille ; versionnée avec le code.
- **Seuil de poids**: le poids compressé maximal permis pour un composant ; versionné avec le code et relevé volontairement.
- **Description des éléments**: la liste des balises `cr-*`, de leurs attributs, valeurs permises, événements, zones stylables et variables CSS, livrée avec le paquet.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100 % des composants publics (57 aujourd'hui) ont une image de référence dans les deux thèmes, et les 16 champs en ont dans les 3 tailles ; aujourd'hui, aucun.
- **SC-002**: Un changement volontaire d'un token de couleur fait échouer la comparaison de chaque composant qui l'utilise.
- **SC-003**: Dix exécutions successives de la suite, sans changement de code, donnent zéro échec de comparaison.
- **SC-004**: Un composant qui dépasse son seuil de poids bloque la PR dans 100 % des cas, et chaque PR montre l'écart de poids de chaque composant.
- **SC-005**: Dans un projet vierge, une développeuse obtient les propositions de balises, d'attributs et de valeurs en HTML, Vue et Angular en moins de 2 minutes en suivant la documentation.
- **SC-006**: Zéro fichier CSS de `packages/core/src` à 200 lignes ou plus, contre 9 aujourd'hui, avec zéro image de référence régénérée pour ce découpage.
- **SC-007**: La durée totale de la CI n'augmente pas de plus de 5 minutes.

## Assumptions

- Les captures s'ajoutent aux tests de bout en bout existants du playground, sur ses pages de démonstration ; aucune nouvelle application de test n'est créée.
- Le thème sombre capturé est celui que fournit `@cristal-ui/tokens` (activé sur la page) ; les thèmes personnalisés d'une marque ne sont pas capturés.
- Un seul navigateur (celui de la CI actuelle) sert aux captures ; les différences propres aux autres navigateurs sont hors périmètre.
- Les tailles capturées sont les trois tailles de champ de la spec 001 ; les boutons gardent leur propre jeu de tailles, capturé dans son état par défaut.
- Le poids mesuré est le poids compressé, celui que l'utilisateur télécharge ; le seuil par défaut d'un composant est son poids actuel plus 10 %, et un seuil global couvre le total. Les composants React, des enveloppes générées, ne sont pas mesurés à part.
- L'autocomplétion vise l'éditeur le plus courant (Visual Studio Code) par une description d'éléments standard ; les autres éditeurs qui lisent ce format standard en profitent sans travail propre. Pour Angular, elle vise les templates écrits dans un fichier HTML séparé.
- Les descriptions proposées dans l'éditeur reprennent les commentaires des composants, rédigés en français aujourd'hui ; leur traduction en anglais est hors périmètre.
- La limite de 200 lignes s'applique aux fichiers source écrits à la main du paquet de composants (CSS, TypeScript) ; la vérification est étendue aux autres paquets seulement s'ils la respectent déjà.
- Dépendance : la spec 001 (tailles des champs) est livrée. La spec 007 dépend de l'US1 de cette spec ; la spec 013 s'appuie sur l'US2 pour mesurer le poids.
- Hors périmètre : les tests d'apparence sur plusieurs navigateurs, la comparaison d'apparence de la documentation, l'autocomplétion des événements dans les templates Vue et Angular, et un service externe de relecture visuelle.
