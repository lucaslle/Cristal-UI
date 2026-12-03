# Data model : notifications et confirmation par code

## Notification (`ToastOptions`, interne : une entrée de file)

| Champ | Type | Règle |
|---|---|---|
| `heading` | `string?` | Titre. `heading` ou `message` obligatoire. |
| `message` | `string?` | Texte du message, toujours affiché comme du texte. |
| `variant` | `'info' \| 'success' \| 'warning' \| 'danger'` | `'info'` par défaut. `danger` est annoncé aussitôt, les autres poliment. |
| `duration` | `number?` (ms) | Défaut : 5000, ou 0 (reste) pour `danger` et pour une notification avec action. `0` : reste jusqu'à sa fermeture. |
| `action` | `{ label: string; onAction: () => void }?` | Une seule action. Le libellé est obligatoire. |

**États** :

```text
en attente ──(place libre)──▶ affichée ──(fermeture)──▶ fermée
     └────────────(close() par le code)────────────────▶ fermée
```

**Raisons de fermeture** : `'timeout'`, `'dismiss'` (bouton Fermer, Échap ou glissement), `'action'` et `'code'` (`close()`, ou appel côté serveur). La raison est donnée une seule fois.

## Poignée de notification (`ToastHandle`, renvoyée par `toast()`)

| Membre | Type | Règle |
|---|---|---|
| `close()` | `() => void` | Ferme la notification, affichée ou en attente. Sans effet si elle est déjà fermée. |
| `closed` | `Promise<ToastCloseReason>` | Se résout une seule fois, avec la raison. |

## File d'attente (module)

- `visible` : les notifications de `toast()` présentes dans la zone, au plus 3.
- `waiting` : les suivantes, dans l'ordre des appels.
- À chaque fermeture, la plus ancienne en attente entre. Les bandeaux posés à la main ne comptent pas.

## Demande de confirmation (`AskOptions`)

| Champ | Type | Règle |
|---|---|---|
| `question` | `string` | Obligatoire. Titre de la modale et nom annoncé. |
| `description` | `string?` | Explication, annoncée comme description. |
| `confirmLabel` | `string?` | « Confirmer » ou « Confirm » selon la langue de la page. |
| `cancelLabel` | `string?` | « Annuler » ou « Cancel ». |

**Réponse** : `Promise<boolean>`. Vrai seulement par le bouton qui confirme.

**File** : une seule confirmation ouverte. Les suivantes attendent la réponse à la précédente.

## Ajouts aux composants existants

| Composant | Ajout | Effet sur l'existant |
|---|---|---|
| `cr-alert` | emplacement `action` ; texte masqué « Action disponible : … » s'il est occupé ; `crClose` avec `detail` (`'timeout'`, `'dismiss'` ou `'code'`) | aucun : `detail` valait `undefined` |
| `cr-toaster` | `role="region"` et nom « Notifications » ; `popover="manual"` affiché au chargement, remontrable | aucun visuellement ; passe au-dessus d'une modale ouverte avant lui |
| `cr-dialog` | `alert` (`role="alertdialog"`) ; `description` (texte relié par `aria-describedby`) | aucun par défaut |
| `utils/overlay.ts` | pile des modales ouvertes et zone annoncée masquée dans chacune | aucun visuellement |
