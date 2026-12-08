# Data model : page « Nouveautés »

## Entrée de journal (lue dans un `CHANGELOG.md`)

| Champ | Type | Règle |
|---|---|---|
| `id` | chaîne | Hash court du commit qui a ajouté le changeset (`a3aaf6a`). Une entrée sans hash n'est pas un changement (R2). |
| `kind` | `major` \| `minor` \| `patch` | Titre `###` sous lequel elle se trouve. |
| `markdown` | chaîne | Première ligne et lignes suivantes, sans le décalage de deux espaces. |

## Texte d'un changement (découpé dans `markdown`)

| Champ | Type | Règle |
|---|---|---|
| `text.fr` | Markdown ? | Bloc après `<!-- fr -->`, sans la consigne. |
| `text.en` | Markdown ? | Bloc après `<!-- en -->`, sans la consigne ; tout le texte quand il n'y a aucun marqueur (entrées publiées). |
| `action.fr` | Markdown ? | Citation `> **À faire :** …` du bloc français, sans l'étiquette. |
| `action.en` | Markdown ? | Citation `> **To do:** …` du bloc anglais, sans l'étiquette. |

## Changement (fusion des trois journaux)

| Champ | Type | Règle |
|---|---|---|
| `id` | chaîne | Hash ; unique dans toute la page. |
| `packages` | (`core` \| `react` \| `tokens`)[] | Journaux qui contiennent ce hash, dans cet ordre. |
| `section` | `action` \| `feature` \| `fix` | `action` si `kind` vaut `major` ou si une consigne existe ; sinon `feature` pour `minor`, `fix` pour `patch` (R5). |
| `text` | `{ fr?, en? }` | Au moins une langue. |
| `action` | `{ fr?, en? }` | Vide sauf consigne. |

## Version

| Champ | Type | Règle |
|---|---|---|
| `version` | chaîne | `x.y.z`, partagé par les trois paquets (`fixed`). |
| `date` | `AAAA-MM-JJ` \| `null` | Fusion sur `main` qui a écrit le titre (R3) ; `null` sans historique. |
| `type` | `major` \| `minor` \| `patch` | Le plus fort `kind` de ses entrées, tous journaux confondus. |
| `changes` | Changement[] | Dans l'ordre du journal du core, puis ceux des autres journaux absents du core. |

Une version sans changement (« No changes in this release. » partout) n'est pas listée.

## Fichier généré : `docs/generated/changelog.json`

```json
{
  "versions": [
    {
      "version": "0.1.1",
      "date": "2026-11-26",
      "type": "patch",
      "changes": [
        { "id": "fa28e2d", "packages": ["core"], "section": "fix", "text": { "en": "Server rendering…" }, "action": {} }
      ]
    }
  ],
  "components": { "cr-select": "liste-deroulante", "cr-toaster": "alerte" }
}
```

`components` relie chaque balise citée par un `<ApiReference tag>` au nom de la page qui la documente, le même dans les deux langues.

## Choix « depuis une version » (vue client)

| État | Source | Effet |
|---|---|---|
| `from` absent | adresse sans `?from=` | Toutes les versions, une par une. |
| `from` = une version connue, pas la dernière | `?from=0.1.0` ou la liste | Changements des versions strictement plus récentes, regroupés par rubrique. |
| `from` inconnu, mal formé ou la dernière | adresse | Toutes les versions et un message qui le dit. |

Les versions se comparent nombre par nombre (`0.10.0` > `0.9.0`).

## Problème d'un changeset (vérification CI)

| Cas | Message |
|---|---|
| Pas de bloc `<!-- fr -->` ou bloc vide | `<fichier> : texte français manquant (<!-- fr -->).` |
| Pas de bloc `<!-- en -->` ou bloc vide | `<fichier> : texte anglais manquant (<!-- en -->).` |
| Consigne dans une seule langue | `<fichier> : consigne « À faire » sans sa traduction (To do).` (ou l'inverse) |
| Un paquet en `major` sans consigne | `<fichier> : une version majeure demande une consigne dans les deux langues.` |
