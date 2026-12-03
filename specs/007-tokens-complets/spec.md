# Feature Specification: Tokens complets et variables CSS documentées

**Feature Branch**: `007-tokens-complets`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Compléter les design tokens (rayons, ombres, empilement, animations, typographie) et la personnalisation des composants par variables CSS documentées, sans aucun changement visuel par défaut."

## Contexte

Les tokens de Cristal (`@cristal-ui/tokens`) couvrent les couleurs, les espacements, les hauteurs de contrôle, deux rayons, une ombre et trois tailles de police. Le reste est écrit en dur dans les composants, si bien qu'une marque ne peut pas le changer d'un seul geste :

- **Rayons** : seulement `m` (6 px) et `l` (12 px). La forme « pilule » (`999px`) est écrite en dur 25 fois dans 17 fichiers.
- **Ombres** : une seule ombre `m`, utilisée 8 fois ; au moins 6 autres ombres portées (tableau, tiroir flottant, cartes de la grille, fenêtres…) sont écrites en dur.
- **Empilement** : aucun token. Les modales, menus, listes déroulantes, calendrier, fenêtre contextuelle et carte au survol passent déjà au premier plan du navigateur et n'en ont pas besoin ; mais l'infobulle (10) et la zone des notifications (1000) ont un ordre d'empilement écrit en dur, sans règle commune.
- **Animations** : 374 durées écrites en dur sur 280 lignes de style (67 valeurs différentes, de 35 ms à 9 s) et 213 lignes de courbe d'animation (29 courbes personnalisées différentes), plus 36 réglages de durée ou de courbe dans les animations déclenchées par le code.
- **Typographie** : pas de taille `xs` ni `xl`, aucun token de hauteur de ligne. 12 tailles de police sont écrites en pixels, dont 6 qui répètent la valeur d'un token existant (12, 14 ou 16 px) ; 22 hauteurs de ligne sont écrites en dur (7 valeurs différentes).
- **Couleur d'avertissement** : trois composants (alerte, champ texte, tableau) lisent une couleur `--cr-color-warning` qui n'existe pas dans les tokens et retombent sur une valeur de secours écrite en dur.

Côté composants, 32 variables CSS propres à un composant servent de réglage (`--cr-button-background`, `--cr-table-row-padding`, `--cr-drawer-width`…), à côté de 13 autres qui ne servent qu'aux animations internes. Une seule (`--cr-field-height`) est documentée dans le code, et la référence d'API de la documentation n'a pas de section « Variables CSS » : aucune n'apparaît dans les tableaux. 12 sont citées au détour d'un paragraphe. Enfin, seuls le bouton et le tableau exposent des variables de fond, bordure, hauteur ou marge intérieure, et aucun composant n'expose son rayon.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Appliquer une forme et une profondeur de marque (Priority: P1)

Une intégratrice applique la charte de Cristal Commerce : angles plus carrés, ombres plus discrètes. Elle veut changer quelques tokens (rayons, ombres) à la racine de la page et voir tous les composants suivre, y compris les pastilles, étiquettes et boutons en forme de pilule.

**Why this priority**: c'est la promesse du principe « personnalisable par les tokens », et l'écart le plus visible : 25 formes pilule et 6 ombres échappent aujourd'hui au thème.

**Independent Test**: une page qui affiche tous les composants, avant et après la modification des tokens de rayon et d'ombre, suffit à vérifier que plus aucun angle arrondi ni ombre portée ne reste à l'ancienne valeur.

**Acceptance Scenarios**:

1. **Given** la page de démonstration sans réglage, **When** elle s'affiche, **Then** elle est identique au pixel près à celle d'avant la fonctionnalité.
2. **Given** les rayons réglés à 0 à la racine, **When** la page s'affiche, **Then** tous les coins arrondis des composants deviennent carrés, sauf les formes rondes par nature (avatar, pastille de statut, poignée de curseur).
3. **Given** le rayon « pilule » réglé à une autre valeur, **When** la page s'affiche, **Then** toutes les formes pilule (pastilles, étiquettes, contrôle segmenté…) prennent cette valeur.
4. **Given** les tokens d'ombre modifiés, **When** la page s'affiche, **Then** toutes les ombres portées des composants suivent, dans le thème clair et le thème sombre.

---

### User Story 2 - Régler un composant par ses variables documentées (Priority: P2)

Un développeur veut un tableau plus serré, un tiroir plus large et des boutons aux angles plus doux, sans écrire de sélecteur interne. Il ouvre la page du composant, trouve un tableau « Variables CSS » qui liste chaque variable avec son rôle et sa valeur par défaut, et la règle.

**Why this priority**: les variables existent déjà mais sont introuvables ; les documenter apporte de la valeur tout de suite, sans rien changer au rendu.

**Independent Test**: la page de documentation de chaque composant qui a des variables, dans les deux langues, suffit à vérifier que chaque variable réglable est listée et que la régler change bien le rendu.

**Acceptance Scenarios**:

1. **Given** un composant qui a des variables réglables, **When** on ouvre sa page de documentation, **Then** une section « Variables CSS » liste chacune avec son rôle et sa valeur par défaut.
2. **Given** une variable listée, **When** l'intégratrice la règle sur le composant ou sur un conteneur, **Then** le rendu change comme décrit.
3. **Given** une variable qui ne sert qu'au fonctionnement interne (animation), **When** on consulte la documentation, **Then** elle n'est pas présentée comme un réglage.

---

### User Story 3 - Fond, bordure, rayon, marge intérieure et hauteur sur les composants courants (Priority: P3)

Une intégratrice veut des champs au fond gris clair et à bordure fine, des cartes sans bordure et des modales plus aérées, pour un écran seulement. Elle veut le faire par des variables, comme pour le bouton aujourd'hui.

**Why this priority**: utile pour les thèmes locaux, mais les tokens globaux (P1) couvrent déjà le cas le plus fréquent.

**Independent Test**: un écran qui règle ces variables sur les champs, le bouton, la carte, la modale, le tiroir, les panneaux de menu, l'infobulle, l'alerte, la pastille et le tableau suffit à vérifier que chacun suit.

**Acceptance Scenarios**:

1. **Given** les variables de fond et de bordure des champs réglées sur un conteneur, **When** les 16 champs s'affichent dedans, **Then** ils prennent tous ce fond et cette bordure ; ceux hors du conteneur ne changent pas.
2. **Given** la variable de rayon du bouton réglée, **When** le bouton s'affiche, **Then** ses coins suivent, quelle que soit sa variante et sa taille.
3. **Given** la variable de marge intérieure de la modale réglée, **When** la modale s'ouvre, **Then** son contenu est plus ou moins aéré, sans changer l'emplacement du bouton de fermeture par rapport au bord.

---

### User Story 4 - Des animations au rythme de la marque (Priority: P4)

Une équipe trouve les transitions trop vives pour son public. Elle veut ralentir d'un coup les transitions standard (survol, ouverture, fermeture) en changeant quelques tokens de durée et de courbe.

**Why this priority**: moins demandé que les formes, et chaque animation signature garde son caractère propre.

**Independent Test**: régler les tokens de durée au double et mesurer les transitions de survol et d'ouverture de 5 composants suffit à vérifier qu'elles suivent.

**Acceptance Scenarios**:

1. **Given** les tokens de durée doublés, **When** on survole un bouton, ouvre un menu ou une liste déroulante, **Then** les transitions durent deux fois plus longtemps.
2. **Given** la préférence « réduire les animations », **When** les tokens de durée ont n'importe quelle valeur, **Then** les composants restent sans mouvement, comme aujourd'hui.
3. **Given** une animation signature (nombre animé, météo, fond animé), **When** les tokens changent, **Then** elle garde son propre rythme.

---

### User Story 5 - Superposer infobulles et notifications sans conflit (Priority: P5)

Un développeur intègre Cristal dans une application qui a déjà un en-tête collant et ses propres panneaux. Il veut savoir à quel niveau s'affichent l'infobulle et les notifications, et pouvoir le régler pour qu'elles passent devant ses propres éléments.

**Why this priority**: le problème ne survient qu'avec des éléments tiers ; la plupart des panneaux de Cristal passent déjà au premier plan du navigateur.

**Independent Test**: une page avec un en-tête collant à un ordre d'empilement élevé, une infobulle et une notification suffit à vérifier le réglage.

**Acceptance Scenarios**:

1. **Given** les tokens d'empilement par défaut, **When** une infobulle et une notification s'affichent, **Then** leur ordre est celui d'aujourd'hui.
2. **Given** un en-tête collant de l'application au-dessus de la valeur par défaut, **When** l'intégrateur relève le token des notifications, **Then** les notifications passent devant l'en-tête.

---

### Edge Cases

- Une valeur écrite en dur qui ne correspond à aucun token (rayon de 1 à 3 px d'un détail de dessin, durée propre à une animation signature) : elle reste telle quelle ; aucune valeur n'est arrondie au token voisin, puisque le rendu par défaut ne doit pas changer.
- Une forme ronde par nature (avatar, point de statut, poignée de curseur) : elle reste ronde même si les rayons sont mis à 0.
- Un token de rayon plus grand que la moitié de la hauteur du composant : le composant prend la forme pilule, sans déformation.
- Une variable de composant et un token global sont réglés tous les deux : la variable du composant l'emporte.
- Thème sombre : les nouveaux tokens d'ombre ont une valeur adaptée au fond sombre, comme les couleurs.
- Une notification émise pendant qu'une modale est ouverte : la modale reste au premier plan, comme aujourd'hui ; l'ordre est documenté, pas modifié.
- Une variable aujourd'hui citée dans la documentation (`--cr-drawer-width`, `--cr-table-max-height`…) garde son nom et son comportement.

## Requirements *(mandatory)*

### Functional Requirements

**Rendu inchangé**

- **FR-001**: Sans aucun réglage, chaque composant DOIT s'afficher exactement comme avant la fonctionnalité, dans les deux thèmes, et ses animations DOIVENT garder leur durée et leur courbe.
- **FR-002**: Les tokens et variables existants DOIVENT garder leur nom et leur valeur ; la fonctionnalité n'en retire ni n'en renomme aucun.

**Nouveaux tokens**

- **FR-003**: Les tokens DOIVENT proposer un rayon « pilule » et un petit rayon `s`, en plus de `m` et `l` ; toutes les formes pilule des composants DOIVENT en dépendre.
- **FR-004**: Les tokens DOIVENT proposer trois ombres (`s`, `m`, `l`) avec une valeur pour chaque thème ; `m` garde sa valeur, et chaque ombre portée des composants DOIT dépendre de l'une d'elles.
- **FR-005**: Les tokens DOIVENT proposer un ordre d'empilement pour les éléments qui ne passent pas au premier plan du navigateur : infobulle et notifications au minimum, avec un écart qui laisse de la place aux éléments de l'application.
- **FR-006**: Les tokens DOIVENT proposer une échelle de durées (au moins rapide, moyenne, lente) et un jeu de courbes (au moins standard, entrée, sortie, rebond), dont les valeurs reprennent les plus fréquentes du code actuel.
- **FR-007**: Les tokens DOIVENT proposer les tailles de police `xs` et `xl` et une échelle de hauteurs de ligne (au moins serrée, normale, aérée), avec des valeurs reprises de l'existant.
- **FR-008**: Les tokens DOIVENT proposer une couleur d'avertissement, avec sa valeur pour le thème sombre ; les composants qui la lisent aujourd'hui DOIVENT l'utiliser sans valeur de secours écrite en dur.
- **FR-009**: Partout où une valeur écrite en dur est égale à celle d'un token, le composant DOIT utiliser le token.

**Variables des composants**

- **FR-010**: Chaque variable CSS réglable d'un composant DOIT être décrite (rôle, valeur par défaut) et apparaître dans une section « Variables CSS » de la référence d'API de sa page, en français et en anglais.
- **FR-011**: Les variables qui ne servent qu'au fonctionnement interne NE DOIVENT PAS être présentées comme des réglages.
- **FR-012**: Les champs de formulaire (les 16), le bouton et le bouton-icône, la carte, la modale, le tiroir, les panneaux de menu et de fenêtre contextuelle, l'infobulle, l'alerte, la pastille et le tableau DOIVENT exposer des variables pour leur fond, leur bordure, leur rayon et leur marge intérieure, et les contrôles pour leur hauteur, en suivant le modèle de nommage du bouton.
- **FR-013**: Les 16 champs DOIVENT partager les mêmes noms de variables (fond, bordure, rayon, marge intérieure, hauteur) ; la hauteur reste `--cr-field-height` (spec 001).
- **FR-014**: Une variable réglée sur un conteneur DOIT s'appliquer aux composants qu'il contient.

**Documentation et qualité**

- **FR-015**: La page « Thème » DOIT présenter les nouveaux tokens (rayons, ombres, empilement, animations, typographie) avec leurs valeurs, dans les deux thèmes et les deux langues.
- **FR-016**: La variation d'un token d'animation NE DOIT PAS remettre en cause la préférence « réduire les animations ».
- **FR-017**: Les contrastes mesurés aujourd'hui DOIVENT rester identiques ; le contrôle d'accessibilité automatisé ne DOIT relever aucune nouvelle violation.

### Key Entities

- **Token**: une valeur de conception nommée (`--cr-*`), réglable à la racine ou sur une partie de la page, avec une valeur par thème quand c'est utile.
- **Variable de composant**: un réglage propre à un composant (`--cr-<composant>-<propriété>`), qui dépend d'un token par défaut et se documente sur la page du composant.
- **Variable interne**: une variable qui ne sert qu'au fonctionnement d'une animation ; elle n'est pas un réglage.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zéro différence visuelle sur les captures d'écran de référence de tous les composants, dans les deux thèmes, sans réglage.
- **SC-002**: Zéro occurrence de `999px` et zéro ombre portée écrite en dur dans les styles des composants (contre 25 et au moins 6 aujourd'hui).
- **SC-003**: Changer 3 tokens (rayons et ombres) suffit à faire suivre 100 % des coins arrondis et des ombres de la page de démonstration.
- **SC-004**: 100 % des variables réglables des composants (32 aujourd'hui, plus celles ajoutées) apparaissent dans la référence d'API, contre 0 aujourd'hui.
- **SC-005**: Les 27 composants listés en FR-012 exposent leurs variables de fond, bordure, rayon et marge intérieure, contre 2 aujourd'hui.
- **SC-006**: Doubler les tokens de durée double la durée de 100 % des transitions standard de survol, d'ouverture et de fermeture.
- **SC-007**: La version publiée est une version mineure : aucun test existant ne change.

## Assumptions

- Les valeurs des nouveaux tokens sont reprises de l'existant pour ne rien changer : `s` des ombres et `l` reprennent les ombres les plus légère et la plus forte déjà employées ; la taille `xs` reprend les 11 px déjà employés ; les durées et courbes reprennent les valeurs les plus fréquentes (0,15 s, 0,2 s, 0,3 s…).
- Les petits rayons de 1 à 3 px des détails de dessin (poignées, barres de sélection) et les durées propres aux animations signature (nombre animé, météo, fond animé, bascule de thème) restent des valeurs propres au composant.
- Les éléments qui passent au premier plan du navigateur (modale, tiroir, menus, listes, calendrier, fenêtre contextuelle, carte au survol) n'ont pas besoin d'ordre d'empilement ; changer l'ordre entre une modale et une notification est hors périmètre (spec 003 pour les notifications).
- Les variables internes d'animation restent possibles ; elles ne sont simplement pas documentées comme réglages, ce qui n'est pas une rupture.
- Dépendance : la spec 011 fournit les captures d'écran de référence qui vérifient FR-001 et SC-001 ; la spec 001 fournit `--cr-field-height`.
- Hors périmètre : un générateur de thème étendu aux nouveaux tokens, de nouvelles couleurs autres que l'avertissement, un mode densité (spec 009) et la lecture de droite à gauche (spec 010).
