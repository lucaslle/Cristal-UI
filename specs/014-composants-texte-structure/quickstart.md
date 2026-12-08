# Quickstart : vérifier les composants de texte et de structure

## Prérequis

```bash
pnpm install
pnpm build   # tokens, core (deux fois si de nouveaux composants), react
```

Playground en local : build en mode compile (`npx next build --experimental-build-mode=compile`), puis `next start` sur le port 3170, `NODE_OPTIONS=--max-old-space-size=2048`.

## 1. Logique pure

```bash
pnpm --filter @cristal-ui/core test -- --maxWorkers=2
```

Attendu : `headingLevel` et `headingSize` bornent à 1…6, avec 2 pour le niveau par défaut et la taille du niveau en repli.

## 2. Lien (US1)

Page `/texte` du playground :

- **Dans la phrase** : un lien interne et un lien externe dans un paragraphe. Ils ont la taille et l'interlignage du texte autour, sont soulignés et changent au survol.
- **Lien externe** :
  - l'icône de sortie suit le texte ;
  - le nom accessible finit par « (s'ouvre dans un nouvel onglet) » sur la page française, « (opens in a new tab) » dans la partie `lang="en"` ;
  - `rel="noopener noreferrer"` ;
  - le clic ouvre un nouvel onglet.
- **À 320 px de large**, l'icône reste sur la ligne du dernier mot.
- **Lien coupé sur deux lignes**, au focus clavier : un contour sur chaque ligne.
- **`target="_blank"` sans `external`** : même signalement.
- **Sans `href`** : absent de la tabulation, pas de rôle de lien.
- **Icône seule sans `label`** : avertissement en console.
- **Ctrl+clic** sur le lien interne : nouvel onglet ouvert par le navigateur.

## 3. Titres et paragraphes (US2)

- `CrHeading level={2} size={5}` : l'arbre d'accessibilité le donne au niveau 2, sa taille calculée vaut 16 px.
- Sans `size`, un titre de niveau 3 fait 20 px ; `level={9}` donne un `<h2>`.
- Paragraphe `muted` : contraste d'au moins 4,5:1 en clair et en sombre (axe).
- Paragraphe très long dans une colonne étroite : passe à la ligne, ne déborde pas.

## 4. Bloc repliable (US3)

- « Options avancées » sous un titre de niveau 2, `headingLevel={3}` : l'en-tête est un titre de niveau 3 avec un bouton `aria-expanded="false"`.
- Clic, Entrée ou Espace : le contenu glisse, `aria-expanded="true"`, `crToggle` reçu avec `true`.
- `open` au chargement : ouvert dès le premier rendu (`tests/first-render.ts`), sans animation.
- `disabled` : ne s'ouvre pas, bouton désactivé.
- Placé dans un `cr-accordion` : l'ouvrir ne ferme pas la section ouverte de l'accordéon.
- « Réduire les animations » : ouverture sans mouvement.

## 5. Séparateur (US4)

- Horizontal dans une carte : toute la largeur, marges de 16 px.
- Vertical entre deux boutons : hauteur de la ligne, `aria-orientation="vertical"`.
- Vertical dans un conteneur sans hauteur : au moins une ligne de texte.
- Tabulation : ne s'arrête jamais sur un séparateur.

## 6. Non-régression et qualité

```bash
pnpm --filter playground-next exec playwright test -c pw-3170.config.ts --project=e2e --workers=2 tests/accordion.spec.ts
pnpm --filter playground-next visual
node packages/core/scripts/sizes.mjs
pnpm check:lines
pnpm --filter docs build
```

Attendu :
- l'accordéon et ses captures sont inchangés ;
- les nouvelles captures sont relues une à une ;
- chaque composant a un seuil de poids ;
- aucun fichier au-delà de 199 lignes ;
- les pages « Lien », « Titres et textes », « Bloc repliable » et « Séparateur » existent dans les deux langues ;
- `grep -l fontSize docs/demos` ne renvoie plus rien (SC-002).
