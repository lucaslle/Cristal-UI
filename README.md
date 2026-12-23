# Cristal

Bibliothèque de Web Components (Stencil) utilisable dans React et Next.js, préfixe `cr-`.

Documentation : https://lucaslle.github.io/Cristal-UI/

## Installation

```bash
npm install @cristal-ui/react
```

Un seul paquet : il apporte les composants (`@cristal-ui/core`) et les tokens. Importer les tokens une seule fois, à la racine de l'application (`app/layout.tsx` avec Next, `main.tsx` avec React) :

```tsx
import '@cristal-ui/react/tokens.css';
```

Sans React, installer `@cristal-ui/core` et `@cristal-ui/tokens`, puis importer `@cristal-ui/tokens/tokens.css`.

### Avant la publication sur npm

Générer les archives (`pnpm --filter @cristal-ui/react --filter @cristal-ui/core --filter @cristal-ui/tokens exec pnpm pack`), les copier dans le projet, puis déclarer `@cristal-ui/react` et dire à npm où trouver ses dépendances encore non publiées :

```json
{
  "dependencies": { "@cristal-ui/react": "file:vendor/cristal-ui-react-0.0.0.tgz" },
  "overrides": {
    "@cristal-ui/core": "file:vendor/cristal-ui-core-0.0.0.tgz",
    "@cristal-ui/tokens": "file:vendor/cristal-ui-tokens-0.0.0.tgz"
  }
}
```

Une fois Cristal publié, le bloc `overrides` disparaît.

## Thème

Une ligne suffit pour donner votre couleur à toute l'application ; les nuances (survol, fond clair, texte lisible, focus) sont calculées automatiquement :

```css
:root {
  --cr-color-primary: #e11d48;
}
```

Pour un thème limité à une zone : classe `cr-theme` sur le conteneur et `--cr-color-primary` redéfinie dessus. Un générateur avec vérification des contrastes est disponible sur la page « Thème » de la documentation.

### Thème sombre

Optionnel : importer `@cristal-ui/react/tokens-dark.css` après `tokens.css`, puis poser `data-theme="dark"` sur `<html>` (ou la classe `cr-theme-dark` sur un conteneur). Sans l'attribut, rien ne change, même si le système est en mode sombre. La couleur principale reste celle de votre marque ; le texte, le focus et les indicateurs passent à une nuance claire de cette couleur, avec les mêmes contrastes que le thème clair (4,5:1 pour le texte, 3:1 pour les bordures et le focus).

```ts
import '@cristal-ui/react/tokens.css';
import '@cristal-ui/react/tokens-dark.css';
```

## Langue

Les textes intégrés aux composants (messages d'erreur, boutons « Next », annonces pour les lecteurs d'écran…) sont en **anglais par défaut**. Ils passent en français dès que le composant ou un de ses parents porte `lang="fr"`, en général la page entière :

```html
<html lang="fr">
```

`lang` peut aussi être posé sur une seule zone (`<section lang="en">`) ou un seul composant.

## Utilisation

### React

```tsx
import { CrButton } from '@cristal-ui/react';

<CrButton onClick={save}>Enregistrer</CrButton>
```

### Next.js

Dans un composant serveur, importer depuis `@cristal-ui/react/ssr` : le composant est rendu côté serveur, sans flash au chargement.

```tsx
import { CrButton } from '@cristal-ui/react/ssr';
```

Dans un composant client (`'use client'`), importer depuis `@cristal-ui/react`.

## Composants

### `cr-button`

| Propriété | Valeurs | Défaut |
|---|---|---|
| `variant` | `primary`, `secondary`, `outline`, `link` | `primary` |
| `size` | `xs` (30px), `s` (36px), `m` (40px), `l` (48px) | `m` |
| `type` | `button`, `submit`, `reset` | `button` |
| `disabled` | booléen | `false` |
| `loading` | booléen | `false` |
| `fullWidth` | booléen | `false` |
| `href`, `target` | adresse : le bouton devient un vrai lien (Ctrl+clic, clic molette, nouvel onglet natifs) ; `rel="noopener noreferrer"` ajouté avec `_blank` | |

Icônes : `slot="start"` (avant le texte) et `slot="end"` (après le texte).

### `cr-icon-button`

Bouton réduit à une icône (slot par défaut, avec `aria-hidden="true"`). `label` est obligatoire : il nomme le bouton et s'affiche en infobulle au survol et au focus clavier (Échap la masque).

| Propriété | Valeurs | Défaut |
|---|---|---|
| `label` | texte (obligatoire) | |
| `variant` | `ghost`, `primary`, `secondary`, `outline` | `ghost` |
| `size` | `xs` (30px), `s` (36px), `m` (40px), `l` (48px) | `m` |
| `shape` | `square`, `round` | `square` |
| `toggle`, `pressed` | bascule annoncée enfoncée ou non, `onCrToggle` | `false` |
| `badge` | pastille ajoutée au nom lu : « Notifications (3) » | |
| `tooltip`, `tooltipPlacement` | infobulle ; `top`, `bottom`, `start`, `end` | `true`, `top` |
| `type`, `disabled`, `loading`, `href`, `target` | comme `cr-button` | |

```tsx
<CrIconButton label="Ajouter aux favoris" toggle pressed={liked} onCrToggle={(e) => setLiked(e.detail)}>
  <Heart aria-hidden="true" />
</CrIconButton>
```

### Confirmation en une ligne : `cr-confirm`

Entoure le bouton d'une action à risque : au clic, il laisse sa place à `question` et à deux boutons, celui qui confirme (`confirmLabel`, « Confirmer » par défaut) et Annuler (`cancelLabel`). Le focus va sur Annuler ; Échap, Annuler ou un focus qui part ailleurs rendent le bouton. L'action s'exécute dans `onCrConfirm`.

```tsx
<CrConfirm question="Supprimer ce fichier ?" confirmLabel="Supprimer" onCrConfirm={supprimer}>
  <CrButton variant="outline">Supprimer</CrButton>
</CrConfirm>
```

### Infobulle : `cr-tooltip`

Court texte d'aide (`text`, obligatoire) autour d'un seul élément focalisable : bouton ou lien natif, `cr-button`. Elle s'affiche au focus clavier et au survol, reste survolable et se ferme avec Échap ; le texte décrit aussi le déclencheur pour les lecteurs d'écran. `placement` : `top` (défaut), `bottom`, `start`, `end`. Elle grandit depuis le déclencheur avec un léger rebond.

```tsx
<CrTooltip text="Copie l'adresse de la page">
  <CrButton variant="outline">Copier le lien</CrButton>
</CrTooltip>
```

### Champs de formulaire : `cr-input`, `cr-select`, `cr-checkbox`

Ils participent au `<form>` parent comme des champs natifs (valeur envoyée, validation, réinitialisation). Le libellé est obligatoire et rendu par le composant. Les erreurs de saisie (champ obligatoire vide, e-mail mal formé…) s'affichent automatiquement en français ; `error` remplace le message automatique.

| Propriété | Composants | Description |
|---|---|---|
| `label` | tous | libellé (obligatoire) |
| `name` | tous | nom envoyé avec le formulaire |
| `value` | tous | valeur (`cr-checkbox` : valeur envoyée si cochée, `on` par défaut) |
| `hint` | tous | texte d'aide, lu par les lecteurs d'écran |
| `error` | tous | message d'erreur : bordure rouge, `aria-invalid`, lu par les lecteurs d'écran |
| `required`, `disabled` | tous | comme les champs natifs |
| `error-animation` | tous, et `cr-textarea`, `cr-otp`, `cr-tag-input`, `cr-card-input`, `cr-radio-group`, `cr-date-picker`, `cr-quantity`, `cr-file-upload` | anime l'erreur quand elle apparaît et à chaque envoi refusé : `none` (par défaut), `zigzag`, `pop`, `drop`, `echo`, `jitter` ou `wobble` ; immobile quand l'utilisateur réduit les animations |
| `type` | `cr-input` | `text`, `email`, `password`, `number`, `tel`, `url`, `search` |
| `placeholder` | `cr-input`, `cr-select` | texte indicatif / texte affiché tant qu'aucune option n'est choisie |
| `autocomplete` | `cr-input` | comme le champ natif |
| `checked`, `indeterminate` | `cr-checkbox` | état de la case |
| `multiple`, `values` | `cr-select` | choix multiple ; `values` est le tableau des valeurs choisies |
| `searchable` | `cr-select` | champ de recherche en haut de la liste |
| `strength` | `cr-input` | jauge de sécurité du mot de passe |
| `completions` | `cr-input` | suggestions affichées en gris, acceptées avec flèche droite |
| `remote`, `loading` | `cr-select` | recherche côté serveur (avec `searchable`) : pas de filtre local, `onCrSearch` donne le texte tapé ; `loading` affiche « Recherche en cours… » |

Événements : `onCrInput` (`cr-input`, à chaque frappe), `onCrSearch` (`cr-select` avec `remote`, 300 ms après la dernière frappe) et `onCrChange` (tous). La valeur est dans `event.detail`.

```tsx
<CrSelect label="Pays" name="country" placeholder="Choisir un pays" required>
  <option value="fr">France</option>
  <option value="be">Belgique</option>
</CrSelect>
```

### Grille déplaçable : `cr-grid-layout`, `cr-grid-item`

Grille d'éléments (pour composer un tableau de bord, par exemple) déplacés par leur poignée (ou en maintenant le clic sur la carte) et redimensionnés par leur coin ; les autres s'écartent puis tout se tasse vers le haut. Au clavier : flèches pour déplacer, Maj + flèches pour la taille.

```tsx
<CrGridLayout columns={12} rowHeight={80} storageKey="mon-tableau" onCrLayoutChange={(e) => save(e.detail)}>
  <CrGridItem id="ventes" label="Ventes" x={0} y={0} w={4} h={2}>…</CrGridItem>
</CrGridLayout>
```

### Champs spécialisés

| Composant | Rôle |
|---|---|
| `cr-textarea` | texte sur plusieurs lignes qui grandit d'une ligne à la fois (`rows`, `maxRows`, slot `end`) |
| `cr-otp` | code à usage unique, une case par chiffre (`length`, `onCrComplete`) ; `animation` choisit l'effet : `pop` (par défaut), `bounce`, `stretch`, `spin`, `merge`, `zoom` ou `tint` |
| `cr-card-input` | carte bancaire : numéro groupé, puis expiration et CVC (`name`, `name-expiry`, `name-cvc`) ; `preview` ajoute une carte dessinée qui se remplit et se retourne, `holder` le champ Titulaire ; `variant="card"` fait tout saisir directement sur la carte |
| `cr-tag-input` | étiquettes ajoutées avec Entrée ou virgule, retirées avec × (`values`, `onCrChange`) |

### Interrupteur : `cr-switch`

Active ou désactive un réglage, avec effet immédiat : case native avec `role="switch"`, `label` obligatoire, `name`, `value` (`on` par défaut), `checked`, `disabled`. La pastille s'étire en glissant et sa croix devient une coche. Événement `onCrChange`.

```tsx
<CrSwitch label="Notifications" name="notifications" checked={on} onCrChange={(event) => setOn(event.detail)} />
```

### Boutons radio : `cr-radio-group`

Choix d'une seule option dans une liste empilée : options en `option` enfants, `label` obligatoire (titre visible du groupe), `name`, `value` (aucune par défaut), `required`, `disabled`. Flèches pour changer d'option (une seule tabulation pour le groupe) ; le point coule de l'ancien cercle au nouveau. Événement `onCrChange`.

```tsx
<CrRadioGroup label="Mode de livraison" name="delivery" required value={delivery} onCrChange={(event) => setDelivery(event.detail)}>
  <option value="standard">Standard</option>
  <option value="express">Express</option>
</CrRadioGroup>
```

### Curseur : `cr-slider`

Choix d'une valeur numérique dans un intervalle : `input type="range"` natif (flèches, Page précédente/suivante, Début, Fin), `label` obligatoire et visible, `name`, `min` (0), `max` (100), `step` (1), `value`, `disabled`. Une bulle suit la pastille avec la valeur et grossit pendant le glissement ou au focus ; le rail se remplit jusqu'à la pastille. Événements `onCrInput` (pendant le glissement) et `onCrChange` (au relâchement).

```tsx
<CrSlider label="Volume" name="volume" step={5} value={volume} onCrInput={(event) => setVolume(event.detail)} />
```

### Quantité : `cr-quantity`

Sélecteur de quantité associé aux formulaires : un nombre entre un bouton − et un bouton +, dans une pastille (motif Spinbutton de l'APG : flèches pour un pas, Page précédente/suivante pour dix, Début, Fin ; le nombre peut aussi être tapé, validé par Entrée ou en quittant le champ et ramené entre les bornes). `label` obligatoire et visible, `name`, `value` (0 ramené entre les bornes par défaut), `min` (0), `max`, `step` (1), `hint`, `error`, `required`, `disabled`, `error-animation`. Messages de validation traduits (bornes, pas, champ vide). Les boutons s'appellent « Diminuer » et « Augmenter » suivis du libellé ; à une borne ils passent en `aria-disabled` et gardent le focus, et une valeur changée par un bouton est annoncée. `animation` choisit l'effet d'un pas, au clic comme au clavier : `press` (le bouton s'écrase, le nombre surgit, par défaut), `slide` (le nombre arrive du côté du bouton), `ripple` (une onde dévoile le nombre), `stretch` (la pastille s'étire, le nombre tangue), `spin` (le signe fait un demi-tour, le nombre bascule) ou `halo` (un anneau jaillit, le nombre descend) ; immobile quand l'utilisateur réduit les animations. Événements `onCrInput` (chaque nouvelle valeur, frappe comprise) et `onCrChange` (chaque valeur validée : un pas, ou la frappe validée).

```tsx
<CrQuantity label="Quantité" name="quantite" max={9} value={quantite} animation="ripple" onCrInput={(event) => setQuantite(event.detail)} />
```

### Sélecteur de date : `cr-date-picker`

Champ de date associé aux formulaires : saisie au format de la langue (`JJ/MM/AAAA` en français, `MM/DD/YYYY` en anglais, rappelé sous le libellé) ou choix dans un calendrier ouvert par le bouton voisin (motif Date Picker Dialog de l'APG : flèches, Page précédente/suivante, Début, Fin, Échap). `label` obligatoire et visible, `name`, `value`, `min` et `max` au format ISO `AAAA-MM-JJ`, `required`, `disabled`. Les mois glissent du côté de la navigation et le jour choisi rebondit. Événement `onCrChange` (date ISO).

```tsx
<CrDatePicker label="Date de livraison" name="livraison" min="2025-03-03" value={date} onCrChange={(event) => setDate(event.detail)} />
```

### Notation : `cr-rating`

Note par étoiles associée aux formulaires : un groupe de boutons radio, une étoile par note, chacune nommée « 3 étoiles sur 5 ». `label` obligatoire et visible, `name`, `value` (0 : aucune note), `max` (5), `disabled`, `readonly` (les étoiles deviennent une image nommée « Note : 4 sur 5 »). Les étoiles se remplissent en vague jusqu'à la note choisie, qui rebondit ; le survol prévisualise la note. Événement `onCrChange`.

```tsx
<CrRating label="Votre avis" name="avis" value={note} onCrChange={(event) => setNote(event.detail)} />
```

### Dépôt de fichiers : `cr-file-upload`

Zone de dépôt posée sur un vrai `input type="file"` (clic, Entrée, Espace, Tab) : `label` obligatoire, `hint`, `name` (un envoi par fichier), `accept` (appliqué aussi aux fichiers déposés), `multiple` (les fichiers s'ajoutent ; sinon le nouveau remplace l'ancien), `disabled`. Liste des fichiers avec leur taille et un bouton « Retirer » ; ajouts, retraits et refus annoncés. La zone respire pendant le glissement et chaque fichier glisse en place. Événement `onCrChange` avec les `File[]`.

```tsx
<CrFileUpload label="Justificatifs" hint="PDF ou image." name="justificatifs" accept=".pdf,image/*" multiple onCrChange={(event) => setFiles(event.detail)} />
```

### Contrôle segmenté et onglets : `cr-segmented`, `cr-tab-panel`

Choix d'une option parmi quelques-unes, côte à côte : options en `option` enfants (`data-count` ajoute un compteur), `label` obligatoire, `name`, `value`, `variant` (`thumb` par défaut, `clip`, `underline`, `outline`), `fit` (segments à la largeur de leur libellé), `disabled`. Événement `onCrChange` (valeur choisie).

```tsx
<CrSegmented label="Période" value="month" onCrChange={(event) => setPeriod(event.detail)}>
  <option value="day">Jour</option>
  <option value="month" data-count="38">Mois</option>
</CrSegmented>
```

Avec des enfants `cr-tab-panel` à la place des `option`, le contrôle devient des onglets (modèle W3C à activation automatique : flèches, Début, Fin) : le `label` du panneau devient l'onglet, `value` désigne l'onglet choisi par la `value` du panneau, ou à défaut sa position (`"0"`, `"1"`…). Le contenu arrive du côté du changement, les autres panneaux sont masqués dès le rendu serveur, rien n'est envoyé avec un formulaire. `variant="underline"` donne l'allure classique des onglets.

```tsx
<CrSegmented label="Fiche produit" variant="underline" fit value={tab} onCrChange={(event) => setTab(event.detail)}>
  <CrTabPanel label="Description" value="description">…</CrTabPanel>
  <CrTabPanel label="Avis" value="reviews">…</CrTabPanel>
</CrSegmented>
```

### Recherche : `cr-search`

Champ de recherche dont la loupe devient une flèche « Effacer » au focus : `label` obligatoire, `name`, `value`, `placeholder`, `variant` (`outline` par défaut, `filled`, `underline`, `expand`), `placeholderWords` (mots qui défilent dans le texte indicatif, au plus quatre fois), `recent` (recherches récentes en puces qui volent dans le champ), `noResults` (loupe qui secoue la tête et « ? »). Résultats dans le slot. Événements `onCrInput` et `onCrSubmit` (Entrée).

```tsx
<CrSearch label="Rechercher un produit" placeholder="Rechercher" placeholderWords={['une lampe', 'une chaise']} recent={['lampe']} value={query} noResults={!found.length} onCrInput={(event) => setQuery(event.detail)}>
  {results}
</CrSearch>
```

### Mise en page : `cr-box`

Remplaçant de `div` : `display`, `direction`, `gap`, `padding`, `align`, `justify`, `wrap`, `columns`, `background`, `radius`, `border`, `shadow`, `maxWidth`. Les espacements acceptent les valeurs du thème (`xs`, `sm`, `lg`, `xl`, `2xl`, `3xl`) ou toute valeur CSS.

```tsx
<CrBox display="grid" columns="220px" gap="lg" padding="xl">…</CrBox>
```

### Bascule de thème : `cr-theme-toggle`

Bouton rond dont le soleil devient une lune ; un clic pose `data-theme="dark"` ou `"light"` sur `<html>` (thème sombre de `tokens-dark.css`), puis émet `crChange` avec le nouveau thème. Au chargement, il prend `data-theme`, sinon la préférence du système, et suit ensuite tout changement de l'attribut. `transition` anime le passage sur toute la page avec l'API View Transitions : `circle` (par défaut, cercle depuis le bouton), `curtain` (rideau), `blinds` (bandes de haut en bas), `flip` (retournement 3D), `eclipse` (disque qui glisse), `sweep` (aiguille d'horloge) ou `none`. Changement immédiat si l'API manque ou si l'utilisateur réduit les animations. `variant` choisit la forme : `icon` (bouton rond, par défaut), `switch` (interrupteur dont la pastille glisse en portant l'icône, rail de jour clair et rail de nuit étoilé) ou `label` (pilule avec l'icône et le libellé visible). `icon` choisit l'animation de l'icône, dans les trois variantes : `morph` (par défaut, le soleil devient un croissant), `rotate` (le soleil part en tournant, la lune arrive), `rise` (coucher de soleil sous l'horizon, lever de lune), `flip` (pièce qui se retourne) ou `eclipse` (un disque passe devant le soleil, les rayons deviennent des étoiles). Vrai bouton avec `aria-pressed` (`icon`, `label`) ou `role="switch"` et `aria-checked` (`switch`), nommé « Thème sombre » / « Dark theme » ; pour `label`, ce nom est le texte affiché. Garder le choix est laissé à l'application :

```tsx
<CrThemeToggle variant="switch" icon="eclipse" onCrChange={(event) => localStorage.setItem('theme', event.detail)} />
```

### Fond animé : `cr-background`

Conteneur dont le contenu s'affiche par-dessus un fond décoratif animé, aux couleurs du thème : `variant` (`aurora` par défaut, `gradient`, `grid`, `dots`, `waves`, `particles` : les points s'écartent du curseur et s'y relient, sauf avec `interactive={false}`). Le contenu reste dans la page, lisible et cliquable. Un bouton pause s'affiche dans le coin (`controls={false}` le masque si l'application a sa propre commande), `paused` arrête l'animation ; elle démarre en pause quand l'utilisateur réduit les animations, et s'arrête hors de l'écran ou quand l'onglet est caché. Couleurs à changer en CSS : `--cr-background-color-1`, `-2`, `-3` et `--cr-background-base`.

```tsx
<CrBackground variant="aurora">
  <h1>Vos factures, sans effort</h1>
</CrBackground>
```

### Carte météo : `cr-weather`

Carte en verre dépoli (flou d'arrière-plan, bord clair, ombre douce) dont le temps se voit sur le verre, derrière le contenu de l'application : `condition` vaut `clear` (par défaut, soleil doux et reflets qui balaient le verre), `rain` (gouttes qui perlent, fusionnent et coulent), `storm` (forte pluie, sans éclair), `fog` (buée que le pointeur essuie, et qui revient), `frost` (givre qui pousse depuis les bords), `heat` (lueur chaude et reflets qui ondulent) ou `wind` (filets d'air, feuilles). Un changement passe d'un effet à l'autre en fondu. Le contenu reste dans la page, lisible et cliquable ; le texte en `--cr-color-text` garde 4,5:1 sur le verre. Bouton pause dans le coin (`controls={false}` le masque), `paused` arrête l'animation ; elle démarre en pause sur une image fixe quand l'utilisateur réduit les animations, et s'arrête hors de l'écran ou quand l'onglet est caché. Couleurs à changer en CSS : `--cr-weather-glass`, `--cr-weather-tint` et `--cr-weather-warm`.

```tsx
<CrWeather condition="rain">
  <h3>Lyon</h3>
  <p>14°</p>
  <p>Pluie fine</p>
</CrWeather>
```

### Modale et panneau latéral : `cr-dialog`, `cr-drawer`

Basés sur l'élément natif `<dialog>` : focus piégé dans la fenêtre, fermeture avec Échap, focus rendu au bouton d'ouverture, défilement de la page bloqué.

| Propriété | Description |
|---|---|
| `open` | ouvert ou fermé |
| `label` | titre affiché, et nom de la fenêtre pour les lecteurs d'écran (obligatoire) |
| `closeLabel` | libellé du bouton de fermeture, « Close » par défaut (« Fermer » en français) |
| `placement` | `cr-drawer` seulement : `end` (droite, par défaut) ou `start` (gauche) |
| `variant`, `movable`, `resizable` | `cr-drawer` seulement : `floating` détache le panneau des bords de l'écran (coins arrondis) ; avec `movable`, on le déplace en glissant son en-tête ou avec les flèches sur sa poignée ; avec `resizable`, on change sa taille par son coin du bas, côté page (souris ou flèches). Il retrouve son bord et sa taille à la fermeture |
| `closeOnBackdrop` | un clic sur le fond assombri, à côté, ferme la fenêtre (`true` par défaut ; `false` pour l'empêcher) |

Contenu dans le slot par défaut, boutons d'action dans `slot="footer"`. L'événement `onCrClose` est émis à chaque fermeture (Échap, bouton Fermer, clic à côté, `open` à `false`). Largeur du drawer : variable CSS `--cr-drawer-width` (400px par défaut).

```tsx
<CrDialog label="Supprimer le produit ?" open={open} onCrClose={() => setOpen(false)}>
  <p>Cette action est définitive.</p>
  <CrButton slot="footer" variant="secondary" onClick={() => setOpen(false)}>Annuler</CrButton>
  <CrButton slot="footer" onClick={remove}>Supprimer</CrButton>
</CrDialog>
```

### Palette de commandes : `cr-command-palette`

Fenêtre modale ouverte par Ctrl+K (⌘K sur Mac) : un champ (motif combobox) qui filtre, sans tenir compte des accents, des commandes données en éléments `option` enfants, rangées par `data-group`. `open`, `label` obligatoire, `placeholder`, `shortcut` (raccourci actif par défaut). Haut, Bas, Entrée, Échap ; « Aucun résultat » reprend l'état vide de `cr-empty-state`. Le focus revient à son point de départ à la fermeture. La fenêtre tombe avec un ressort, le surlignage glisse d'une ligne à l'autre. Événements `onCrSelect` (la valeur) et `onCrClose`.

```tsx
<CrCommandPalette label="Palette de commandes" open={ouverte} onCrSelect={(event) => lancer(event.detail)} onCrClose={() => setOuverte(false)}>
  <option value="facture" data-group="Actions">Créer une facture</option>
</CrCommandPalette>
```

### Fenêtre contextuelle : `cr-popover`

Petit panneau non modal (`role="dialog"`) ancré sous un bouton, pour du contenu interactif. `label` obligatoire (le bouton, qui nomme aussi le panneau), `open`, `disabled`. Le focus entre dans le panneau à l'ouverture ; Échap le ferme et rend le focus au bouton, un clic à l'extérieur ou Tab le ferment aussi. Il grandit depuis le bouton avec un ressort. Événement `onCrToggle`.

```tsx
<CrPopover label="Partager" open={open} onCrToggle={(event) => setOpen(event.detail)}>
  <CrInput label="Adresse du destinataire" type="email" />
  <CrButton onClick={() => setOpen(false)}>Inviter</CrButton>
</CrPopover>
```

### Carte au survol : `cr-hover-card`

Aperçu d'un lien (profil, page, produit) dans `slot="card"`, ouvert quand le pointeur s'attarde sur le lien (`openDelay`, 500 ms par défaut) ou que le focus clavier y arrive. La carte reste ouverte quand on la survole, Échap la ferme, un appui au doigt suit le lien. C'est un aperçu : sans bouton ni lien, et tout ce qu'elle montre doit aussi se trouver derrière le lien.

```tsx
<CrHoverCard>
  <a href="/equipe/mia">Mia Laurent</a>
  <div slot="card">Designer produit · Lyon</div>
</CrHoverCard>
```

### Bloc de code : `cr-code-block`

Code affiché tel quel (`code`, obligatoire) en police à chasse fixe (`--cr-font-mono`), avec un bouton Copier qui devient « Copié » et l'annonce aux lecteurs d'écran. `label` ajoute un titre (nom de fichier, « Terminal ») qui nomme aussi le bouton. Les lignes longues défilent en largeur, au clavier aussi. Pas de coloration syntaxique.

```tsx
<CrCodeBlock label="Terminal" code="pnpm add @cristal-ui/react" />
```

### Touche du clavier : `cr-kbd`

Une touche dans le texte (`<CrKbd>Entrée</CrKbd>`) ou un raccourci avec `keys` (`"Mod+K"`) : `Mod` devient ⌘ sur Mac et Ctrl ailleurs, `Alt`, `Shift` et `Ctrl` deviennent ⌥, ⇧ et ⌃ sur Mac, lus en toutes lettres par les lecteurs d'écran.

### Avatar : `cr-avatar`, `cr-avatar-group`

`cr-avatar` montre la photo d'une personne (`src`), ou ses initiales sur une couleur tirée de son nom si la photo manque ou ne se charge pas. `name` obligatoire (nom lu par les lecteurs d'écran), `size` (`s`, `m`, `l`), `status` (`online`, `away`, `busy`, `offline`) ajouté au nom lu et montré par une pastille dont la forme change avec le statut ; la pastille « en ligne » pulse trois fois puis s'arrête. `cr-avatar-group` fait se chevaucher ses avatars, qui s'écartent au survol, et résume ceux au-delà de `max` par « +N ».

```tsx
<CrAvatarGroup max={3}>
  <CrAvatar name="Marie Dupont" status="online" />
  <CrAvatar name="Karim Benali" src="/photos/karim.jpg" />
</CrAvatarGroup>
```

### Pastille : `cr-badge`

Court statut ou compteur : texte en contenu, `variant` (`neutral` par défaut, `primary`, `success`, `danger`), `count` (nombre affiché après le texte, qui défile jusqu'à chaque nouvelle valeur comme un compteur kilométrique), `live` (annonce polie de chaque changement, désactivée par défaut). Le texte porte le sens, la couleur ne fait que l'appuyer.

```tsx
<CrBadge variant="primary" count={nonLus} live>Non lus</CrBadge>
```

### Graphique : `cr-chart`

`type` : `column` (par défaut), `bar` (barres horizontales), `line`, `area` ou `donut`. `labels` donne les catégories, `series` les séries `{ name, values }` (8 au plus), `format` les options d'`Intl.NumberFormat`. Légende dès deux séries, bulle au survol et au clavier (flèches), tableau « Afficher les données ». Couleurs `--cr-color-chart-1` à `8`, vérifiées pour le daltonisme en clair et en sombre ; hauteur `--cr-chart-height` (240 px).

```tsx
<CrChart label="Ventes" labels={mois} series={[{ name: 'Ventes', values: ventes }]} format={{ style: 'currency', currency: 'EUR' }} />
```

### Mini-graphique : `cr-sparkline`

Petite courbe sans axes : `values` (tableau de nombres, en propriété), `label` obligatoire, `variant` (`line` par défaut, `area`). C'est une image nommée par le libellé et un résumé (« Ventes : dernière valeur 190, minimum 120, maximum 190, en hausse »). La ligne se trace au premier affichage, puis glisse point par point vers les nouvelles valeurs. Taille par défaut 120 × 32 pixels, à changer en CSS.

```tsx
<CrSparkline label="Ventes du mois" values={ventes} variant="area" />
```

### Nombre animé : `cr-number`

Nombre qui s'anime quand sa valeur change : `value`, `decimals` (0 par défaut), `animation` — `roll` (compteur kilométrique, par défaut), `flap` (tableau d'aéroport), `blur` (le nombre glisse, flouté), `stagger` (les chiffres changent un à un, avec rebond), `decode` (les chiffres défilent au hasard puis se figent), `count` (il compte jusqu'à la nouvelle valeur, teinté en vert ou en rouge selon le sens). Formaté dans la langue (`6 482` en français, `6,482` en anglais) ; il prend la taille, la graisse et la couleur du texte autour. Rien ne bouge au premier affichage, ni quand l'utilisateur réduit les animations ; les lecteurs d'écran lisent toujours la valeur finale (placez-le dans une zone `role="status"` si le changement doit être annoncé).

```tsx
<CrNumber value={pas} animation="flap" style={{ fontSize: 56, fontWeight: 800 }} /> pas
```

### Bandeau et notification : `cr-alert`, `cr-toaster`

Message : `variant` (`info` par défaut, `success`, `warning`, `danger` lu aussitôt), `heading` (titre facultatif), le message en contenu, `open` (`true` par défaut, remis à `false` à chaque fermeture). Une icône propre à chaque type, qui se trace, et un préfixe lu par les lecteurs d'écran (« Erreur : »). Événement `onCrClose` à chaque fermeture. Son emplacement décide de son comportement :

- dans la page, c'est un bandeau : inséré après le chargement, il se déplie ; `dismissible` ajoute un bouton « Fermer » qui le replie ;
- dans un `cr-toaster` (zone fixée en bas à droite qui empile les messages), c'est une notification : elle glisse depuis le coin et se ferme après `duration` (5000 ms par défaut, `0` pour qu'elle reste) ; une barre montre le temps restant, qui s'arrête sous la souris ou le focus. Elle se ferme aussi avec le bouton Fermer, toujours présent, Échap ou en glissant sur le côté.

```tsx
<CrAlert variant="danger" heading="Envoi impossible" dismissible onCrClose={() => setErreur(false)}>Vérifiez votre connexion.</CrAlert>

<CrToaster>
  {toasts.map((toast) => (
    <CrAlert key={toast.id} variant="success" onCrClose={() => remove(toast.id)}>Modifications enregistrées.</CrAlert>
  ))}
</CrToaster>
```

### État vide : `cr-empty-state`

Écran sans contenu, avec de quoi en sortir : `heading` (ce qui manque), la description en contenu, les boutons dans le slot `actions`, `illustration` décorative (`none` par défaut, `search` — la loupe « aucun résultat » de `cr-search` —, `inbox`, `error`). L'illustration flotte trois fois puis s'arrête.

```tsx
<CrEmptyState heading="Aucun produit trouvé" illustration="search">
  Essayez un autre mot ou retirez des filtres.
  <CrButton slot="actions" variant="outline" onClick={retirerFiltres}>Retirer les filtres</CrButton>
</CrEmptyState>
```

### `cr-card`

Conteneur avec `slot="header"`, contenu par défaut et `slot="footer"`. L'en-tête et le pied ne sont affichés que s'ils sont fournis.

### Accordéon : `cr-accordion`, `cr-accordion-item`

| Propriété | Composant | Description |
|---|---|---|
| `multiple` | `cr-accordion` | plusieurs sections ouvertes à la fois |
| `variant` | `cr-accordion` | `list` (par défaut) ou `panels` (panneaux côte à côte) |
| `animation` | `cr-accordion` | `slide` (par défaut), `accent-bar`, `cascade` |
| `numbered`, `toggleAll`, `headingLevel` | `cr-accordion` | numéros 01, 02… ; bouton « Tout ouvrir / Tout fermer » ; niveau des titres (3 par défaut) |
| `label`, `open`, `disabled` | `cr-accordion-item` | titre ; section ouverte ; désactivée |

Contenu de la section dans le slot par défaut, valeur à droite du titre dans `slot="meta"`. `onCrToggle` est émis à chaque ouverture ou fermeture.

```tsx
<CrAccordion animation="accent-bar" numbered>
  <CrAccordionItem label="Conception" open>Maquettes validées.</CrAccordionItem>
  <CrAccordionItem label="Lancement">Mise en ligne.</CrAccordionItem>
</CrAccordion>
```

### Fil d'Ariane : `cr-breadcrumb`

Chemin jusqu'à la page courante, écrit avec de simples enfants : des liens `<a href>` (natifs, Ctrl/Cmd+clic compris), puis la page courante, marquée `aria-current="page"`. Zone `nav` nommée « Fil d'Ariane », liste ordonnée, séparateurs décoratifs. Au-delà de `max` niveaux (4), ceux du milieu se replient derrière un bouton « … » qui les déplie en les faisant glisser, et donne le focus au premier lien révélé.

```tsx
<CrBreadcrumb>
  <a href="/">Accueil</a>
  <a href="/docs">Documentation</a>
  <span>Bouton</span>
</CrBreadcrumb>
```

### Pagination : `cr-pagination`

Navigation entre pages : `page` (courante, à partir de 1), `total`, `href` (adresse où `{page}` est remplacé par le numéro : chaque page devient un vrai lien, Ctrl/Cmd+clic et clic molette compris). Sans `href`, des boutons et l'événement `onCrChange` avec le numéro. « … » pour les longues séries (1 … 4 5 6 … 20), page courante marquée `aria-current="page"` par une pastille qui glisse jusqu'au nouveau numéro.

```tsx
<CrPagination page={page} total={20} href="/produits?page={page}" />
```

### Étapes : `cr-stepper`, `cr-step`

| Propriété | Composant | Description |
|---|---|---|
| `current` | `cr-stepper` | étape en cours (0 pour la première), vaut le nombre d'étapes quand tout est terminé |
| `variant` | `cr-stepper` | `line` (par défaut), `number`, `path`, `blocks`, `gauge`, `timeline` |
| `navigation` | `cr-stepper` | boutons « Précédent » et « Suivant » |
| `label` | `cr-stepper`, `cr-step` | nom de la progression ; nom de l'étape |

Méthodes `next()`, `previous()`, `goTo(index)` ; événements `onCrStepChange` et `onCrComplete`. Seul le contenu de l'étape en cours est affiché.

```tsx
<CrStepper label="Inscription" variant="gauge" navigation>
  <CrStep label="Compte">…</CrStep>
  <CrStep label="Profil">…</CrStep>
</CrStepper>
```

### Chargement : `cr-skeleton`, `cr-progress`, `cr-progress-steps`, `cr-loader`, `cr-image`

| Composant | Rôle |
|---|---|
| `cr-skeleton` | forme qui pulse à la place du contenu (`shape` : `line`, `block`, `circle` ; `width`, `height`) |
| `cr-progress` | barre de progression : indéterminée sans `value`, remplie jusqu'à `value` (0 à 100) sinon ; `showValue` affiche le pourcentage qui compte |
| `cr-progress-steps` | étapes d'un traitement (`steps`, `current`) : passées cochées, en cours avec un indicateur qui tourne |
| `cr-loader` | indicateur d'attente : `spinner` (par défaut), `bounce` ou `search` (loupe qui glisse) ; taille selon `font-size` |
| `cr-image` | image floue puis nette une fois chargée (`src`, `alt`) |

```tsx
<CrProgress label="Téléversement" value={40} showValue />
<CrProgressSteps steps={['Recherche', 'Lecture', 'Rédaction']} current={1} />
```

### Tableau : `cr-table`

Chaque utilisateur règle les colonnes : ordre (glisser un en-tête ou Alt + flèches), largeur (bord droit de l'en-tête ou Maj + flèches), colonnes fixées (F) et masquées (M ou menu « Colonnes »), densité des lignes et « Réinitialiser ».

| Propriété | Description |
|---|---|
| `label` | titre du tableau |
| `columns` | `{ key, label, width?, align?, pinned?, hidden?, badges?, sortable?, format?, primary?, slot? }[]` |
| `variant` | `default`, `striped`, `cards`, `minimal`, `grid` |
| `rows` | un objet par ligne, avec une valeur par `key` |
| `density` | `comfortable`, `normal` (par défaut), `compact` |
| `storageKey` | clé localStorage pour retenir les réglages |
| `selectable` | case à cocher par ligne et « tout sélectionner » ; `selected` contient les `rowKey` (`id` par défaut) cochés |
| `sort` | tri en cours `{ key, direction: 'ascending' \| 'descending' }` |

Colonnes : `sortable` trie au clic sur l'en-tête (ou S), `format` met en forme la valeur brute qui sert au tri, `primary` fait de la cellule le bouton de la ligne (clic sur la ligne compris), `slot` affiche l'enfant `slot="<key>-<id>"` (boutons, menus).

Événements `onCrLayoutChange` (présentation), `onCrSortChange`, `onCrSelectionChange` et `onCrRowClick` (la ligne). Les grandes listes s'affichent par paquets de 100 lignes pendant le défilement.

```tsx
<CrTable label="Commandes" columns={columns} rows={rows} storageKey="commandes" />

<CrTable label="Stock" columns={[{ key: 'name', label: 'Produit', sortable: true, primary: true }, { key: 'actions', label: 'Actions', slot: true }]}
  rows={products} selectable selected={ids} onCrSelectionChange={(e) => setIds(e.detail)} onCrRowClick={(e) => open(e.detail)}>
  {products.map((p) => <CrButton key={p.id} slot={`actions-${p.id}`} size="xs">Modifier</CrButton>)}
</CrTable>
```

## Développement

```bash
pnpm install
pnpm test        # tests unitaires de la logique pure (Vitest, moins d'une seconde)
pnpm build
pnpm --filter playground-next start
pnpm --filter playground-next test:e2e
pnpm --filter docs dev
```

Le site de documentation (`docs/`) est publié sur GitHub Pages à chaque fusion sur `main`.

### Captures d'écran

Chaque composant de la page `/captures` du playground est comparé à une image de référence, en thème clair et sombre ; les 19 champs le sont en tailles `s`, `m` et `l`, et les composants qui s'ouvrent le sont ouverts. Le rendu du texte dépend de la machine : les références ne sont produites et comparées que dans le conteneur Playwright, le même qu'en CI. Il faut Docker, sur Linux ou WSL.

```bash
pnpm build
pnpm --filter playground-next visual          # compare
pnpm --filter playground-next visual:update   # régénère, après un changement d'apparence voulu
```

Commitez les images régénérées dans la même PR : la relecture voit l'avant et l'après. En cas d'échec en CI, l'artefact `captures-differences` contient, pour chaque composant, l'image attendue, l'image obtenue et leur différence. Un nouveau composant doit avoir son cadre sur `/captures`, sinon la CI le nomme.

### Firefox et Safari

La suite de tests passe dans trois moteurs à chaque PR : Chromium, Firefox et WebKit, celui de Safari. Pour relancer un test dans l'un d'eux, il faut Docker, sur Linux ou WSL, et rien à installer dans le système :

```bash
pnpm build
pnpm --filter playground-next browser --project=firefox tests/overlays.spec.ts
pnpm --filter playground-next browser --project=webkit -g "drawer"
pnpm --filter playground-next browser --project=e2e --project=firefox --project=webkit   # toute la suite
```

Les options sont celles de `playwright test`. En cas d'échec en CI, l'artefact `traces-<moteur>-<part>` contient, pour chaque test échoué, une image de la page et la trace des gestes, à ouvrir avec `npx playwright show-trace`.

Un test qui ne peut pas passer dans un moteur, à cause du navigateur ou de l'outil et jamais de Cristal, est écarté par `skipOn(['firefox'], 'raison')`, en tête de fichier ou dans un `describe`. La version de l'image Docker (`scripts/container.sh` et la CI) et celle de `@playwright/test` doivent rester égales.

### Poids des composants

La CI mesure le poids compressé de chaque composant importé seul et le compare à son seuil dans `packages/core/size-limits.json`. Le rapport, avec l'écart par rapport à `main`, est publié en commentaire de la PR.

```bash
pnpm --filter @cristal-ui/core sizes            # mesure et compare
pnpm --filter @cristal-ui/core sizes --update   # ajoute le seuil d'un nouveau composant (poids + 10 %)
```

Une prise de poids voulue se valide en relevant le seuil à la main dans `size-limits.json`, dans la PR.

### Taille des fichiers

Un fichier source écrit à la main fait moins de 200 lignes. `pnpm check:lines` le vérifie, en CI aussi ; les fichiers générés et le playground sont ignorés.

### Changesets

Toute modification d'un paquet publié (`@cristal-ui/core`, `@cristal-ui/react`, `@cristal-ui/tokens`) s'accompagne d'un changeset, créé avec `pnpm changeset` : `patch` pour une correction, `minor` pour un ajout, `major` pour une rupture. Son texte alimente les journaux de modifications et la page « Nouveautés » de la doc, qui n'affiche que la langue du lecteur. Il s'écrit donc en français puis en anglais, chaque langue ouverte par son marqueur :

```md
---
'@cristal-ui/core': minor
'@cristal-ui/react': minor
---

<!-- fr -->
Navigation d'application.

- `cr-sidebar` : barre latérale de rubriques, panneau modal sous 768 px.
- `cr-avatar` dessine ses initiales en contenu généré.

> **À faire :** si vos tests lisent les initiales dans `textContent` de `cr-avatar`, lisez son nom accessible à la place.

<!-- en -->
Application navigation.

- `cr-sidebar`: a sidebar of sections, a modal panel below 768 px.
- `cr-avatar` draws its initials as generated content.

> **To do:** if your tests read the initials from the `textContent` of `cr-avatar`, read its accessible name instead.
```

- **Consigne d'action** : quand une application doit changer quelque chose en mettant à jour, une citation `> **À faire :**` à la fin du texte français et `> **To do:**` à la fin du texte anglais. Le changement passe alors en tête de la page « Nouveautés », sous « À faire en mettant à jour ».
- **Version majeure** : la consigne est obligatoire, dans les deux langues ; c'est la note de migration.
- Le reste est du Markdown libre : code, listes et liens se retrouvent tels quels sur la page.

`pnpm check:changesets` vérifie chaque changeset en attente, en CI aussi : il nomme le fichier et la langue ou la consigne qui manque.
