# Contrat : lecture de droite à gauche

Ce que garantit Cristal à une application qui déclare un sens de lecture. Aucune API nouvelle : le contrat porte sur le comportement.

## Usage

```html
<html dir="rtl" lang="ar">
  …
  <section dir="ltr">…</section> <!-- un conteneur peut revenir de gauche à droite -->
</html>
```

```tsx
<div dir="rtl">
  <CrPagination total={12} />
</div>
```

Rien d'autre : aucun réglage par composant, aucun fournisseur React.

## Garanties

1. **Héritage** : chaque composant suit le sens de son plus proche ancêtre qui porte `dir`, à travers les shadow DOM, y compris dans un autre composant.
2. **Gauche à droite inchangé** : sans `dir="rtl"`, le rendu est identique au pixel près, et chaque test existant passe sans modification.
3. **Miroir** : alignements, marges, bordures latérales, icônes avant et après, colonnes épinglées, barres de défilement et poignées sont en miroir. Les exceptions sont nommées (data-model.md).
4. **Mouvements** : une entrée « depuis le début » part de la droite en droite à gauche.
5. **Clavier** : les flèches logiques s'échangent, les flèches physiques non (data-model.md, tableau des touches). Haut, bas, Début, Fin et les pages ne changent jamais.
6. **Icônes** : seules les icônes directionnelles sont retournées.
7. **Panneaux** : alignés sur le bord droit de leur déclencheur en droite à gauche, toujours entièrement dans l'écran. L'infobulle `start` est du côté du début de lecture.
8. **Nombres** : chiffres, signe, pourcentage et unité gardent l'ordre du format français ou anglais.
9. **Saisies** : dates, heures, cartes, codes et quantités se saisissent de gauche à droite.
10. **Changement en cours de route** : le style suit tout de suite ; le clavier suit à la touche suivante.
11. **Rendu serveur** : le miroir est juste dès le premier affichage, sans script.

## Ce qui ne change pas

- Les textes intégrés restent en français et en anglais ; une page en arabe ou en hébreu reçoit l'anglais.
- Les chiffres restent latins et le calendrier grégorien.
- Les graphiques gardent leur axe du temps de gauche à droite, et leurs flèches suivent cet axe.
- Aucune police propre à l'arabe ou à l'hébreu n'est fournie.

## Accessibilité

- Les motifs APG prévoient l'échange des flèches en droite à gauche ; Cristal l'applique à chaque composant concerné.
- L'ordre de lecture des lecteurs d'écran suit le DOM, qui ne change pas : seul l'affichage se met en miroir.
- Axe, sans violation, en droite à gauche, dans les deux thèmes.
