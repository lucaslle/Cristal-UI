# Implementation Plan: Tests sur Firefox et Safari

**Branch**: `018-tests-navigateurs` | **Date**: 2026-12-11 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/018-tests-navigateurs/spec.md`

## Summary

La suite e2e existante tourne telle quelle dans deux moteurs de plus :

- **Playwright** : deux projets, `firefox` et `webkit`, à côté de `e2e` (Chromium), sur les mêmes fichiers (R1).
- **CI** : une tâche par moteur et par moitié de suite, dans le conteneur Playwright déjà utilisé pour les captures ; Chromium ne bouge pas (R2).
- **Exceptions** : un seul utilitaire, `skipOn(moteur, raison)`, dont la raison est obligatoire au typage (R3).
- **Corrections** : la sonde (R5) a fait échouer 29 tests dans Firefox et 24 dans WebKit, 41 tests distincts. Chaque échec est corrigé dans le composant, ou dans le test quand c'est le test qui dépend de Chromium. Seuls les défauts des navigateurs deviennent des exceptions documentées.
- **Poste local** : `scripts/visual.sh` devient un cas de `scripts/container.sh`, qui lance n'importe quel projet dans le conteneur (R6).
- **Doc** : une page « Navigateurs », en français et en anglais, avec les versions minimales déduites des fonctions utilisées (R7).

## Technical Context

**Language/Version**: TypeScript 5, Playwright 1.65.0, YAML (GitHub Actions), MDX.

**Primary Dependencies** :
- **Existant** : `@playwright/test` 1.65.0, `@axe-core/playwright`, l'image `mcr.microsoft.com/playwright:v1.65.0-noble` (Chromium, Firefox et WebKit déjà installés), `scripts/visual.sh`.
- Aucune dépendance nouvelle.

**Storage**: aucun.

**Testing** :
- les 961 tests e2e et audits axe actuels, dans trois moteurs ;
- les tests ajoutés pour chaque correction ;
- les exceptions passent par `skipOn`, dont le typage exige la raison (R3).

**Target Platform**: Chrome et Edge 120, Firefox 125, Safari 17 sur macOS et iOS, et suivants (R7).

**Project Type**: bibliothèque de composants web (monorepo pnpm).

**Performance Goals** : la CI rend son résultat en moins de 17 min 30 s (12 min 30 s aujourd'hui, plus 5 min ; SC-004).

**Constraints** :
- aucune relance automatique (`retries` reste à 0) ;
- les captures restent dans le projet `visual`, Chromium seul ;
- fichiers de moins de 200 lignes ;
- doc en français et en anglais ;
- un seul changeset `patch`, bilingue, pour les corrections de composants déjà publiés ; ceux de la spec 017 ne le sont pas encore, leur changeset en attente suffit. L'outillage n'en demande pas.

**Scale/Scope** :
- 961 tests × 2 moteurs de plus ;
- 1 config Playwright, 1 workflow, 1 script de conteneur, 1 utilitaire de test ;
- les échecs de la sonde (R5), en 21 groupes : 5 dans le test, 14 à confirmer dans le composant ou son test, 2 peut-être dues à Firefox ;
- 1 page de doc × 2 langues, et 2 pages existantes alignées.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
|---|---|---|
| I. Accessible par défaut | Les audits axe tournent dans les trois moteurs, sur les mêmes pages et états (FR-009). Les corrections de focus et de clavier gardent le motif APG de chaque composant. | Conforme |
| II. Web Components d'abord | Aucun composant nouveau. Les corrections restent dans `packages/core` ; les enveloppes React sont régénérées. | Conforme |
| III. Petit et lisible | Aucune dépendance. Un script de conteneur au lieu de deux, un utilitaire d'exception. La CI réutilise l'image des captures. | Conforme |
| IV. Personnalisable par les tokens | Aucun style nouveau, sauf correction ; les corrections utilisent les tokens. | Conforme |
| V. Testé à chaque niveau | C'est l'objet de la spec. Une exception porte sa raison, typée obligatoire. Aucune relance automatique. | Conforme |
| VI. Bilingue | Page « Navigateurs » en français et en anglais ; écarts documentés dans les deux langues. | Conforme |
| VII. Publication maîtrisée | Un changeset `patch` pour les composants publiés corrigés ; rien pour l'outillage. | Conforme |
| Droite à gauche | Les tests de miroir, de clavier et d'icônes tournent dans les trois moteurs. | Conforme |

**Re-check après Phase 1** : la conception ne change pas d'API publique. Les corrections de composants publiés passent par un changeset `patch`. L'éditeur peut changer de structure interne (repli de R8) sans changer sa valeur, ses événements ni ses `part`. Toujours conforme.

## Project Structure

### Documentation (this feature)

```text
specs/018-tests-navigateurs/
├── plan.md               # Ce fichier
├── research.md           # Sonde, décisions R1 à R9
├── data-model.md         # Moteurs, exceptions, versions minimales
├── quickstart.md         # Guide de validation
├── contracts/
│   └── tests-navigateurs.md   # Commandes, CI, règle des exceptions
├── checklists/
│   └── requirements.md   # Qualité de la spec
└── tasks.md              # Produit par /speckit-tasks
```

### Source Code (repository root)

```text
.github/workflows/ci.yml                         # tâche e2e-navigateurs : 2 moteurs × 2 moitiés
playground/next/
├── playwright.config.ts                         # projets firefox et webkit
├── package.json                                 # script « browser » (R6)
├── scripts/container.sh                         # NOUVEAU : un projet dans le conteneur, sans fichiers core
├── scripts/visual.sh                            # appelle container.sh --project=visual
└── tests/
    ├── fixtures.ts                              # skipOn(moteurs, raison)
    └── … .spec.ts                               # tests rendus indépendants du moteur (R5)
packages/core/src/…                              # corrections trouvées par la sonde (R5)
docs/content/docs/navigateurs(.fr).mdx           # NOUVEAU
docs/content/docs/{theme,lecture-droite-gauche}(.fr).mdx   # renvoi vers « Navigateurs »
docs/content/docs/meta(.fr).json                 # page ajoutée à la navigation
README.md                                        # section « Firefox et Safari » après « Captures d'écran » (R6)
.changeset/firefox-safari.md                     # NOUVEAU : un patch pour toutes les corrections
```

**Structure Decision** :
- Monorepo existant, sans nouveau paquet ni nouvelle application de test.
- Les tests restent où ils sont : un même fichier tourne dans les trois moteurs.

## Ordre de réalisation

1. **Socle (US1, US3)** :
   - projets `firefox` et `webkit`, `trace: 'retain-on-failure'`, `skipOn` dans `fixtures.ts` ;
   - `container.sh`, `visual.sh` réduit, script `browser`, section du README ;
   - tâche `e2e-navigateurs` dans la CI.

   Un commit. La CI ne tourne que sur une PR : ouverte en brouillon ici, elle est rouge jusqu'à la fin de l'étape 4, et prouve SC-005 sans test artificiel.
2. **Tests qui dépendent de Chromium** (R5, premier tableau) : presse-papiers, police, hauteur, focus au clavier, `skipOn` de l'appui long. Un commit.
3. **Composants (US2)**, un commit par composant ou par famille, chacun avec son test. La cause est établie avant la correction :
   1. l'éditeur de texte riche (R8), d'abord, parce qu'il peut demander le repli ;
   2. tiroir et tiroir flottant, infobulle ;
   3. sélecteur de couleur, grille, nombre animé, étapes, erreur animée ;
   4. curseur natif de droite à gauche ;
   5. contrastes relevés par axe.
4. **Défauts des navigateurs** : plantage de Firefox, restauration des champs dans Firefox. On isole chacun ; une exception n'est posée qu'une fois la cause établie, avec sa raison et, s'il existe, le lien vers le défaut signalé.
5. **Doc (US4)** : page « Navigateurs », renvois depuis « Thème » et « Lecture de droite à gauche », différences connues sur les pages des composants.
6. **Finitions** : trois passages de la CI sans changement (SC-003), mesure de la durée (SC-004), contrôles habituels, T037 de la spec 017 coché.

## Risques

- **Nombre de corrections** : la sonde en compte 41 tests distincts, dont plusieurs à la cause seulement probable. Un écart peut en cacher un autre : un test qui échoue tôt n'a pas vérifié la suite de son scénario.
- **Éditeur dans WebKit** : si `getComposedRanges` ne suffit pas, le repli de la spec 017 (zone d'édition dans le DOM léger) change la structure interne de l'éditeur. Les captures de l'éditeur peuvent alors changer : on les relit une à une.
- **Plantage de Firefox** : s'il peut toucher un utilisateur, et pas seulement l'audit, c'est la correction la plus urgente de la spec. Un défaut du navigateur peut disparaître ou apparaître à une mise à jour de Playwright (R9). L'exception porte le lien du défaut pour être retirée quand il est corrigé.
- **Restauration dans Firefox** : si Firefox ne restaure pas les champs associés aux formulaires, la spec 002 ne tient que dans Chromium et WebKit. Pas de contournement par stockage : la spec 002 l'a écarté (données de la personne gardées hors du navigateur).
- **Durée de la CI** : les moitiés de suite se mesurent sur GitHub, pas sur le poste. Si une tâche dépasse 12 minutes, la suite passe en trois parts par moteur.
- **Contraste mesuré pendant une animation** : si axe lit une couleur intermédiaire, le test attend la fin des animations (`getAnimations`) avant l'audit, dans les trois moteurs ; ce n'est pas une exception.

## Complexity Tracking

Aucun écart à la constitution.
