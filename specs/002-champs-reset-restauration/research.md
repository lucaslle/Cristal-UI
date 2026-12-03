# Research : réinitialisation et restauration des champs

## R1. Mécanisme de restauration

**Decision** : chaque champ restaurable donne au navigateur un état à mémoriser en second argument de `setFormValue(value, state)`, et le relit dans `formStateRestoreCallback(state, mode)`. Stencil 4.45.2 relaie ce rappel (présent dans `@stencil/core/internal/client`).

**Rationale** : c'est le mécanisme standard des éléments associés aux formulaires, celui qu'utilise le navigateur pour les champs natifs. Un essai dans Chromium (page HTML, élément défini 500 ms après le chargement, navigation par lien puis `page.goBack()` dans Playwright) a montré :

- le rappel est appelé avec `mode = 'restore'` même quand l'élément est défini après la fin du chargement, ce qui est le cas des champs Cristal hydratés par Next.js ;
- il arrive après `connectedCallback`, donc après la lecture des attributs ;
- Playwright recharge la page au retour (`pageshow persisted=false`) : le cache de pages n'intervient pas, et le test e2e exerce bien la restauration.

**Alternatives considered** : `sessionStorage` géré par Cristal (rejeté : il faudrait une clé stable par champ, et la donnée vivrait hors du cycle de vie du navigateur) ; laisser la restauration à l'application (rejeté : c'est l'écart avec les champs natifs que la spec corrige).

## R2. Forme de l'état mémorisé

**Decision** : l'état est toujours une chaîne.

| Valeur du champ | État |
|---|---|
| texte, date ISO, nombre | la valeur en texte (identique à la valeur envoyée) |
| case à cocher, interrupteur | `'true'` ou `'false'`, pour restaurer aussi une case décochée |
| liste à choix multiple, étiquettes | tableau en JSON |

**Rationale** : une chaîne suffit à tous les cas et se relit sans connaître le nom du champ. Pour la case à cocher, la valeur envoyée est `null` quand elle est décochée : sans état explicite, le navigateur ne mémoriserait rien et une case cochée au départ puis décochée reviendrait cochée.

**Alternatives considered** : `FormData` pour les valeurs multiples (rejeté : il faut le nom du champ pour la relire, et `name` est facultatif).

## R3. Champs sensibles

**Decision** : la carte bancaire, le code à usage unique, le dépôt de fichiers et le champ texte en `type="password"` passent `null` comme état et n'implémentent pas de restauration.

**Rationale** : l'essai R1 montre qu'avec un état `null`, le navigateur n'appelle pas le rappel. Rien n'est donc confié à l'historique pour ces champs. Pour le mot de passe, l'état est `null` dès que `type` vaut `password`, même si le type change ensuite.

**Alternatives considered** : mémoriser puis ignorer à la restauration (rejeté : la donnée sensible serait quand même écrite dans l'historique du navigateur).

## R4. Valeur de départ : « dernière valeur posée par la page »

**Decision** : chaque champ retient sa valeur de départ au premier rendu, puis la met à jour dans un `@Watch` sur sa propriété de valeur, sauf quand le changement vient de la personne ou de la restauration. Les gestionnaires de saisie posent la valeur au travers d'une petite fonction partagée qui lève un drapeau le temps de l'affectation. Les `initialValue ??= this.value` actuels disparaissent.

**Rationale** : Stencil appelle les `@Watch` de façon synchrone dans le setter de la propriété, une fois le composant chargé. Le drapeau suffit donc à distinguer la page de la personne, sans comparer les valeurs. Une écriture de la page identique à la valeur affichée ne déclenche pas le `@Watch` (Stencil ignore une valeur inchangée), ce qui donne la règle de la spec sans code de plus.

**Alternatives considered** :
- Comparer la nouvelle valeur à la dernière valeur émise par la personne (rejeté : faux quand la page pose exactement la valeur que la personne vient de saisir).
- Un Mixin commun (rejeté : la propriété surveillée change de nom selon le champ, `value`, `checked` ou `values`, et les décorateurs ne prennent pas de nom calculé).

À vérifier dans la première tâche : un test unitaire sur la fonction partagée, et un test e2e « valeur posée après l'affichage, saisie, réinitialisation » sur les 16 champs.

## R5. Groupe de champs désactivé

**Decision** : `cr-search` reçoit `formDisabledCallback(disabled) { this.disabled = disabled; }`, comme les 15 autres champs.

**Rationale** : c'est le comportement existant ailleurs, sur 2 lignes.

## R6. Traces de la saisie précédente

**Decision** : `formResetCallback` remet aussi à zéro l'état propre à chaque champ. La liste vient de la lecture du code et sera complétée par le test e2e :

| Champ | À effacer en plus de la valeur et de `touched` |
|---|---|
| `cr-input` | `filled` (indication « Complété pour vous ») |
| `cr-date-picker` | texte saisi, recalculé depuis la valeur (existant) |
| `cr-quantity` | brouillon et sens d'animation (existant) |
| `cr-tag-input` | texte en cours de saisie et annonce en attente |
| `cr-select` | texte de recherche de la liste |
| `cr-file-upload` | fichiers refusés et message d'état (existant) |
| `cr-search` | rien de plus que la valeur et `touched` |

Le message `error` posé par le code n'est jamais touché (FR-006) : c'est une propriété de la page.

## R7. Aucun signal pendant la réinitialisation et la restauration

**Decision** : les deux rappels affectent la valeur directement, sans passer par les gestionnaires de saisie : aucun `crInput` ni `crChange` n'est émis. C'est déjà le cas pour la réinitialisation.

## R8. Enveloppes React et champs contrôlés

**Decision** : un champ qui reçoit `value` (ou `checked`) en React suit la page. L'enveloppe repose la propriété après l'hydratation, donc après la restauration, et la valeur de la page l'emporte, comme pour un champ natif contrôlé par React. La restauration profite aux champs non contrôlés et aux pages HTML. La doc le dit.

**Rationale** : `@lit/react` affecte chaque propriété fournie dans un `useLayoutEffect` après le rendu. Le champ ne peut pas savoir si la page réaffirme sa valeur initiale ou en pose une nouvelle. Ignorer cette écriture désynchroniserait l'état de l'application et la valeur affichée, sans signal pour les réconcilier (FR-011).

**Alternatives considered** : ignorer une écriture égale à la valeur de départ juste après une restauration (rejeté : l'état React et la valeur affichée divergeraient en silence).

**Conséquence pour les tests** : la démo de restauration n'utilise aucune valeur contrôlée.

## R9. Tests

**Decision** :

- **Playwright, Chromium seul.** C'est le seul navigateur installé et configuré dans `playground/next`.
- **Une page dédiée `/champs/restauration`.** Elle contient les 16 champs sans valeur contrôlée et un lien plein vers une seconde page.
- **Le scénario de restauration** : remplir, suivre le lien, `page.goBack()`, puis lire la valeur affichée et la valeur envoyée (`FormData`).
- **La réinitialisation** se teste sur la page `/champs` existante (spec 001).
- **Une valeur posée après l'affichage** est simulée en posant la propriété depuis `page.evaluate`.

Les tests de la spec 001 restent inchangés (SC-006).

## R10. Taille des fichiers

**Decision** : 5 champs sont proches de 200 lignes : `cr-segmented` (198), `cr-date-picker` (197), `cr-select` (194), `cr-search` (193) et `cr-quantity` (191). La fonction partagée de R4 et l'état de R2 sont écrits dans `utils/field-memory.ts` pour limiter l'ajout à 3 à 6 lignes par champ. Si un fichier dépasse quand même, une extraction est faite avant l'ajout, comme dans la spec 001 (rendu ou calcul vers `utils/`).

## R11. Publication

**Decision** : un changeset `patch` pour `@cristal-ui/core` et `@cristal-ui/react`, rédigé en français et en anglais (spec 012). Aucune API n'est ajoutée ni retirée : seuls des comportements sont corrigés.
