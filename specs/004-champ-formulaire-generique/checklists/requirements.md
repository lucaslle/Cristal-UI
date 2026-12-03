# Specification Quality Checklist: Champ générique, groupe de champs et récapitulatif des erreurs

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

- Constat vérifié dans le code et la doc : aucun composant n'habille un contrôle extérieur, seuls les boutons radio forment un groupe nommé, et un envoi refusé met le focus sur le premier champ en erreur sans récapitulatif. L'aide et l'erreur sont placées entre le libellé et le contrôle, comme sur les 16 champs.
- Points tranchés dans « Assumptions » : pas de réglage de taille sur le groupe ni sur le contrôle habillé, récapitulatif placé par le développeur et mis à jour seulement à l'envoi, noms des composants laissés au plan. Le risque principal (contrôle tiers cloisonné qui n'accepte pas de nom de l'extérieur) est un cas limite documenté et testé, pas une question ouverte.
- Validation faite en une passe : 16/16 éléments conformes.
- Items marked incomplete require spec updates before `/speckit-clarify` or `/speckit-plan`
