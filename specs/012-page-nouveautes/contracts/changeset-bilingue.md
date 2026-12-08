# Contrat : changeset bilingue

## Format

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

- **Ordre** : `<!-- fr -->` puis `<!-- en -->`, chacun seul sur sa ligne ; le premier est la première ligne du texte.
- **Consigne d'action** : facultative ; une citation à la fin du bloc, qui commence par `**À faire :**` (français) ou `**To do:**` (anglais). Elle peut tenir sur plusieurs lignes de citation.
- **Version majeure** : un paquet en `major` impose la consigne dans les deux langues (note de migration, principe VII).
- **Le reste du Markdown** (code, listes, liens) est libre et se retrouve tel quel sur la page.

## Garanties

- `pnpm check:changesets` passe quand chaque fichier `.changeset/*.md` (sauf `README.md`) suit ce format.
- Sinon il affiche une ligne par problème, `<fichier> : <problème>.`, et sort avec le code 1. Les problèmes possibles sont listés dans [data-model.md](../data-model.md#problème-dun-changeset-vérification-ci).
- La CI (`ci.yml`) lance cette vérification à chaque PR ; une PR sans changeset passe.
- Le journal `CHANGELOG.md` de chaque paquet contient les deux textes ; npm et GitHub n'affichent pas les marqueurs.

## Entrées sans marqueur

Une entrée de journal sans `<!-- fr -->` ni `<!-- en -->` est lue comme de l'anglais. Cela couvre les 54 entrées de 0.1.0 et 0.1.1, qui ne sont pas traduites. La vérification CI ne lit que `.changeset/`, jamais les journaux.
