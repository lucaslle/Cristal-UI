# Feature Specification: Composants de texte et de structure

**Feature Branch**: `014-composants-texte-structure`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Les composants de base qui manquent à Cristal : un lien qui signale les liens externes, un séparateur, des composants de texte (titre dont le niveau ne dépend pas de la taille, paragraphe) et un bloc repliable utilisable seul, sans accordéon."

## Contexte

Cristal a des composants riches (tableau, graphique, palette de commandes) mais pas les briques de texte les plus simples. Le constat dans le code :

- **Lien** : il n'existe pas de lien de texte. Le bouton (`cr-button`, variante `link`) et le bouton-icône acceptent `href` et rendent un vrai lien, mais à la hauteur d'un bouton, avec sa marge intérieure : ils ne se glissent pas dans une phrase. Avec `target="_blank"`, rien n'indique, ni à l'œil ni au lecteur d'écran, qu'un nouvel onglet va s'ouvrir. Trois démos de la documentation écrivent donc des liens nus.
- **Séparateur** : aucun ; aucune démo n'en utilise, et le menu n'a pas de séparateur entre ses actions.
- **Texte** : aucun composant de titre ni de paragraphe. Les tokens de police n'ont que trois tailles (12, 14 et 16 pixels), aucune taille de titre. Sur 91 démos, 28 écrivent leurs paragraphes à la main, 6 leurs titres, et 7 fixent une taille de police en style en ligne.
- **Bloc repliable** : la section d'accordéon (`cr-accordion-item`) est documentée « à placer dans `cr-accordion` ». Seule, elle s'affiche, mais son niveau de titre est figé à 3, faute d'accordéon parent pour le régler.

Existent déjà et ne sont pas à refaire : la touche du clavier (`cr-kbd`), le bloc de code (`cr-code-block`), la pastille (`cr-badge`), la boîte de mise en page (`cr-box`) et le lien en forme de bouton (`cr-button` avec `href`).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Un lien dans le texte, externe signalé (Priority: P1)

Une développeuse écrit « Consultez nos conditions de retour » dans une fiche produit, et « Suivre le colis sur le site du transporteur » qui s'ouvre dans un nouvel onglet. Elle veut un lien aux couleurs du thème, lisible au milieu d'une phrase, et que l'ouverture d'un nouvel onglet soit visible et annoncée.

**Why this priority**: le lien est le composant le plus utilisé de toute interface, et le seul de cette spec qui corrige un défaut d'accessibilité réel (nouvel onglet non signalé).

**Independent Test**: un paragraphe qui contient un lien interne et un lien externe, dans les deux thèmes et les deux langues, suffit à vérifier l'aspect, le focus et l'annonce.

**Acceptance Scenarios**:

1. **Given** un lien au milieu d'un paragraphe, **When** il s'affiche, **Then** il prend la taille et la hauteur de ligne du texte autour, il est souligné, et sa couleur a un contraste suffisant avec le fond et avec le texte voisin.
2. **Given** un lien, **When** il reçoit le focus au clavier, **Then** un indicateur de focus visible l'entoure, même s'il passe à la ligne.
3. **Given** un lien marqué externe, **When** il s'affiche, **Then** une icône de sortie suit son texte, et le lecteur d'écran annonce « (s'ouvre dans un nouvel onglet) » ou « (opens in a new tab) » selon la langue de la page.
4. **Given** un lien marqué externe, **When** la personne l'active, **Then** la page s'ouvre dans un nouvel onglet, sans que la page d'arrivée puisse agir sur la page d'origine.
5. **Given** n'importe quel lien, **When** la personne utilise Ctrl/Cmd+clic, le clic molette ou le menu du navigateur, **Then** le comportement est celui d'un lien ordinaire.

---

### User Story 2 - Titres et paragraphes (Priority: P2)

Un développeur construit un tableau de bord : un titre de page, des titres de cartes, des paragraphes d'explication et des textes secondaires plus discrets. Il veut que la taille visible d'un titre ne dépende pas de son niveau, pour garder un plan de titres correct (un titre de carte peut être de niveau 3 mais petit).

**Why this priority**: évite les tailles de police en dur et les plans de titres faussés pour « avoir la bonne taille » ; utile partout, mais un contournement existe.

**Independent Test**: une page avec un titre de niveau 1, des titres de niveau 2 et 3 de tailles différentes de leur niveau, un paragraphe normal et un paragraphe secondaire suffit à vérifier le plan lu par un lecteur d'écran et les tailles.

**Acceptance Scenarios**:

1. **Given** un titre de niveau 3 sans taille précisée, **When** il s'affiche, **Then** il a la taille par défaut du niveau 3.
2. **Given** un titre de niveau 2 réglé à la taille du niveau 5, **When** un lecteur d'écran liste les titres de la page, **Then** il le donne au niveau 2, alors qu'il s'affiche à la taille du niveau 5.
3. **Given** un paragraphe, **When** il s'affiche, **Then** il utilise la police, la taille et l'interlignage du thème, et ses marges suivent l'échelle d'espacement.
4. **Given** un paragraphe secondaire, **When** il s'affiche, **Then** il est plus discret que le texte normal tout en gardant un contraste d'au moins 4,5:1, dans les deux thèmes.

---

### User Story 3 - Un bloc repliable seul (Priority: P3)

Une développeuse veut, sous un formulaire, un bloc « Options avancées » fermé par défaut, ou un « Afficher le détail de la commande », sans créer un accordéon d'un seul élément.

**Why this priority**: besoin fréquent, mais un accordéon d'une section le couvre déjà à moitié ; le gain est surtout de clarté et de niveau de titre.

**Independent Test**: un formulaire suivi d'un bloc repliable « Options avancées », placé sous un titre de niveau 2, suffit à vérifier l'ouverture, le niveau de titre et le signal.

**Acceptance Scenarios**:

1. **Given** un bloc repliable fermé, **When** la personne active son en-tête à la souris, au clavier (Entrée ou Espace) ou au toucher, **Then** le contenu s'ouvre avec la même animation qu'une section d'accordéon, et l'état « ouvert » est annoncé.
2. **Given** un bloc repliable placé sous un titre de niveau 2, **When** le développeur règle son niveau de titre à 3, **Then** un lecteur d'écran donne son en-tête au niveau 3.
3. **Given** un bloc ouvert au chargement, **When** la page s'affiche, **Then** il est ouvert dès le premier affichage, sans animation.
4. **Given** un bloc repliable, **When** il s'ouvre ou se ferme, **Then** un signal donne le nouvel état, comme pour la section d'accordéon.

---

### User Story 4 - Séparer deux zones (Priority: P4)

Un développeur veut un trait entre deux sections d'une carte, et un trait vertical entre deux groupes de boutons d'une barre d'actions.

**Why this priority**: simple et peu risqué ; nécessaire aux barres d'outils (spec 015), mais un trait à la main dépanne en attendant.

**Independent Test**: une carte coupée par un séparateur horizontal et une ligne de boutons coupée par un séparateur vertical suffisent à vérifier l'aspect, l'orientation et l'annonce.

**Acceptance Scenarios**:

1. **Given** un séparateur horizontal entre deux blocs, **When** il s'affiche, **Then** il occupe toute la largeur disponible avec une marge verticale tirée de l'échelle d'espacement.
2. **Given** un séparateur vertical dans une ligne, **When** il s'affiche, **Then** il occupe la hauteur de la ligne et une marge horizontale.
3. **Given** un séparateur, **When** un lecteur d'écran le rencontre, **Then** il est annoncé comme séparateur avec son orientation, et il ne reçoit jamais le focus.

---

### Edge Cases

- Lien sans texte visible (une icône seule) : il doit recevoir un nom accessible ; sans nom, un avertissement est écrit dans la console de développement.
- Lien externe dont le texte passe à la ligne : l'icône reste collée au dernier mot.
- Lien sans destination : il n'est ni focalisable ni présenté comme un lien.
- Lien dans un texte coloré (alerte, pastille) : il reste distinct du texte autour sans reposer sur la couleur seule, grâce au soulignement.
- Titre réglé à un niveau hors de 1 à 6 : il garde le niveau 2 par défaut ; une taille inconnue retombe sur la taille de son niveau.
- Titre ou paragraphe très long : il passe à la ligne, sans déborder de son conteneur.
- Bloc repliable désactivé : son en-tête est visible, annoncé comme indisponible, et ne s'ouvre pas.
- Bloc repliable placé par erreur dans un accordéon : il ne rejoint pas l'accordéon et garde son propre comportement.
- Séparateur vertical dans un conteneur sans hauteur : il garde une hauteur minimale égale à celle d'une ligne de texte.
- Thème sombre, français ou anglais, « réduire les animations » : tout reste lisible et dans la bonne langue, et le bloc s'ouvre sans mouvement.

## Requirements *(mandatory)*

### Functional Requirements

**Lien**

- **FR-001**: Le lien DOIT être un vrai lien du navigateur (Ctrl/Cmd+clic, clic molette, menu « Ouvrir dans un nouvel onglet »).
- **FR-002**: Le lien DOIT prendre la taille et l'interlignage du texte qui l'entoure, être souligné, et sa couleur DOIT venir du thème avec un contraste d'au moins 4,5:1 avec le fond.
- **FR-003**: Le lien DOIT avoir un focus visible, y compris quand il s'étend sur plusieurs lignes, et un état de survol distinct.
- **FR-004**: Un lien marqué externe DOIT s'ouvrir dans un nouvel onglet, empêcher la page d'arrivée d'agir sur la page d'origine, afficher une icône de sortie et annoncer l'ouverture d'un nouvel onglet dans la langue de la page.
- **FR-005**: Un lien qui demande l'ouverture dans un nouvel onglet sans être marqué externe DOIT recevoir le même signalement.

**Titre et paragraphe**

- **FR-006**: Le titre DOIT avoir un niveau de 1 à 6 (2 par défaut), lu par les technologies d'assistance, et une taille visible réglable séparément, parmi six tailles ; sans taille précisée, la taille DOIT suivre le niveau.
- **FR-007**: Le paragraphe DOIT proposer trois tailles (petite, moyenne, grande, moyenne par défaut) et deux tons, normal et secondaire.
- **FR-008**: Les tailles, graisses, interlignages et couleurs du titre et du paragraphe DOIVENT venir des tokens du thème ; le ton secondaire DOIT garder un contraste d'au moins 4,5:1 dans les deux thèmes.
- **FR-009**: Le texte DOIT rester sélectionnable, traduisible par le navigateur et trouvable par sa recherche, et s'afficher dès le rendu serveur.

**Bloc repliable**

- **FR-010**: Le bloc repliable DOIT fonctionner seul, sans accordéon, avec un en-tête qui l'ouvre et le ferme à la souris, au clavier et au toucher, et qui annonce son état.
- **FR-011**: Le niveau de titre de l'en-tête DOIT être réglable (3 par défaut, comme la section d'accordéon).
- **FR-012**: Le bloc DOIT reprendre l'aspect, l'animation, l'état désactivé, la zone de valeur à droite de l'en-tête et le signal d'ouverture de la section d'accordéon, sous les mêmes noms.
- **FR-013**: Fermé, son contenu NE DOIT être ni visible, ni annoncé, ni focalisable ; ouvert au chargement, il DOIT s'afficher ouvert dès le rendu serveur.

**Séparateur**

- **FR-014**: Le séparateur DOIT exister en orientation horizontale (par défaut) et verticale, avec une couleur et des marges tirées des tokens.
- **FR-015**: Le séparateur DOIT être annoncé comme séparateur avec son orientation, et ne jamais recevoir le focus.

**Documentation et qualité**

- **FR-016**: Chaque composant DOIT avoir sa page de documentation en français et en anglais, qui indique quand préférer le lien au bouton avec `href`, et le bloc repliable à l'accordéon.
- **FR-017**: Les démos de la documentation qui écrivent des liens, paragraphes, titres ou tailles de police à la main DOIVENT passer aux nouveaux composants.
- **FR-018**: Chaque composant DOIT passer le contrôle d'accessibilité automatisé sans violation dans ses états (normal, focus, externe, ouvert, fermé, désactivé), dans les deux thèmes.

### Key Entities

- **Lien**: texte cliquable vers une destination ; interne ou externe (nouvel onglet signalé).
- **Titre**: texte de niveau 1 à 6, avec une taille visible indépendante du niveau.
- **Paragraphe**: bloc de texte avec une taille et un ton (normal ou secondaire).
- **Bloc repliable**: en-tête et contenu, ouvert ou fermé, avec un niveau de titre.
- **Séparateur**: trait horizontal ou vertical entre deux zones.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100 % des liens de texte qui ouvrent un nouvel onglet sont signalés à l'œil et au lecteur d'écran ; aujourd'hui, aucun composant de Cristal ne le fait (un bouton avec `target="_blank"` ne l'est pas).
- **SC-002**: Après migration, plus aucune démo de la documentation ne fixe une taille de police en style en ligne (7 aujourd'hui).
- **SC-003**: Un titre peut prendre n'importe laquelle des 6 tailles à n'importe lequel des 6 niveaux, soit 36 combinaisons sans écrire de style.
- **SC-004**: Zéro violation d'accessibilité détectée automatiquement sur les quatre composants, dans tous leurs états et les deux thèmes.
- **SC-005**: Un bloc « Options avancées » s'écrit en une balise et un contenu, sans accordéon autour.
- **SC-006**: Aucune intégration existante ne casse : les tests actuels du bouton et de l'accordéon passent sans modification, et la version publiée est une version mineure.

## Assumptions

- Le lien de texte est un composant distinct du bouton : la variante `link` du bouton reste pour les actions en forme de lien dans une barre de boutons, le nouveau lien pour le texte courant.
- « Externe » veut dire « s'ouvre dans un nouvel onglet » : c'est ce que la personne doit savoir avant d'activer le lien (technique WCAG G201). Un lien vers un autre site qui s'ouvre dans le même onglet est un lien ordinaire.
- Les six tailles de titre et les trois tailles de paragraphe s'appuient sur l'échelle typographique des tokens. La spec 007 (tokens complets) complète cette échelle (tailles de police et hauteurs de ligne) sans prévoir de tailles de titre : la présente spec les y ajoute, sans changer les tailles existantes.
- Le bloc repliable est un composant à part entière, qui partage le comportement de la section d'accordéon au lieu de le recopier ; la section d'accordéon ne change pas.
- Le séparateur est toujours annoncé : un séparateur seulement décoratif n'a pas de cas d'usage montré par l'existant.
- L'icône de sortie suit la spec 013 (icônes internes) si elle est livrée avant ; sinon, elle est dessinée comme les chevrons actuels.
- Dépendances : 007 (échelle typographique), 013 (icône de sortie), sans blocage. La spec 015 (barre d'outils) utilisera le séparateur vertical.

## Hors périmètre

- Composants de liste, de citation, de texte tronqué à un nombre de lignes, de code en ligne.
- Séparateur avec un texte au milieu (« ou »).
- Ouverture du bloc repliable par la recherche du navigateur, et groupes de blocs repliables qui se referment entre eux (c'est le rôle de l'accordéon).
- Toute modification du bouton, du bouton-icône ou de l'accordéon.
