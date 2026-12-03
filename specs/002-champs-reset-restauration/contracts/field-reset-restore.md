# Contrat : réinitialisation et restauration des 16 champs

Aucune propriété, aucun signal et aucune zone stylable n'est ajouté ou retiré. Le contrat porte sur des comportements, que les tests e2e vérifient sur les 16 champs.

## Réinitialisation (`form.reset()` ou bouton `type="reset"`)

| Garantie | Exigence |
|---|---|
| Le champ revient à la dernière valeur posée par la page, ou à vide s'il n'en a pas. | FR-001, FR-002, FR-003 |
| `touched` repasse à faux : plus d'erreur de validation automatique affichée. | FR-004 |
| Les indications liées à la saisie disparaissent (« Complété pour vous », texte d'étiquette en cours, recherche dans la liste). | FR-004 |
| Aucun `crInput` ni `crChange` n'est émis. | FR-005 |
| La propriété `error` n'est pas modifiée. | FR-006 |

## Groupe de champs désactivé (`<fieldset disabled>`)

| Garantie | Exigence |
|---|---|
| `cr-search` se désactive et se réactive avec le groupe, comme les 15 autres champs. | FR-007 |

## Restauration par le navigateur

| Garantie | Exigence |
|---|---|
| Au rechargement depuis l'historique, les 13 champs restaurables affichent et envoient la valeur que la personne avait. | FR-008, FR-009 |
| `cr-card-input`, `cr-otp`, `cr-file-upload` et `cr-input type="password"` ne confient rien au navigateur et reviennent vides. | FR-010 |
| La restauration ne change ni la valeur de départ, ni `touched`, et n'émet aucun signal. | FR-011 |
| La date restaurée s'affiche au format de la langue courante. | FR-012 |
| Une valeur posée par la page après la restauration l'emporte, en particulier une propriété `value` ou `checked` passée en React. | Edge case, research R8 |

## Hors contrat

- Le retour instantané par le cache de pages du navigateur : la page entière est gardée telle quelle, sans réinitialisation ni restauration.
- La navigation interne d'une application d'une seule page.
