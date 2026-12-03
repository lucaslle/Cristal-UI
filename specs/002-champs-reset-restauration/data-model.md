# Data model : réinitialisation et restauration

## Entités

**Valeur de départ** (interne à chaque champ)
- Prise au premier rendu, puis remplacée à chaque écriture de la page sur la propriété de valeur (R4).
- Jamais remplacée par une saisie de la personne, ni par une restauration.
- Cible de la réinitialisation.

**État mémorisé** (confié au navigateur)
- Chaîne passée en second argument de `setFormValue` (R2), ou `null` pour un champ sensible (R3).
- Relue par `formStateRestoreCallback` quand le navigateur recharge la page depuis l'historique.

**Valeur restaurée**
- Remplace la valeur affichée et la valeur envoyée.
- Ne change ni la valeur de départ, ni `touched`, et n'émet aucun signal (FR-011).

## Par champ

| Champ | Propriété de valeur | État mémorisé | Restauré | Valeur de départ aujourd'hui |
|---|---|---|---|---|
| `cr-input` | `value` | la valeur ; `null` si `type="password"` | oui, sauf mot de passe | avant la 1re saisie |
| `cr-textarea` | `value` | la valeur | oui | avant la 1re saisie |
| `cr-select` | `value`, `values` (multiple) | la valeur, ou JSON des valeurs | oui | avant le 1er choix |
| `cr-checkbox` | `checked` | `'true'` / `'false'` | oui | avant le 1er clic |
| `cr-switch` | `checked` | `'true'` / `'false'` | oui | avant le 1er clic |
| `cr-radio-group` | `value` | la valeur | oui | à l'affichage |
| `cr-segmented` | `value` | la valeur ; rien en mode onglets | oui, sauf onglets | à l'affichage |
| `cr-slider` | `value` | le nombre en texte | oui | avant le 1er déplacement |
| `cr-rating` | `value` | le nombre en texte | oui | avant le 1er choix |
| `cr-quantity` | `value` | le nombre en texte, ou rien si vide | oui | à l'affichage |
| `cr-date-picker` | `value` (ISO) | la date ISO | oui | avant la 1re saisie |
| `cr-tag-input` | `values` | JSON des étiquettes | oui | avant le 1er ajout |
| `cr-search` | `value` | la valeur | oui | aucune (pas de réinitialisation) |
| `cr-otp` | `value` | `null` | jamais | toujours vide |
| `cr-card-input` | (champs internes) | `null` | jamais | vide (normal) |
| `cr-file-upload` | (fichiers) | `null` | jamais | vide (normal) |

Après la 002, la colonne « Valeur de départ » devient la même pour les 16 champs : la dernière valeur posée par la page.

## Transitions

```text
page pose v       → valeur = v, départ = v
personne saisit s → valeur = s                  (départ inchangé, crInput/crChange émis)
réinitialisation  → valeur = départ, touched = false, traces effacées (R6), error conservé, aucun signal
restauration r    → valeur = r                  (départ inchangé, touched inchangé, aucun signal)
groupe désactivé  → disabled = true (les 16 champs)
```

## Règles de validation

- Une valeur restaurée invalide n'affiche pas d'erreur avant interaction ou envoi : `touched` reste faux.
- Une valeur restaurée absente des choix d'une liste est ignorée (le champ garde sa valeur courante).
- Une date restaurée hors de l'intervalle permis est gardée et suit la validation habituelle.
- La date restaurée s'affiche dans le format de la langue courante, recalculé depuis la valeur ISO.
