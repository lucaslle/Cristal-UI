# Contrat : page « Nouveautés » / « What's new »

## Adresses

- `/fr/docs/nouveautes` et `/en/docs/nouveautes`, dans le groupe « Démarrer » / « Getting started », après « Formulaires ».
- `?from=<version>` : la vue « depuis cette version ». Le même paramètre dans les deux langues, pour qu'un lien partagé garde son intervalle quand on change de langue.

## Toutes les versions (sans `?from=`)

Pour chaque version, de la plus récente à la plus ancienne :

- un titre de niveau 2 avec le numéro, la date (`<time datetime="AAAA-MM-JJ">`) et le type (« Majeure », « Mineure », « Correctif » / « Major », « Minor », « Patch ») ;
- les rubriques non vides, dans l'ordre « À faire en mettant à jour », « Nouveautés », « Corrections » (« Action needed when updating », « New », « Fixes »), en titres de niveau 3 ;
- une liste de changements : le texte dans la langue de la page, la consigne d'action (rubrique « À faire » seulement) et les paquets (`core`, `react`, `tokens`).

## Depuis une version (`?from=0.1.0` ou la liste)

- La liste « Version utilisée aujourd'hui » / « Version you use today » propose « Toutes les versions » / « All versions » puis chaque version sauf la dernière.
- Une version choisie affiche une seule liste par rubrique, « À faire en mettant à jour » d'abord, avec les changements des versions strictement plus récentes ; chaque changement porte sa version.
- Rubrique « À faire » vide : le texte « Aucune action requise. » / « No action needed. » la remplace.
- Choisir une version change l'adresse sans recharger la page ; ouvrir l'adresse redonne le même choix.
- Version inconnue ou mal formée : toutes les versions, et le message « La version 9.9.9 n'existe pas : toutes les versions sont affichées. » / « Version 9.9.9 does not exist: all versions are shown. »
- La dernière version : toutes les versions, et « 0.1.1 est la dernière version : toutes les versions sont affichées. » / « 0.1.1 is the latest version: all versions are shown. »
- Chaque changement de vue est annoncé par une zone `role="status"` : « 12 changements depuis 0.1.0, dont 2 à faire. » / « 12 changes since 0.1.0, 2 needing action. »

## Langue et liens

- Un changement sans texte dans la langue de la page s'affiche dans sa langue d'origine, dans un conteneur `lang="en"` (ou `fr`), suivi de « (en anglais) » / « (in French) ».
- La première mention d'une balise documentée (`cr-select`) dans un changement est un lien vers sa page, dans la langue de la page.
- Code, listes et liens du Markdown sont rendus tels quels.

## Accessibilité

- Titres hiérarchisés (h1 de la page, h2, h3), listes, liste de version au clavier (motif de `cr-select`).
- Aucune violation axe (WCAG 2.2 AA) dans les deux langues et les deux thèmes, dans les deux vues.
