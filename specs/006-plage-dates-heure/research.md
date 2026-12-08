# Research : plage de dates et sélecteur d'heure

Constat au démarrage du plan (branche principale après la spec 005) :

- **`cr-date-picker`** (199 lignes) s'appuie sur des briques partagées :
  - `utils/date.ts` : `fromIso`, `toIso`, `parseDate` (ordre de la langue, séparateurs libres), `formatDate`, `formatLong`, `dateProblem` (format, bornes, obligatoire), `dateForKey` (clavier de la grille), dates en UTC, sans décalage de fuseau ;
  - `utils/date-field.tsx` : `DateBox` (saisie et bouton) et `calendarPopup` ;
  - `utils/calendar-view.tsx` : `CalendarPanel`, dialogue du motif Date Picker Dialog (piège de Tab, Échap), grille `role="grid"` avec `aria-selected` sur le jour choisi ;
  - messages `dateHint`, `dateFormat`, `dateRange`, `dateChoose`, `dateChange`, `firstDay`.
- **Plusieurs valeurs envoyées** : `cr-card-input` passe un `FormData` à `setFormValue` (`name`, `name-expiry`, `name-cvc`).
- **Listes** : `utils/listbox.ts` (`keyMove`, `revealInList`, `followAnchor`), `utils/listbox-view.tsx` (`OptionList`), `utils/popup.ts` (`createPopup`) ; `cr-select` suit le motif combobox « select-only ».
- **Réglages communs** : `Mixin(fieldProps)`, `FieldHeader`, `describedBy`, `setFieldValidity`, `handleInvalid`, `byField` et `restore` (spec 002).
- **Tests communs des champs** : `playground/next/tests/fields.ts` liste les 16 champs ; une dizaine de suites (`fields-*.spec.ts`, `field-states`, `field-error`) les parcourent tous. Ajouter un champ à la liste lui applique les règles des specs 001 et 002.
- **Captures** : `FIELDS` (spec 011) capture chaque champ en s, m et l.

## R1. Deux composants

**Decision** : `cr-date-range` et `cr-time-picker`, chacun `formAssociated`, `extends Mixin(fieldProps)`, avec `FieldHeader` comme les 16 autres.

- Ils réutilisent les briques du sélecteur de date et de la liste, sans les dupliquer. Ce qui doit être partagé est extrait ou étendu (R3, R7).
- `cr-date-picker` ne change pas de comportement (SC-006) ; seul `CalendarPanel` reçoit des propriétés facultatives.

**Alternatives considered** : un mode `range` sur `cr-date-picker` : sa valeur deviendrait double, ses événements aussi, et ses 199 lignes déborderaient. Deux composants gardent chaque API simple.

## R2. La valeur de la plage

**Decision** : deux propriétés, `start` et `end` (ISO AAAA-MM-JJ, chaînes vides sans date), plus `min` et `max` comme le sélecteur de date.

- **Formulaire** : un `FormData` avec `name-start` et `name-end`, comme les parties de la carte bancaire (hypothèse de la spec). Rien n'est envoyé si les deux sont vides.
- **Signaux** (`crInput`, `crChange`) : `detail` vaut `{ start, end }`.
- **Restauration** (spec 002) : l'état sauvegardé est le `FormData` ; `formStateRestoreCallback` relit les deux entrées.
- **Valeur posée par le code avec une fin avant le début** : affichée telle quelle, avec le message d'ordre (cas limite), jamais corrigée en silence.

**Alternatives considered** :
- **Une valeur unique `2025-03-01/2025-03-15`** (intervalle ISO 8601) : un seul attribut, mais l'application doit couper la chaîne, et le formulaire n'enverrait qu'un champ.
- **Un tableau** : impossible en attribut HTML.

## R3. Saisie et calendrier de la plage

**Decision** :

- **Deux saisies** dans une même boîte, séparées par un tiret décoratif, puis un bouton qui ouvre le calendrier. Chacune réutilise `parseDate` et `formatDate` : mêmes formats que le sélecteur de date (SC-004).
- **Noms accessibles** (FR-007) : `aria-labelledby="label from"` et `aria-labelledby="label to"`, avec deux libellés masqués « du » et « au » (« Période de commande, du »). Le format attendu est rappelé une fois sous le libellé et relié aux deux saisies.
- **Calendrier** : `CalendarPanel` reçoit une période facultative (`range: { start, end }`).
  - Les jours de la période ont `aria-selected="true"`, et la grille porte `aria-multiselectable`.
  - Le début et la fin sont annoncés par leur nom (« samedi 1 mars 2025, début de la période »).
  - À l'œil, sans la couleur seule : début et fin en pastilles pleines aux bouts arrondis, jours compris sur une bande continue. Le jour sous le pointeur prévisualise la fin.
- **Choix au calendrier** (FR-004) : le premier jour pose le début et vide la fin ; le second forme la période, remise dans l'ordre, et ferme le calendrier. Calcul pur dans `utils/date-range.ts`.
- **Fermer après le seul début** : le début reste, la fin reste vide ; l'erreur « fin manquante » n'apparaît qu'en quittant le champ ou à l'envoi (cas limite).

**Alternatives considered** : un second `CalendarPanel` dédié. Mais le calendrier fait déjà 133 lignes avec son piège de Tab et son clavier, et la plage n'y ajoute que l'état des jours.

## R4. Messages d'erreur de la plage

**Decision** : `rangeProblem(start, end, locale, m, required, min, max)` dans `utils/date-range.ts` applique `dateProblem` à chaque saisie, puis :

1. obligatoire et une seule date : « Saisissez la date de début. » ou « Saisissez la date de fin. » ;
2. fin avant début : « La date de fin doit suivre la date de début. » (`rangeUnderflow` sur la fin).

Une période d'un seul jour est valide. Le message vise la saisie fautive : c'est elle qui reçoit le focus à l'envoi (`setFieldValidity` avec cet élément).

## R5. Raccourcis de période

**Decision** :

- **Prêts à l'emploi** : la propriété `presets` les choisit, par mots-clés séparés par des espaces : `today`, `last-7-days`, `last-30-days`, `this-month`, `last-month`. Absente, aucun raccourci (hypothèse de la spec).
- **Propres à l'application** : des enfants `<option value="2025-01-08/2025-02-04">Soldes d'hiver</option>`. La valeur est un intervalle ISO 8601, lu par `readOptions` comme les options du menu et de la liste.
- **Calculs** (`presetRange(key, today)`) :
  - « 7 derniers jours » : d'aujourd'hui − 6 à aujourd'hui, inclus (hypothèse de la spec) ;
  - « 30 derniers jours » : d'aujourd'hui − 29 à aujourd'hui ;
  - « Ce mois-ci » : du 1er à aujourd'hui ;
  - « Mois dernier » : du 1er au dernier jour du mois précédent ; en janvier, décembre de l'année précédente.
- **Affichage** : une liste de boutons à côté de la grille (au-dessus sur un écran étroit).
  - Le raccourci qui correspond à la période porte `aria-pressed="true"` et une coche.
  - Celui qui sort de l'intervalle permis est `aria-disabled` et annoncé indisponible.
  - En choisir un remplit les deux dates et ferme le calendrier (FR-010, SC-003 : deux actions).
- **Dans le piège de Tab du calendrier** : raccourcis, mois précédent, mois suivant, jour focalisable.

## R6. L'heure : format et saisie tolérante

**Decision** : `utils/time.ts`, sans dépendance.

- **Valeur, `min`, `max`** : HH:MM sur 24 heures (FR-011). `step` en minutes (30 par défaut) pour la liste.
- **Affichage** : `Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' })` en UTC sur une date fixe. Cela donne « 14:30 » en `fr-FR` et « 2:30 PM » en `en-US`, et minuit « 12:00 AM », midi « 12:00 PM » en anglais.
- **Format rappelé** : « Format : HH:MM » / « Format: HH:MM AM/PM ».
- **Lecture** (`parseTime(text)`) : heures et minutes séparées par `:`, `h`, `.`, une espace, ou rien (« 1430 », « 930 »), « 14 » seul, et un suffixe `am`/`pm` (avec ou sans points, majuscules ou non) quelle que soit la langue. 12 AM vaut 00, 12 PM vaut 12. Heures au-delà de 23, minutes au-delà de 59, ou « 13 pm » : refusées.
- **Problèmes** (`timeProblem`) : format (« Saisissez une heure valide au format HH:MM. »), bornes (« Choisissez une heure entre 09:00 et 19:00. », bornes affichées dans la langue), obligatoire.

## R7. La liste des horaires : combobox éditable

**Decision** : motif « combobox » de l'APG avec liste, sans autocomplétion (`aria-autocomplete="none"`).

- La saisie porte `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`. Un bouton voisin (icône horloge) ouvre la liste.
- **Clavier** : Flèche bas et Alt+Flèche bas ouvrent ; flèches, Début, Fin, Page haut et Page bas parcourent ; Entrée choisit ; Échap ferme ; Tab ferme sans choisir. Le focus reste dans la saisie.
- **Horaires** : `timeSlots(min ?? 00:00, max ?? 23:59, step)` ; l'horaire le plus proche de l'heure saisie est mis en avant à l'ouverture (US3.4).
- **Saisie hors liste** : une heure tapée qui n'est pas proposée (14:10) reste acceptée (cas limite).
- **Réutilisé** : `createPopup`, `OptionList` (rendu, coche de l'option choisie), `keyMove`, `revealInList`, l'aspect de `global/popup.css` et ses animations, coupées avec « réduire les animations ».

**Alternatives considered** : `<input type="time">` natif. Son format suit le navigateur plutôt que la page, il ne propose pas de liste d'horaires bornés et s'habille mal, sans compter les écarts entre navigateurs.

## R8. Réglages communs (US4)

**Decision** : comme les 16 champs.

- `Mixin(fieldProps)` et `FieldHeader` ; signaux `crInput` et `crChange` ; zones `label`, `control`, `hint`, `error`, `button` ; slots `start` et `end` dans la boîte.
- États stylables par `fieldStates` (spec 008) : vide si aucune valeur, `open` avec calendrier ou liste.
- Réinitialisation et restauration par `formResetCallback`, `formStateRestoreCallback` et `restore`.
- **Taille** : `field-size.css` ; la boîte de la plage a la hauteur d'un champ simple.
- **Densité** (spec 009) : les deux champs lisent `--cr-field-height`, et suivent donc la densité sans rien de plus.
- **Tests** : les deux balises sont ajoutées à `playground/next/tests/fields.ts` (avec leur interaction, leur valeur de page et leur boîte). Toutes les suites communes s'appliquent, et SC-001 vaut 18 sur 18.

## R9. Tests, captures, doc

- **Vitest** : `date-range.test.ts` (ordre, choix au calendrier, raccourcis à date fixe, fin de mois, janvier, problèmes) et `time.test.ts` (saisies tolérantes fr et en, minuit et midi, refus, créneaux, horaire le plus proche, problèmes). Les dates passent en paramètre ; aucun test ne dépend du jour réel.
- **e2e** :
  - `date-range.spec.ts` et `time-picker.spec.ts`, sur la page des champs ;
  - horloge figée par `page.clock` pour les raccourcis ;
  - axe dans 6 états et calendrier ou liste ouverts, 2 thèmes (SC-005).
- **SC-004** : un même jeu de saisies passé au sélecteur de date et à la plage donne le même affichage (test e2e paramétré).
- **SC-006** : `date-picker.spec.ts` passe sans modification ; les captures du sélecteur de date restent identiques.
- **Captures** : les deux champs en s, m et l (`FIELDS`), plus le calendrier de plage ouvert et la liste d'heures ouverte (overlays).
- **Doc** : « Plage de dates » et « Sélecteur d'heure » dans « Formulaires », en français et en anglais ; la page « Formulaires » passe à 18 champs (FR-017).
