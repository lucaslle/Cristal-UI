# Quickstart : vérifier la barre d'outils et le menu contextuel

## Prérequis

```bash
pnpm install
pnpm build   # core (deux fois pour de nouveaux composants), react
```

Playground en local : build en mode compile (`npx next build --experimental-build-mode=compile`), puis `next start` sur le port 3170, `NODE_OPTIONS=--max-old-space-size=2048`.

## 1. Logique pure

```bash
pnpm --filter @cristal-ui/core test -- --maxWorkers=2
```

Attendu : `toolbarMove` boucle, saute les désactivés, suit l'axe ; `menuKey` donne les 7 lignes du tableau des touches.

## 2. Barre d'outils (US1)

Page `/outils` du playground, barre « Mise en forme » de 7 contrôles entre deux champs :

- Tab depuis le champ d'avant : premier contrôle ; Tab encore : champ d'après (2 appuis, SC-001).
- Flèches droite et gauche, avec bouclage ; Début et Fin ; le contrôle désactivé est sauté.
- Sortie depuis le quatrième contrôle, retour par Maj+Tab : quatrième contrôle.
- Menu « Insérer » : flèche bas l'ouvre, Échap le ferme, focus sur son bouton ; flèche droite dans le menu ouvert ne quitte pas le menu.
- Contrôle segmenté dans la barre : garde ses flèches.
- Barre verticale : flèches haut et bas.
- Barre toute désactivée : aucun arrêt de Tab.
- Contrôle ajouté puis retiré (le dernier focalisé) : le premier redevient l'arrêt de Tab.
- À 320 px : la barre passe à la ligne, même ordre.

## 3. Menu contextuel (US2)

Liste de 5 lignes, 4 actions dont « Archiver » indisponible :

- Clic droit sur la troisième ligne : menu au pointeur, focus sur « Ouvrir ».
- Ligne focalisée, touche Menu, puis Maj+F10 : menu contre la ligne.
- Les 7 lignes du tableau des touches, pour chaque geste, comme `cr-menu` (SC-003).
- Choix : statut `duplicate · ligne 3`, focus revenu sur la ligne 3.
- Échap : focus revenu ; clic ailleurs, défilement : fermé sans choix.
- Clic droit dans le champ de la zone : menu du navigateur (aucun menu de Cristal).
- Zones imbriquées : seul le menu intérieur s'ouvre.
- Clic droit au bord droit et en bas de la fenêtre : menu entièrement visible.

## 4. Appui long (US3)

Contexte tactile (`hasTouch`) :

- Appui tenu 600 ms : menu au doigt, aucune ligne activée, aucune sélection.
- Appui bref : la ligne est activée normalement.
- Glissement : aucun menu, 20 essais sur 20 (SC-005).

## 5. Non-régression et qualité

```bash
pnpm --filter playground-next exec playwright test -c pw-3170.config.ts --project=e2e --workers=2 tests/menu.spec.ts
pnpm --filter playground-next visual
node packages/core/scripts/sizes.mjs
pnpm check:lines
pnpm --filter docs build
```

Attendu :
- `menu.spec.ts` et les captures du menu inchangés (SC-006) ;
- axe sans violation, barre et menu, dans les deux thèmes (SC-004) ;
- les 4 barres écrites à la main passent au composant (SC-002) : `grep -rn 'role="toolbar"' docs playground --include=*.tsx` ne renvoie rien ;
- pages « Barre d'outils » et « Menu contextuel » dans les deux langues.
