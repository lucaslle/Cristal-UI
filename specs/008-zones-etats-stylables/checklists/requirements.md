# Specification Quality Checklist: Zones et états stylables

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-12-03
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Notes

- Les noms d'états (`invalid`, `open`, `checked`…) sont l'API publique que la spec définit ; ils sont cités comme vocabulaire de la bibliothèque, comme `crChange` ou `size` dans la 001. Les noms exacts des nouvelles zones restent au plan : la spec les décrit par leur rôle.
- Relevé fait dans `packages/core/src` : 7 composants sans aucune zone (boîte, grille déplaçable, nombre animé, étapes de traitement, squelette, panneau d'onglet, zone des notifications), dont 4 sans structure interne ; le tableau n'a que la zone « Colonnes » ; la carte bancaire, le sélecteur de date et la quantité reçoivent leurs zones d'éléments partagés de `src/utils` et ne sont pas comptés comme manquants.
- 18 composants reliés aux formulaires du navigateur, aucun ne déclare d'état. Parmi les 9 composants à panneau, 5 reflètent déjà `open` en attribut, 4 non (liste déroulante, sélecteur de date, menu, carte au survol).
- Le fichier `docs/generated/components.json` n'existe pas dans le dépôt (il est produit par le build, non lancé ici) : les chiffres viennent des commentaires `@part` et des attributs `part` du code.
- Aucune question bloquante : la liste d'états par famille, la règle de nommage et les composants sans zone sont tranchés dans « Assumptions ».
- Validation faite en une passe : 16/16 éléments conformes.
