# Data model : outillage qualité

## Image de référence

| Champ | Règle |
|---|---|
| Nom | `<balise>[--<état>][--<taille>]--<thème>.png`, par exemple `cr-input--s--dark.png`, `cr-select--ouvert--light.png` |
| Balise | Une balise publique de `components.json`, ou une partie capturée avec son parent |
| État | Par défaut (omis), ou `ouvert` pour un composant qui s'ouvre au-dessus de la page |
| Taille | Seulement pour les 16 champs : `s`, `m` ou `l` |
| Thème | `light` ou `dark` |
| Emplacement | `playground/next/tests/visual/__screenshots__/`, versionné |
| Production | Uniquement dans le conteneur Playwright de la version installée (research R2) |

**Couverture** : chaque balise de `components.json` est soit capturée, soit dans la table des parties d'un parent. Sinon, le test de couverture échoue en la nommant.

| Partie | Capturée avec |
|---|---|
| `cr-accordion-item` | `cr-accordion` |
| `cr-grid-item` | `cr-grid-layout` |
| `cr-step` | `cr-stepper` |
| `cr-tab-panel` | `cr-segmented` (onglets) |

**Cycle de vie** :

```text
absente ──(premier passage, visual:update)──▶ référence
référence ──(changement d'apparence)──▶ échec en CI : attendue, obtenue, différence en artefact
échec ──(changement voulu : visual:update, référence commitée)──▶ référence
échec ──(changement non voulu : correction du style)──▶ référence inchangée
```

## Seuil de poids (`packages/core/size-limits.json`)

```json
{
  "total": 182300,
  "tokens": 4100,
  "cr-accordion": 6200,
  "cr-input": 5100
}
```

| Clé | Valeur |
|---|---|
| `<balise>` | Poids compressé maximal du composant importé seul, en octets |
| `total` | Poids compressé maximal de tout `dist/components` |
| `tokens` | Poids compressé maximal de `tokens.css` et `tokens-dark.css` |

**Règles** :
- La valeur initiale est le poids mesuré + 10 %, arrondi à la centaine supérieure.
- `sizes --update` ajoute seulement les clés manquantes.
- Un relèvement se fait à la main, dans la PR.
- Un seuil n'est jamais abaissé par l'outil.

## Mesure des poids (`sizes.json`, artefact de CI et fichier de la doc)

```json
{
  "version": "0.2.0",
  "components": { "cr-input": 4630, "cr-select": 7012 },
  "total": 165720,
  "tokens": 3710
}
```

`version` n'est rempli que pour la mesure d'une version publiée, dans la doc. En CI, c'est l'empreinte du commit.

**Ligne du rapport** :

| Composant | Poids | Écart avec `main` | Seuil | État |
|---|---|---|---|---|
| `cr-input` | 4,6 ko | +0,2 ko | 5,1 ko | ✅ |
| `cr-select` | 7,4 ko | +0,9 ko | 7,3 ko | ❌ dépasse |

Les écarts nuls sont regroupés en fin de rapport, pour que la relecture voie d'abord ce qui bouge.

## Données pour l'éditeur

**`custom-elements.json`** : manifeste standard produit par Stencil, sans retouche.

**`vscode-data.json`** (format HTML Custom Data 1.1) :

```json
{
  "version": 1.1,
  "tags": [
    {
      "name": "cr-input",
      "description": { "kind": "markdown", "value": "Champ texte…" },
      "attributes": [
        { "name": "size", "description": "Taille…", "values": [{ "name": "s" }, { "name": "m" }, { "name": "l" }] }
      ],
      "references": [
        { "name": "Documentation", "url": "https://lucaslle.github.io/Cristal-UI/docs/composants/champ-texte" },
        { "name": "Documentation (English)", "url": "https://lucaslle.github.io/Cristal-UI/en/docs/composants/champ-texte" }
      ]
    }
  ]
}
```

**Règles** :
- **Balises** : toutes les balises de `components.json`, plus une par icône `cr-icon-*`.
- **Attributs** : le nom d'attribut de chaque propriété qui en a un (les propriétés sans attribut, comme les tableaux et les objets, n'y figurent pas). Les valeurs ne sont listées que pour un type union de chaînes.
- **Références** : la page qui contient `<ApiReference tag="…">`, ou la page du parent pour une partie, ou la page des icônes.

## Règle des 200 lignes

| Fichiers vérifiés | Exclus |
|---|---|
| Fichiers versionnés `.ts`, `.tsx`, `.css`, `.mjs` de `packages/*/src`, `packages/*/scripts`, `docs/components`, `docs/lib`, `docs/demos` | `components.d.ts`, tout chemin contenant `generated/`, le playground |

En échec, une ligne par fichier : `packages/core/src/components/cr-search/cr-search.css : 337 lignes (limite : 199)`.
