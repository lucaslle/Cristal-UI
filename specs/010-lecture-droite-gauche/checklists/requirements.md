# Specification Quality Checklist: Lecture de droite à gauche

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

- `dir="rtl"` est cité comme le réglage standard que déclare l'application, pas comme un choix d'implémentation ; la façon de rendre les styles et le clavier sensibles au sens reste au plan.
- Relevé fait dans `packages/core/src` : 38 fichiers de style sur 82 utilisent `left` / `right` physiques (94 déclarations : 41 `left`, 30 `right`, 21 marges, marges intérieures et bordures latérales, 2 alignements de texte) ; le premier comptage de la demande (34) ne retenait sans doute pas les marges et bordures. 21 fichiers de style déplacent des éléments horizontalement, 18 fichiers de code calculent des positions horizontales, 12 fichiers utilisent déjà des positions « début / fin », seul le tiroir gère `rtl`.
- 10 composants ou éléments partagés réagissent aux flèches gauche et droite ; le curseur repose sur le curseur natif. Le carrousel n'existe pas encore (spec 017).
- Choix tranchés : flèches logiques (passer à la suite) inversées, flèches physiques (déplacer un objet) non ; graphiques non mis en miroir ; saisie des dates, cartes et codes de gauche à droite ; chiffres latins au format français ou anglais.
- Validation faite en deux passes : le redimensionnement de colonne au clavier, d'abord classé « physique », est passé dans les flèches logiques (il suit la poignée, qui change de côté) ; ensuite 16/16 éléments conformes.
