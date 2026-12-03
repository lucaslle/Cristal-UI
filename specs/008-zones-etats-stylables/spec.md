# Feature Specification: Zones et états stylables

**Feature Branch**: `008-zones-etats-stylables`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Exposer des zones stylables sur les composants qui n'en ont pas assez, et des états stylables depuis l'extérieur (invalide, coché, ouvert…) choisis par famille de composants."

## Contexte

Sur les 57 composants de Cristal, 50 exposent au moins une zone stylable (166 zones documentées au total). Les 7 autres n'en ont aucune, mais pour 4 d'entre eux c'est normal : la boîte n'a pas de structure interne, le squelette n'a que son propre cadre, le panneau d'onglet et la zone des notifications ne font qu'afficher leur contenu. On les style directement.

Les vrais manques sont ailleurs :

- **Grille déplaçable** : aucune zone, alors qu'elle dessine une grille de repère et une empreinte de dépôt pendant le déplacement.
- **Nombre animé** : aucune zone pour les chiffres ni pour le marqueur de hausse ou de baisse.
- **Étapes de traitement** : aucune zone pour la liste, les étapes, la coche ou l'indicateur qui tourne.
- **Tableau** : une seule zone (le panneau « Colonnes ») pour un composant qui a une barre d'outils, un titre, des en-têtes, des lignes, des cellules, des étiquettes de statut et un pied de tableau.

La carte bancaire, le sélecteur de date et la quantité n'ont pas de zone dans leur propre fichier, mais en reçoivent d'éléments partagés : ils ne manquent de rien.

Pour les états, la situation est plus nette : 18 composants (les 16 champs, le bouton et le bouton-icône) sont déjà reliés aux formulaires du navigateur, mais aucun ne déclare d'état stylable. Quelques états se lisent par un attribut (`checked` de la case à cocher et de l'interrupteur, `open` de la modale, du tiroir, de la fenêtre contextuelle, de la palette de commandes et de l'accordéon), d'autres restent invisibles de l'extérieur : un champ en erreur, une liste déroulante ou un calendrier ouvert, un menu ouvert, une case indéterminée, un dépôt de fichiers survolé pendant un glisser.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Styler un champ selon son état (Priority: P1)

Une intégratrice veut un fond rosé sur tout champ en erreur, mais seulement une fois que la personne l'a touché ou a tenté d'envoyer le formulaire ; un libellé barré sur les champs en lecture seule ; une bordure en pointillé sur les champs obligatoires encore vides. Elle veut écrire ces règles depuis sa feuille de style, sur l'élément du champ, comme elle le ferait avec un champ natif.

**Why this priority**: l'état invalide est le premier besoin de style d'un formulaire, et il est invisible de l'extérieur aujourd'hui sur les 16 champs.

**Independent Test**: le formulaire de démonstration avec les 16 champs et une feuille de style qui cible chaque état suffit à vérifier que chaque champ prend et perd le style au bon moment.

**Acceptance Scenarios**:

1. **Given** un champ obligatoire vide jamais touché, **When** la page s'affiche, **Then** il est dans l'état « invalide » mais pas dans l'état « invalide après interaction ».
2. **Given** ce champ, **When** la personne le quitte sans le remplir ou envoie le formulaire, **Then** il entre aussi dans l'état « invalide après interaction ».
3. **Given** un champ en erreur donnée par le code, **When** le code retire l'erreur, **Then** le champ quitte les deux états invalides.
4. **Given** un champ vide, **When** la personne saisit une valeur, **Then** il quitte l'état « vide ».
5. **Given** un champ désactivé, en lecture seule ou obligatoire, **When** il s'affiche, **Then** il est dans l'état correspondant.

---

### User Story 2 - Styler un composant ouvert ou coché (Priority: P2)

Un développeur veut garder le bouton d'une liste déroulante en couleur pleine tant que la liste est ouverte, et afficher une coche épaisse sur les cases cochées ou indéterminées de son tableau de bord.

**Why this priority**: besoin fréquent pour les barres de filtres et les menus, mais une partie de ces états se lit déjà par un attribut.

**Independent Test**: une page qui contient chaque composant à panneau et chaque choix binaire, avec une règle par état, suffit à vérifier l'entrée et la sortie de chaque état, à la souris et au clavier.

**Acceptance Scenarios**:

1. **Given** une liste déroulante, un sélecteur de date ou un menu fermé, **When** la personne l'ouvre à la souris ou au clavier, **Then** il entre dans l'état « ouvert », et le quitte à la fermeture, quelle qu'en soit la cause (Échap, choix, clic dehors).
2. **Given** une case à cocher ou un interrupteur, **When** la personne le coche, **Then** il entre dans l'état « coché ».
3. **Given** une case à cocher indéterminée, **When** elle s'affiche, **Then** elle est dans l'état « indéterminé » et pas dans l'état « coché ».

---

### User Story 3 - Styler les parties d'un tableau (Priority: P3)

Une intégratrice veut des en-têtes de tableau en petites capitales, des lignes sélectionnées avec un liseré et un pied de tableau plus discret, sans modifier le composant.

**Why this priority**: le tableau est le composant le plus riche et le moins personnalisable ; c'est le plus gros manque de zones.

**Independent Test**: un tableau de démonstration et une feuille de style qui cible chacune de ses zones suffisent à vérifier que chaque partie change.

**Acceptance Scenarios**:

1. **Given** une règle sur la zone « en-tête de colonne », **When** le tableau s'affiche, **Then** tous les en-têtes changent, y compris ceux des colonnes épinglées.
2. **Given** une règle sur la zone « ligne », **When** des lignes sont ajoutées par le chargement progressif, **Then** les nouvelles lignes la reçoivent aussi.
3. **Given** des règles sur la barre d'outils, le titre, les cellules et le pied, **When** le tableau s'affiche, **Then** chacune s'applique à sa partie seulement.

---

### User Story 4 - Styler la grille, le nombre animé et les étapes (Priority: P4)

Un développeur veut une grille de repère plus visible pendant le déplacement, des chiffres d'une autre police dans le nombre animé, et une coche de la couleur de sa marque dans les étapes de traitement.

**Why this priority**: composants moins répandus ; le besoin est réel mais touche moins d'écrans.

**Independent Test**: une page avec ces trois composants et une règle par zone suffit à vérifier chaque zone.

**Acceptance Scenarios**:

1. **Given** une règle sur la zone « empreinte de dépôt » de la grille, **When** la personne déplace un élément, **Then** l'empreinte prend ce style.
2. **Given** une règle sur la zone « chiffres » du nombre animé, **When** la valeur change, **Then** les chiffres gardent ce style pendant et après l'animation.
3. **Given** des règles sur les zones « étape » et « coche » des étapes de traitement, **When** une étape se termine, **Then** sa coche prend le style.

---

### Edge Cases

- Un état n'est disponible qu'une fois le composant actif dans le navigateur : le rendu serveur ne dépend d'aucun état, et le style par défaut ne doit pas sauter au chargement.
- Un navigateur qui ne connaît pas les états stylables : les règles écrites par l'intégratrice ne s'appliquent pas, mais le composant fonctionne et garde son style par défaut.
- Un champ à la fois désactivé et invalide : il est dans les deux états ; l'ordre de priorité entre les règles reste celui de la feuille de style de l'intégratrice.
- Un champ en lecture seule vide et obligatoire : il n'est pas invalide (spec 001, lecture seule).
- La carte bancaire : l'état invalide reflète l'ensemble ; les erreurs propres à un sous-champ restent visibles comme aujourd'hui.
- Un attribut existant (`checked`, `open`) et l'état correspondant disent toujours la même chose.
- Un composant à panneau ouvert par le code : il entre dans l'état « ouvert » comme s'il était ouvert par la personne.

## Requirements *(mandatory)*

### Functional Requirements

**États des champs**

- **FR-001**: Les 16 champs DOIVENT exposer les états `invalid`, `user-invalid`, `required`, `disabled`, `readonly` et `empty`, sous ces noms et avec le même sens sur tous.
- **FR-002**: `invalid` DOIT suivre la validité du champ pour le formulaire (message d'erreur du code ou contrainte non respectée) ; `user-invalid` DOIT s'y ajouter seulement après que la personne a quitté le champ, modifié sa valeur puis l'a validée, ou tenté d'envoyer le formulaire, comme pour un champ natif.
- **FR-003**: `empty` DOIT suivre la présence d'une valeur : texte vide, aucune option choisie, aucun fichier, aucune étiquette.

**États des autres familles**

- **FR-004**: La case à cocher et l'interrupteur DOIVENT exposer l'état `checked` ; la case à cocher DOIT aussi exposer `indeterminate`.
- **FR-005**: Les composants qui ouvrent un panneau (liste déroulante, sélecteur de date, menu, fenêtre contextuelle, carte au survol, modale, tiroir, palette de commandes, élément d'accordéon) DOIVENT exposer l'état `open`.
- **FR-006**: Le bouton et le bouton-icône DOIVENT exposer `disabled` et `loading` ; le bouton-icône à bascule DOIT aussi exposer `pressed`.
- **FR-007**: Le dépôt de fichiers DOIT exposer `drag-over` pendant qu'un fichier est glissé au-dessus de lui ; la grille déplaçable DOIT exposer `dragging` pendant un déplacement.
- **FR-008**: Chaque état DOIT changer dès que la situation change, qu'elle vienne de la personne ou du code, et rester cohérent avec l'attribut correspondant quand il existe.
- **FR-009**: Les attributs existants qui reflètent un état DOIVENT continuer à fonctionner ; les états s'ajoutent sans rien retirer.

**Zones stylables**

- **FR-010**: Le tableau DOIT exposer des zones pour sa barre d'outils, son titre, le tableau lui-même, la ligne d'en-tête, chaque en-tête de colonne, chaque ligne, chaque cellule, les étiquettes de statut des cellules et le pied ; la zone « Colonnes » existante garde son nom.
- **FR-011**: La grille déplaçable DOIT exposer des zones pour la grille, les cases de repère et l'empreinte de dépôt.
- **FR-012**: Le nombre animé DOIT exposer des zones pour l'ensemble des chiffres, chaque chiffre et le marqueur de hausse ou de baisse.
- **FR-013**: Les étapes de traitement DOIVENT exposer des zones pour la liste, chaque étape, la coche et l'indicateur en cours.
- **FR-014**: Une ligne ou une cellule de tableau DOIT aussi porter une zone qui dit si elle est sélectionnée, pour qu'on puisse la styler sans état propre à la ligne.

**Documentation et qualité**

- **FR-015**: La référence d'API de chaque composant DOIT lister ses états stylables avec leur sens, à côté des zones, en français et en anglais ; la page « Thème » DOIT présenter les états avec un exemple.
- **FR-016**: Les nouvelles zones et les nouveaux états NE DOIVENT changer ni le rendu par défaut ni le comportement des composants.
- **FR-017**: Les zones et états NE DOIVENT PAS exposer de détail qui empêcherait de faire évoluer l'animation ou la structure interne : seules des parties qui ont un sens pour la personne qui regarde (en-tête, ligne, chiffre, étape) deviennent des zones.

### Key Entities

- **Zone stylable**: une partie nommée d'un composant que l'on peut styler de l'extérieur ; son nom est stable d'une version à l'autre.
- **État stylable**: un état nommé d'un composant (invalide, ouvert, coché…) que l'on peut cibler de l'extérieur ; il suit l'état réel du composant.
- **Famille de composants**: champs, choix binaires, composants à panneau, boutons, composants à glisser ; chaque famille partage la même liste d'états.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100 % des 16 champs exposent les 6 états communs, contre 0 aujourd'hui.
- **SC-002**: Les 9 composants à panneau exposent l'état « ouvert », dont 4 qui n'ont aujourd'hui aucun moyen de le montrer à l'extérieur.
- **SC-003**: Aucun composant qui a une structure interne n'est sans zone stylable ; le tableau passe de 1 à au moins 10 zones.
- **SC-004**: Une feuille de style d'une seule règle met en évidence tous les champs en erreur d'un formulaire après une tentative d'envoi, quel que soit leur type.
- **SC-005**: Zéro différence visuelle et zéro test existant modifié sans règle de l'intégratrice ; version mineure.
- **SC-006**: 100 % des états et des zones apparaissent dans la référence d'API, dans les deux langues.

## Assumptions

- Les noms d'états reprennent ceux des pseudo-classes natives quand elles existent (`invalid`, `user-invalid`, `required`, `disabled`, `checked`, `indeterminate`, `open`), pour qu'une intégratrice n'ait rien à apprendre.
- Les navigateurs visés par Cristal savent cibler les états d'un composant ; un navigateur plus ancien ignore simplement les règles.
- La boîte, le squelette, le panneau d'onglet et la zone des notifications restent sans zone : ils n'ont pas de partie interne à styler.
- Les zones communes des champs (libellé, saisie, aide, erreur) relèvent de la spec 001 et ne sont pas reprises ici.
- Pas d'état de focus : les pseudo-classes natives de focus s'appliquent déjà au composant.
- Dépendance : la spec 001 (lecture seule, obligatoire et erreur sur les 16 champs) doit être livrée pour que les états `readonly`, `required` et `invalid` aient un sens partout.
- Hors périmètre : des états propres à la validation asynchrone (« en cours de vérification »), des états de ligne de tableau (une ligne n'est pas un composant) et la lecture de droite à gauche (spec 010).
