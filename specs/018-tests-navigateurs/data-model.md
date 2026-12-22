# Data Model: Tests sur Firefox et Safari

Pas de données stockées : les entités ci-dessous sont des éléments de configuration et de documentation.

## Moteur testé

| Champ | Chromium | Firefox | WebKit |
|---|---|---|---|
| Projet Playwright | `e2e` (inchangé) | `firefox` | `webkit` |
| `browserName` | `chromium` | `firefox` | `webkit` |
| Tâche de CI | `build` | `e2e-navigateurs (firefox, 1/2)` et `(firefox, 2/2)` | `e2e-navigateurs (webkit, 1/2)` et `(webkit, 2/2)` |
| Environnement | runner Ubuntu, Chromium installé par Playwright | conteneur `playwright:v1.65.0-noble` | idem |
| Captures (`visual`) | oui | non | non |
| Navigateurs réels couverts | Chrome, Edge, Opera, Brave | Firefox | Safari (moteur seulement, sous Linux) |

Règles :
- les trois projets lisent les mêmes fichiers `tests/**/*.spec.ts`, sauf `visual/**` ;
- `retries` reste à 0 dans les trois (FR-004) ;
- `trace: 'retain-on-failure'` (FR-002).

## Exception de moteur

Un test écarté dans un ou deux moteurs.

| Champ | Type | Règle |
|---|---|---|
| test | fichier ou `describe` | l'appel `skipOn` est placé au niveau le plus étroit possible |
| moteurs | `('firefox' \| 'webkit')[]` | jamais Chromium : la référence garde tous les tests |
| raison | texte, obligatoire | relève du navigateur ou de l'outil, jamais d'un défaut de Cristal (FR-003) |
| défaut signalé | lien, facultatif | le défaut du navigateur chez son éditeur, s'il existe, mis dans la raison |
| documentation | page du composant et page « Navigateurs » | obligatoire quand l'exception change ce que voit l'utilisateur (FR-010) |

Exceptions prévues par la sonde (research R5), à confirmer :

| Tests | Moteurs | Raison |
|---|---|---|
| `context-menu-touch.spec.ts` (4) | firefox, webkit | l'outil de test ne simule un appui long au doigt que dans Chromium |
| audits axe où Firefox s'arrête (4) | firefox | seulement si l'audit seul déclenche l'arrêt, jamais l'usage de la page |
| `fields-restore.spec.ts` (3) | firefox | Firefox ne restaure pas les champs associés aux formulaires (si confirmé) |

Limite : au plus 2 % de la suite par moteur, soit 19 tests aujourd'hui (SC-001).

## Version minimale

| Navigateur | Version | Fonction qui la fixe |
|---|---|---|
| Chrome, Edge | 122 | `oklch(from …)` |
| Firefox | 128 | `oklch(from …)` |
| Safari (macOS, iOS, iPadOS) | 17 | `popover` |

Dégradations, sous une version plus récente :

| Fonction | Chrome, Edge | Firefox | Safari | Effet en dessous |
|---|---|---|---|---|
| `:state()` | 125 | 126 | 17.4 | les états stylables ne s'appliquent pas ; style de base |
| `getComposedRanges` (éditeur) | 137 | 142 | 17 | l'éditeur lit la sélection comme aujourd'hui |
| `@starting-style` (entrée du tiroir, de la confirmation, de l'infobulle) | 117 | 129 | 17.5 | l'élément s'affiche d'un coup |
| `scrollend` (carrousel) | 114 | 109 | 26.2 | un délai après le dernier défilement le remplace |

Source unique : la page « Navigateurs ». Les pages « Thème » et « Lecture de droite à gauche » y renvoient (FR-013).
