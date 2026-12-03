# Quickstart : valider le champ générique, le groupe et le récapitulatif

## Prérequis

- Une seule suite lourde à la fois : `pgrep -fa 'pytest|vitest'` doit être vide.
- Node 22, pnpm.

## Tests

```bash
pnpm install --frozen-lockfile
pnpm --filter @cristal-ui/tokens --filter @cristal-ui/core --filter @cristal-ui/react build
pnpm --filter @cristal-ui/core exec vitest run --maxWorkers=2
cd playground/next && NODE_OPTIONS=--max-old-space-size=2048 pnpm build
npx playwright test --workers=2 tests/field.spec.ts tests/error-summary.spec.ts tests/fieldset.spec.ts
npx playwright test --workers=2
```

La dernière commande relance toute la suite : un formulaire sans les nouveaux composants se comporte comme avant (SC-006).

## Scénarios à voir passer (page `/formulaire-generique`)

| Scénario | Fichier | Résultat attendu |
|---|---|---|
| Couleur native habillée, focus | `field.spec.ts` | Nom = libellé, description = aide |
| `error` posé par le code, puis vidé | `field.spec.ts` | Message affiché, `aria-invalid`, envoi bloqué ; puis valide |
| Case native obligatoire vide, envoi | `field.spec.ts` | Message « Cochez cette case pour continuer. », envoi bloqué |
| Clic sur le libellé | `field.spec.ts` | Focus sur le contrôle |
| Contrôle tiers (`role="textbox"`) | `field.spec.ts` | Nom, description, `aria-required`, `aria-invalid` |
| Styles du libellé, de l'aide et de l'erreur | `field.spec.ts` | Identiques à ceux de `cr-input` |
| Envoi avec 3 erreurs | `error-summary.spec.ts` | Récapitulatif visible, focalisé, « Le formulaire contient 3 erreurs », 3 liens dans l'ordre |
| Activation d'un lien | `error-summary.spec.ts` | Focus sur le champ, libellé visible à l'écran |
| Correction puis nouvel envoi, puis envoi réussi | `error-summary.spec.ts` | 2 liens ; puis récapitulatif masqué |
| `error` serveur posé puis `show()` | `error-summary.spec.ts` | Les 2 erreurs listées, focus sur le récapitulatif |
| Formulaire sans récapitulatif | `error-summary.spec.ts` | Focus sur le premier champ en erreur |
| Groupe titré | `fieldset.spec.ts` | `group "Date de naissance"`, aide et erreur en description, astérisque annoncé |
| Groupe désactivé puis réactivé | `fieldset.spec.ts` | Champs Cristal et natifs désactivés, absents de `FormData` ; un champ déjà `disabled` le reste |
| Erreur de groupe et récapitulatif | `fieldset.spec.ts` | Entrée « Date de naissance : … » dont le lien mène au premier champ |
| axe, 5 états, 2 thèmes | les trois | Aucune violation |

## Vérification à la main

1. Lancer la doc (`NODE_OPTIONS=--max-old-space-size=2048`), page « Formulaires », en français et en anglais : les démos du champ générique, du groupe et du récapitulatif fonctionnent.
2. Arrêter le serveur.

Le contrat est dans [contracts/field-fieldset-summary.md](contracts/field-fieldset-summary.md), et les états dans [data-model.md](data-model.md).
