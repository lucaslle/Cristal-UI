# Specification Quality Checklist: Tokens complets et variables CSS documentées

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

- Le sujet même de la spec est un ensemble de variables CSS : les noms de tokens et de variables existants (`--cr-field-height`, `--cr-button-background`, `999px`) sont cités comme vocabulaire public de la bibliothèque et comme constat chiffré, pas comme choix d'implémentation. La façon de documenter les variables dans le code et de les afficher dans la doc reste au plan.
- Les chiffres du contexte viennent d'un relevé dans `packages/core/src` (styles et code) et `packages/tokens/src` : 25 `999px` dans 17 fichiers, 8 usages de l'ombre `m`, 374 durées sur 280 lignes, 213 lignes de courbe, 32 variables réglables et 13 variables internes, 1 seule documentée, aucune section « Variables CSS » dans la référence d'API.
- Le chiffre « environ 187 » de la demande ne se retrouve pas : selon la façon de compter (valeurs, lignes, déclarations), on obtient 374, 280 ou 213 ; la spec donne les trois.
- Constat ajouté : `--cr-color-warning` est lu par 3 composants mais n'existe pas dans les tokens (FR-008).
- Aucune question bloquante : les valeurs des nouveaux tokens, les petits rayons de dessin et l'ordre modale / notification sont tranchés dans « Assumptions ».
- Validation faite en deux passes : correction du nombre de composants de SC-005 (27), puis 16/16 éléments conformes.
