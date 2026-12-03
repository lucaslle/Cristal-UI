# Research : notifications et confirmation appelables par code

## R1. Noms des deux appels

**Decision** : `toast(options)` pour la notification, `ask(options)` pour la confirmation.

**Rationale** : `toast` est le nom de travail de la spec, et le terme le plus répandu dans les bibliothèques d'interface ; il ne masque aucune fonction du navigateur. `confirm` masquerait `window.confirm` à l'import, ce que la spec exclut ; `ask` est court et se lit bien : `if (await ask({ question: 'Vider le panier ?' }))`.

**Alternatives considered** : `notify` (moins connu, proche de l'API Notification du navigateur) ; `confirmDialog` ou `askConfirm` (plus longs, sans gain de clarté).

## R2. Où vivent les deux appels

**Decision** :
- **Code** : `packages/core/src/utils/toast.ts` et `packages/core/src/utils/ask.ts`.
- **Export depuis core** : `packages/core/src/index.ts`, comme `defineIcons`. Les deux appels se retrouvent ainsi dans `@cristal-ui/core` et `@cristal-ui/core/dist/components`.
- **Export depuis react** : `packages/react/src/index.ts` les réexporte depuis `@cristal-ui/core/dist/components`, comme le fait déjà `icons.tsx`.

**Rationale** : aucun composant fournisseur, et le même import dans une page sans framework, en React et en Next.js (FR-017).

## R3. Rendu serveur et composants pas encore définis

**Decision** :
- **Côté serveur** (`typeof document === 'undefined'`), `toast()` renvoie une poignée inerte, dont `closed` se résout aussitôt avec `'code'`, et `ask()` répond `false`. Aucun effet, aucune erreur.
- **Dans le navigateur**, les éléments sont créés avec `document.createElement`, même si `cr-alert` ou `cr-dialog` ne sont pas encore définis. Le navigateur les met à niveau dès leur définition, donc rien n'est perdu.
- `ask()` attend `customElements.whenDefined('cr-dialog')` avant d'ouvrir, puis `componentOnReady()`.

**Rationale** : couvre l'appel fait avant que les composants soient prêts (cas limite de la spec) sans code de file d'attente supplémentaire. Le paquet React définit tous les éléments à son import ; une page sans framework passe par le chargeur.

## R4. Zone de notifications et annonce

**Decision** :
- **Zone** : `toast()` réutilise le premier `cr-toaster` de la page, ou en crée un à la fin de `body` (FR-005).
- **Annonce** : la règle « zone annoncée vide avant le message » est déjà assurée par `cr-alert`, qui ouvre la notification 100 ms après son chargement.
- **Repère de page** : `cr-toaster` reçoit `role="region"` et un nom traduit, « Notifications ». Une personne au clavier ou au lecteur d'écran l'atteint par les repères pour activer une action (FR-009). C'est un ajout sans effet sur l'usage à la main.

## R5. Au-dessus d'une modale ouverte

Un essai dans Chromium, sur une page jetable avec une modale native ouverte puis une zone en `popover="manual"` affichée après elle, a montré :

- La zone en popover passe au-dessus du fond assombri de la modale : elle est visible.
- Elle reste inerte : le point du bouton renvoie à la modale, et le clic échoue. Une zone inerte n'est pas annoncée.

**Decision** :
- **Visible** : `cr-toaster` devient un `popover="manual"` affiché par `showPopover()`. À chaque nouvelle notification, il est remontré (`hidePopover()` puis `showPopover()`, sans rendu entre les deux) pour repasser au-dessus d'une modale ouverte depuis. Sans prise en charge des popovers, il garde la position fixe actuelle.
- **Annoncée** : les modales de Cristal (`cr-dialog`, `cr-drawer`, `cr-command-palette`) passent toutes par `syncDialog` (`utils/overlay.ts`). À l'ouverture, `syncDialog` pose une zone annoncée vide, masquée à l'écran, dans la balise `dialog` et l'inscrit dans une pile des modales ouvertes. Quand une notification arrive pendant qu'une modale est ouverte, `toast()` y écrit aussi son texte (préfixe, titre, message), selon le même niveau d'urgence.
- **Limite assumée** : tant que la modale est ouverte, la notification ne peut pas être fermée ni son action activée. Elle le redevient à la fermeture de la modale. Une modale native qui n'est pas de Cristal n'est pas couverte par l'annonce. La doc le dit.

**Alternatives considered** :
- Déplacer la zone dans la modale : rejeté, car le bandeau se déconnecte, perd son minuteur et sa position fixe dépend des transformations de la modale.
- Mettre les notifications en attente jusqu'à la fermeture de la modale : rejeté, car la spec demande qu'elles restent visibles.
- `ariaNotify()` : rejeté, l'API est trop récente pour être une garantie.

## R6. File d'attente et empilement

**Decision** :
- **File** : un tableau au niveau du module. Au plus 3 notifications créées par `toast()` sont dans la zone en même temps ; les suivantes attendent dans l'ordre des appels (FR-006).
- **Fermeture** : à chaque `crClose`, la notification est retirée de la zone et la suivante entre.
- **Bandeaux posés à la main** : ils ne comptent pas dans la limite, puisqu'ils appartiennent à la page.
- **Fermeture d'une notification en attente** : elle sort de la file sans jamais s'afficher, et `closed` se résout avec `'code'`.

La logique de file est une fonction pure, testée en unitaire : quelles notifications entrent, lesquelles attendent.

## R7. Raison de fermeture

**Decision** : `cr-alert` émet désormais `crClose` avec une raison en `detail`, sans changer le nom de l'événement :

| Raison | Origine |
|---|---|
| `'timeout'` | fin de la barre |
| `'dismiss'` | bouton Fermer, Échap ou glissement |
| `'code'` | `open` mis à `false` |

`toast()` traduit ces raisons pour son appelant (`timeout`, `dismiss`, `action`, `code`). L'action et `close()` sont suivis par `toast()` lui-même : il note la raison avant de fermer.

**Rationale** : c'est un ajout, car `detail` valait `undefined`. Les pages qui écoutent `crClose` ne cassent pas (FR-016).

## R8. Action dans la notification

**Decision** :
- **Emplacement** : `cr-alert` reçoit un emplacement `action`, rendu après le texte et hors de la zone annoncée. `toast()` y place un `cr-button size="s" variant="secondary"` avec le libellé de l'action. Au clic, la fonction prévue s'exécute, puis la notification se ferme avec la raison `action` (FR-009).
- **Annonce** : quand un élément occupe l'emplacement `action`, `cr-alert` ajoute dans la zone annoncée un texte masqué, « Action disponible : Annuler » (`alertAction` dans les messages fr et en, FR-010).
- **Durée** : sans durée précisée, une notification avec action reste jusqu'à sa fermeture (FR-004).

## R9. Texte jamais interprété

**Decision** :
- **Titre** : il passe par la propriété `heading`, que Stencil rend comme du texte.
- **Message** : c'est un nœud texte (`document.createTextNode`).
- **Libellé de l'action** : il passe par `textContent`.
- **Aucun `innerHTML`** (FR-007). Un test e2e vérifie qu'un message `<img src=x onerror=…>` s'affiche tel quel.

## R10. Confirmation par code

**Decision** :
- **La modale** : `ask()` crée un `cr-dialog` ajouté à `body` :
  - la question en `label` ;
  - l'explication en `description` ;
  - deux `cr-button` dans l'emplacement `footer`, « Annuler » (`secondary`) puis le bouton qui confirme (principal) ;
  - `closeOnBackdrop` vrai.
- **Deux propriétés ajoutées à `cr-dialog`** :
  - `alert` : la balise `dialog` prend `role="alertdialog"`, ce qui l'annonce comme une demande de confirmation ;
  - `description` : un texte rendu dans le shadow DOM et relié par `aria-describedby`.

  Ce sont des ajouts sans effet sur l'existant.
- **Réponse** : oui seulement par le bouton qui confirme. Annuler, Échap, un clic à côté ou toute autre fermeture donnent non.
- **Focus à l'ouverture** : il va sur Annuler. `ask()` le pose après `componentOnReady()` et une image.
- **Focus à la fermeture** : `ask()` retient l'élément qui avait le focus, en descendant dans les shadow roots. Il le refocalise s'il est encore dans la page, sinon il se rabat sur `main` (avec `tabindex="-1"` le temps du focus), puis sur `body`.
- **Une seule à la fois** : les demandes s'enchaînent sur une promesse (FR-015).
- **Après la réponse** : le `cr-dialog` est retiré de la page.

**Alternatives considered** : un nouveau composant `cr-ask` (rejeté : il dupliquerait `cr-dialog`) ; `window.confirm` (rejeté : ni style, ni langue, ni accessibilité maîtrisés).

## R11. Tests

**Decision** :
- **Vitest** : la file d'attente (R6) et les durées par défaut (FR-004).
- **Playwright** : une page `/notifications` dans le playground, sans `cr-toaster` posé, avec un bouton par scénario. Un fichier par user story :
  - `toast.spec.ts` ;
  - `ask.spec.ts` ;
  - `toast-action.spec.ts` ;
  - `toast-close.spec.ts`.
- **axe** : 1 puis 3 notifications, avec et sans action, et la confirmation ouverte, en thème clair et sombre (FR-019).
- **Non-régression** : les tests actuels du bandeau, de la zone, de la modale et de la confirmation en une ligne restent inchangés (SC-006).

## R12. Publication

**Decision** : un changeset `minor` pour `@cristal-ui/core` et `@cristal-ui/react`, en français et en anglais. Il annonce les deux nouveaux appels, et trois ajouts aux composants existants :
- l'emplacement `action` et le `detail` de `crClose` sur `cr-alert` ;
- les propriétés `alert` et `description` sur `cr-dialog` ;
- le repère et le popover de `cr-toaster`.
