<!--
Rapport de synchronisation
- Version : 1.0.0 → 1.1.0 : règle de lecture de droite à gauche ajoutée aux contraintes techniques (spec 010).
- Version : (modèle) → 1.0.0, première ratification.
- Principes : I. Accessible par défaut, II. Web Components d'abord, III. Petit et lisible,
  IV. Personnalisable par les tokens, V. Testé à chaque niveau, VI. Bilingue, VII. Publication maîtrisée.
- Sections ajoutées : Contraintes techniques, Flux de travail, Gouvernance.
- Modèles à suivre : .specify/templates/plan-template.md (section Constitution Check),
  spec-template.md et tasks-template.md, sans changement nécessaire.
-->

# Constitution de Cristal

Cristal est une bibliothèque de composants web accessibles (préfixe `cr-`), écrits une fois avec Stencil et livrés en trois paquets : `@cristal-ui/core`, `@cristal-ui/react` et `@cristal-ui/tokens`.

## Principes

### I. Accessible par défaut (non négociable)

- Chaque composant vise le niveau AA des WCAG 2.1 et du RGAA, et passe axe dans les tests e2e.
- Il suit le motif ARIA connu (APG) quand il en existe un : tout ce qui se fait à la souris se fait au clavier, et le focus reste visible.
- Un nom accessible est obligatoire (`label`, ou une propriété dédiée) ; les changements importants sont annoncés aux lecteurs d'écran.
- Les animations ne partent qu'en réponse à une action, jamais au chargement, et se coupent avec « réduire les animations ».
- La couleur ne porte jamais seule une information ; les contrastes sont calculés, pas supposés.

### II. Web Components d'abord, React ensuite

- Un composant s'écrit dans `packages/core` ; les composants React sont générés à partir de lui, pas réécrits.
- Il fonctionne sans framework, dans React et dans Next.js, avec un rendu serveur sans flash au chargement.
- Les champs de formulaire sont des éléments de formulaire natifs : valeur envoyée, validation et réinitialisation comme un champ HTML.

### III. Petit et lisible

- Un fichier source fait moins de 200 lignes ; au-delà, on extrait un utilitaire dans `src/utils`.
- La plus petite modification qui résout tout le problème : pas d'option, d'abstraction ni de code « pour plus tard » sans besoin réel.
- On réutilise les utilitaires existants avant d'en écrire un nouveau, et on n'ajoute pas de dépendance pour quelques lignes.

### IV. Personnalisable par les tokens

- Couleurs, espacements, rayons, tailles de contrôle et polices viennent des tokens `--cr-*` de `@cristal-ui/tokens`, jamais de valeurs en dur quand un token existe.
- Changer `--cr-color-primary` suffit à appliquer une marque : survol, fonds clairs, texte lisible et focus en découlent.
- Chaque composant fonctionne dans le thème clair et le thème sombre ; ses variables CSS propres et ses `part` sont documentés.

### V. Testé à chaque niveau

- La logique pure (calculs, formats, claviers) a des tests unitaires Vitest dans `packages/core/test`.
- Chaque composant a des tests Playwright dans `playground/next/tests` : comportement, clavier, rendu serveur et accessibilité.
- Un test vérifie un comportement observable, sans dépendre de la vitesse de la machine : il attend un état, pas une durée.
- La CI (tests unitaires, build, e2e) passe avant toute fusion.

### VI. Bilingue

- Les textes des composants existent en français et en anglais (`messages-fr.ts`, `messages-en.ts`) et suivent l'attribut `lang`.
- Chaque page de documentation existe en français et en anglais, avec des démos dans les deux langues.

### VII. Publication maîtrisée

- Toute modification d'un paquet publié s'accompagne d'un changeset (patch, minor ou major selon l'impact pour les utilisateurs).
- Les versions sont produites par la PR « Version des paquets » ; la publication sur npm part de sa fusion, jamais à la main.
- Une rupture d'API passe par une version majeure et une note de migration.

## Contraintes techniques

- Monorepo pnpm : `packages/core` (Stencil 4), `packages/react`, `packages/tokens` (style-dictionary), `docs` (Next.js et Fumadocs), `playground/next` (tests e2e).
- Le code, les noms et les commentaires techniques suivent le style des fichiers voisins ; la documentation, les commits et les PR sont rédigés en français.
- Chaque composant fonctionne de droite à gauche : propriétés logiques (`inline-start`, `inline-end`) plutôt que `left` et `right`, flèches gauche et droite passées par `logicalKey`, icônes directionnelles marquées `data-dir-icon`. Une exception (axe du temps, nombre, saisie de chiffres) est nommée dans `scripts/check-rtl.mjs` ou `rtl-mirror.spec.ts` avec sa raison ; `pnpm check:rtl` le vérifie en CI.

## Flux de travail

- Tout changement passe par une branche et une PR vers `main` ; on ne pousse jamais directement sur `main`.
- Une fonctionnalité d'ampleur suit le cycle Spec Kit : spécification, plan, tâches, puis implémentation, dans `specs/<numéro>-<nom>/`.
- Une PR décrit ce qui change pour l'utilisateur de la bibliothèque, ce qui a été vérifié et ce qui ne l'a pas été.

## Gouvernance

- Cette constitution prime sur les habitudes ; un plan qui s'en écarte le justifie dans sa section « Constitution Check ».
- Elle se modifie par une PR qui met à jour la version : majeure si un principe est retiré ou redéfini, mineure si un principe ou une section est ajouté, correctif pour une reformulation.

**Version** : 1.1.0 | **Ratifiée** : 2026-12-03 | **Dernière modification** : 2026-12-10
