# Specification Quality Checklist: Barre d'outils et menu contextuel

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

- Le constat est vérifié : le rôle « toolbar » apparaît dans 4 fichiers (démo du bouton-icône en français et en anglais, page d'accueil de la doc, playground), sans aucune gestion des flèches ; aucune trace de clic droit, de touche Menu ni de Maj+F10 dans le code ; le tableau des touches de `cr-menu` compte 7 lignes, reprises par SC-003.
- Le rôle « toolbar », le modèle APG « Toolbar » et le signal `crSelect` sont du vocabulaire de la bibliothèque et des normes, pas des choix d'implémentation.
- Aucune question bloquante : bouclage aux extrémités, contrôles désactivés sautés, menu contextuel qui réutilise `cr-menu`, élément d'origine transmis avec le choix, appui long d'une demi-seconde ; tout est tranché dans « Assumptions ».
- Validation faite en deux passes : SC-001 recompté (2 appuis contre 8, entrée et sortie comprises), SC-003 reformulé sans parler de tests internes, un point du « Hors périmètre » retiré car il contredisait FR-009. 16/16 éléments conformes.
