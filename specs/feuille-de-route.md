# Feuille de route

Les chantiers de Cristal après la spec 001, dans l'ordre conseillé. Chaque spec est écrite (`speckit-specify`) ;
le plan et les tâches (`speckit-plan`, `speckit-tasks`) se font au moment de démarrer le chantier.

| Ordre | Spec | Chantier | Dépend de | État |
|---|---|---|---|---|
| 0 | [001](001-apis-formulaire-uniformes/spec.md) | APIs de formulaire uniformes | | Livrée |
| 1 | [002](002-champs-reset-restauration/spec.md) | Réinitialisation de la recherche et retour avec « Précédent » | 001 | Livrée |
| 2 | [003](003-notifications-par-code/spec.md) | Notifications et confirmation appelables par code | | Livrée |
| 3 | [004](004-champ-formulaire-generique/spec.md) | Champ de formulaire générique, groupe de champs, récapitulatif des erreurs | 001, 002 | Livrée |
| 4 | [011](011-outillage-qualite/spec.md) | Captures d'écran, poids, autocomplétion, fichiers sous 200 lignes | 001 | Livrée |
| 5 | [007](007-tokens-complets/spec.md) | Tokens complets et variables CSS documentées | 001, 011 | Livrée |
| 6 | [008](008-zones-etats-stylables/spec.md) | Zones et états stylables | 001 | Livrée |
| 7 | [009](009-mode-densite/spec.md) | Mode densité | 001, 007 | Livrée |
| 8 | [013](013-icones-internes/spec.md) | Icônes internes tirées du jeu d'icônes | PR #52, 011 | Livrée |
| 9 | [005](005-navigation-application/spec.md) | Barre latérale, barre du haut, lien d'évitement | | Livrée |
| 10 | [006](006-plage-dates-heure/spec.md) | Plage de dates et sélecteur d'heure | 001, 002 | Livrée |
| 11 | [012](012-page-nouveautes/spec.md) | Page « Nouveautés » dans la doc | | Livrée |
| 12 | [014](014-composants-texte-structure/spec.md) | Lien, séparateur, texte, bloc repliable | 007 (souple) | Livrée |
| 13 | [015](015-barre-outils-menu-contextuel/spec.md) | Barre d'outils et menu contextuel | 014 (souple) | Livrée |
| 14 | [016](016-composants-donnees/spec.md) | Arborescence, frise, chiffre clé, liste libellés-valeurs | | Livrée |
| 15 | [010](010-lecture-droite-gauche/spec.md) | Lecture de droite à gauche | 007, 008 | Livrée |
| 16 | [017](017-composants-avances/spec.md) | Carrousel, couleur, panneaux redimensionnables, éditeur riche | 001, 011, 015, PR #52 | Livrée |
| 17 | [018](018-tests-navigateurs/spec.md) | Tests sur Firefox et Safari | 011, 017 | Tâches |
| 18 | [019](019-selecteur-date-complet/spec.md) | Sélecteur de date : jours indisponibles, date et heure, deux mois | 006, 018 | En cours |

## Pourquoi cet ordre

- **002 d'abord** : deux défauts de formulaire visibles par les utilisateurs, une petite PR.
- **003 et 004** : le plus gros gain au quotidien pour une application comme Cristal Commerce.
- **011 avant 007** : les captures d'écran doivent exister avant de toucher aux tokens, qui changent l'apparence de tout.
- **007, 008 puis 009** : la densité s'appuie sur les tokens et la taille des champs.
- **010 tard** : la lecture de droite à gauche touche presque tous les fichiers CSS ; mieux vaut la faire une fois les tokens et les zones stables.
- **018 après les composants** : elle fait tourner tout ce qui précède dans Firefox et Safari, et corrige ce qui y casse.
- **019 après 018** : ses nouveautés sont ainsi testées dès le départ dans les trois navigateurs.

« Souple » : la spec se livre sans l'autre, mais en profite si elle est déjà là.

Une ligne passe à « Plan », « Tâches », « En cours » puis « Livrée » au fil du chantier.
