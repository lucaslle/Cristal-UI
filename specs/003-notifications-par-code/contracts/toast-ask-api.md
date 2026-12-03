# Contrat : `toast()` et `ask()`

Exportés par `@cristal-ui/core` (et `@cristal-ui/core/dist/components`) et réexportés par `@cristal-ui/react`.

```ts
type ToastVariant = 'info' | 'success' | 'warning' | 'danger';
type ToastCloseReason = 'timeout' | 'dismiss' | 'action' | 'code';

interface ToastOptions {
  heading?: string;
  message?: string;
  variant?: ToastVariant;          // 'info' par défaut
  duration?: number;               // ms ; 0 = reste. Défaut : 5000, ou 0 pour 'danger' et avec action
  action?: { label: string; onAction: () => void };
}

interface ToastHandle {
  close(): void;
  closed: Promise<ToastCloseReason>;
}

declare function toast(options: ToastOptions): ToastHandle;

interface AskOptions {
  question: string;
  description?: string;
  confirmLabel?: string;           // « Confirmer » / « Confirm »
  cancelLabel?: string;            // « Annuler » / « Cancel »
}

declare function ask(options: AskOptions): Promise<boolean>;
```

## Garanties de `toast()`

| Garantie | Exigence |
|---|---|
| Un appel suffit, sans zone posée ni état tenu par la page. | FR-001, FR-005 |
| Même aspect et même accessibilité qu'un `cr-alert` dans un `cr-toaster` : icône, préfixe lu, annonce polie (immédiate pour `danger`), pas de prise de focus, Fermer, Échap, glissement, pause au survol et au focus, barre du temps. | FR-003 |
| Durées par défaut : 5 s, ou jusqu'à la fermeture pour `danger` et avec action. | FR-004 |
| 3 visibles au plus, la plus récente en bas, les autres dans l'ordre des appels. | FR-006 |
| Texte jamais interprété comme du contenu de page. | FR-007 |
| `closed` se résout une fois, avec la raison ; `close()` ferme aussi une notification en attente. | FR-008 |
| L'action est un bouton nommé par son libellé, atteignable au clavier, qui exécute `onAction` puis ferme avec `'action'`. Sa présence est annoncée. | FR-009, FR-010 |
| Côté serveur : aucun effet, `closed` se résout avec `'code'`. | FR-017 |
| Modale de Cristal ouverte : la notification est visible au-dessus d'elle et annoncée depuis la modale, mais ni fermable ni actionnable avant la fermeture de la modale. | Edge case, research R5 |

## Garanties de `ask()`

| Garantie | Exigence |
|---|---|
| Un appel suffit et répond `true` seulement par le bouton qui confirme. | FR-011 |
| Libellés par défaut dans la langue de la page. | FR-012 |
| Modale `role="alertdialog"`, nommée par la question et décrite par l'explication. Focus piégé, page inerte, défilement bloqué, Échap. | FR-013 |
| Focus sur Annuler à l'ouverture. À la fermeture, il revient à l'élément d'avant, sinon au début de `main`. | FR-014 |
| Une seule confirmation ouverte à la fois. | FR-015 |
| Côté serveur : répond `false` sans rien afficher. | FR-017 |

## Composants existants

`cr-toaster`, `cr-alert`, `cr-dialog` et `cr-confirm` gardent leur comportement quand on les pose à la main (FR-016). Les ajouts listés dans [data-model.md](../data-model.md) sont tous facultatifs.
