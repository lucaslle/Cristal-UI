# Quickstart : vérifier les composants avancés

## Prérequis

```bash
pnpm install
pnpm build   # tokens, core (deux fois pour de nouveaux composants), react
```

**Playground en local** :
- build en mode compile (`npx next build --experimental-build-mode=compile`) ;
- puis `next start` sur le port 3170, avec `NODE_OPTIONS=--max-old-space-size=2048`.

Avant de pousser, lancer `npx tsc --noEmit -p playground/next`, que le mode compile ne fait pas.

Chaque user story se vérifie seule : ses sections ci-dessous, puis la section 6 limitée à son composant.

## 1. Logique pure

```bash
pnpm --filter @cristal-ui/core test -- --maxWorkers=2
```

Attendu :
- **`carouselStep`, `slideLabel`, `canRun`** : bords avec et sans boucle, titre présent ou absent, chaque cause d'arrêt.
- **`initialSizes`, `resizeAt`, `toggleAt`, `panelKey`** : total toujours à 100, limites des deux voisins, tailles chargées hors limites, repli puis dépli à la taille d'avant.
- **`parseHex`** : `#0F766E`, `0f766e`, `#0f7` acceptés ; `#0f766e80`, `teal` et `#xyz` refusés.
- **`hexToHsv` et `hsvToHex`** : aller-retour sur 1000 couleurs tirées au hasard, à une unité près par canal.
- **`contrastRatio`** : noir et blanc 21, `#767676` sur blanc 4,54, à 0,01 près (SC-004).
- **`safeHref`** : `javascript:`, ` JavaScript:`, `data:` refusés ; `https:`, `mailto:`, `tel:`, `/produits` acceptés.
- **`isEmptyHtml`** : `<p></p>`, `<p> </p><p><br></p>` vides.

## 2. Carrousel (US1)

Page `/avances`, un carrousel de 5 photos et une bannière de 3 promotions en défilement automatique :
- **Au chargement** : diapositive 1 visible, rien ne défile, « Face, 1 sur 5 » dans l'arbre d'accessibilité.
- **Navigation** :
  - « Suivante » affiche la 2, annoncée par la région `polite` ;
  - un indicateur affiche sa diapositive et prend `aria-current` ;
  - « précédente » est désactivée sur la 1, « suivante » sur la 5.
- **Toucher** : avec `hasTouch`, un glissement passe à la voisine.
- **Focus** : Tab n'atteint que les liens de la diapositive visible.
- **Défilement automatique** :
  - le bouton pause est le premier arrêt de Tab ;
  - `aria-live="off"` pendant la rotation ;
  - arrêt au survol, reprise à la sortie ;
  - arrêt au focus, sans reprise ;
  - pause par le bouton, sans reprise après 2 intervalles ;
  - arrêt quand l'onglet est masqué.
- **« Réduire les animations »** (`reducedMotion: 'reduce'`) : aucun défilement après 2 intervalles, passage sans animation (SC-002).
- **Une seule diapositive** : ni boutons ni indicateurs.
- **Droite à gauche** : « suivante » montre la diapositive de gauche, chevrons inversés.

## 3. Panneaux redimensionnables (US2)

Page `/avances`, deux panneaux côte à côte, le second coupé en deux verticalement, le journal repliable :
- **Pointeur** : glisser la barre de 100 px, les deux panneaux suivent dans leurs limites ; `crResize` une seule fois, au relâchement.
- **Clavier** :
  - flèche droite +1 %, Maj +10 %, Début et Fin vers les limites ;
  - amener la barre à 60 % au clavier seul en moins de 10 s (SC-003).
- **Lecteur d'écran** : séparateur nommé « Liste », valeur en %, `aria-controls` valide.
- **Repli** : Entrée replie le journal, Entrée encore le rend à sa taille d'avant ; `collapsed` posé par un bouton fait de même.
- **Imbrication** : déplacer la barre verticale ne change pas les tailles horizontales.
- **Tailles redonnées** : `size` hors limites ramené dedans. Rendu serveur avec des tailles enregistrées : largeurs identiques avant et après le chargement des scripts, à 1 px près.
- **Zone de saisie** : la barre mesure au moins 24 × 24 px au pointeur.
- **Droite à gauche** : la flèche gauche agrandit le premier panneau.

## 4. Sélecteur de couleur (US3)

Formulaire avec un sélecteur, une palette de 6 couleurs et `contrast-with="#ffffff"` :
- **Panneau** : à l'ouverture, zone, teinte, palette, et champ texte avec la valeur.
- **Zone** : flèches → saturation ou luminosité changée, `aria-valuetext` en mots et hexadécimal.
- **Champ texte** : `#0F766E` et `0f766e` donnent `#0f766e`, l'aperçu suit ; `#0f7` donne `#00ff77`.
- **Saisie invalide** : message en français, puis en anglais sur la page anglaise ; valeur précédente gardée.
- **Contraste** :
  - « 5,5:1 conforme AA » pour `#0f766e` sur blanc, « 1,3:1 non conforme AA » pour `#99f6e4` ;
  - annoncé une fois, après la pause ;
  - référence invalide : rien d'affiché.
- **Formulaire** : `FormData` contient la valeur ; `required` vide bloque l'envoi ; `readonly`, `disabled`, `size` comme les autres champs.
- **Valeur posée par le code** : ni `crInput` ni `crChange`.

## 5. Éditeur de texte riche (US4)

Formulaire avec un éditeur :
- **Formats** :
  - gras et italique par bouton et par Ctrl+B, Ctrl+I, avec `aria-pressed` qui suit le curseur ;
  - listes : Entrée crée un élément, Entrée sur un élément vide sort de la liste.
- **Liens** :
  - Ctrl+K : lien créé ;
  - modifié, puis retiré ;
  - `javascript:alert(1)` refusé avec un message.
- **Barre d'outils** : un seul arrêt de Tab, flèches entre les boutons.
- **Collage** (SC-005) : corpus Word, Google Docs, page web avec titres, couleurs, tableaux, images. La valeur ne contient que `p`, `br`, `strong`, `em`, `ul`, `ol`, `li` et `a href`.
- **Valeur de l'application avec `<h2>`, `<img onerror>`, `<script>`** : texte du titre gardé, image et script retirés, aucun script exécuté.
- **Annuler** : Ctrl+Z et Ctrl+Maj+Z, après un format et après un collage.
- **Formulaire** : `FormData` contient le HTML nettoyé ; `required` avec `<p> </p>` bloque l'envoi.
- **Rendu serveur**, JavaScript coupé : le contenu est visible.

## 6. Accessibilité, captures, poids, droite à gauche

```bash
pnpm --filter playground-next exec playwright test -c pw-3170.config.ts --project=e2e --workers=2 tests/advanced-a11y.spec.ts
sh playground/next/scripts/visual.sh --update-snapshots=missing --workers=2
node packages/core/scripts/sizes.mjs
pnpm check:rtl
```

- **Axe** : zéro violation sur `/avances`, dans les deux thèmes et les deux langues, avec le panneau de couleur et le formulaire de lien ouverts (SC-001).
- **Captures** : un cadre par composant, plus sa version de droite à gauche (spec 010). Aucune image existante ne change.
- **Poids** : un seuil par balise, ajouté à la main dans `size-limits.json`. Le script tourne sans `--update` et ne signale aucun dépassement pour les balises existantes (SC-006).
- **Droite à gauche** : `check:rtl` propre, avec une seule exception nouvelle, la zone de nuances.

## 7. Toute la suite

Une suite lourde à la fois :
1. Vitest ;
2. e2e complet ;
3. captures complètes ;
4. build de la doc ;
5. `pnpm check:lines`, `pnpm check:changesets`, et la recherche des noms interdits dans le diff.
