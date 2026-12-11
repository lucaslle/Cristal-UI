---
'@cristal-ui/core': minor
'@cristal-ui/react': minor
---

<!-- fr -->
Éditeur de texte riche : `cr-rich-text` met en forme un texte avec six formats seulement (paragraphes, gras, italique, listes à puces et numérotées, liens), par une barre d'outils ou au clavier (Ctrl ou Cmd + B, I, K, et + Maj + 8 ou 7). Sa valeur est du HTML réduit à ces formats : la valeur donnée, le collage (Word, Google Docs, pages web) et le dépôt sont nettoyés, les adresses de lien hors http, https, mailto, tel et relatives sont refusées. Il suit les formulaires comme les autres champs et se rend côté serveur. Nouvelles icônes : `bold`, `italic`, `list`, `list-ordered`.

Le rendu serveur échappe maintenant les guillemets des props : `@stencil/react-output-target` passe en 1.9.0, la version 1.7.0 laissait une valeur contenant `"` sortir de son attribut.

<!-- en -->
Rich text editor: `cr-rich-text` formats text with six formats only (paragraphs, bold, italic, bulleted and numbered lists, links), from a toolbar or the keyboard (Ctrl or Cmd + B, I, K, and + Shift + 8 or 7). Its value is HTML reduced to these formats: the given value, pasting (Word, Google Docs, web pages) and dropping are cleaned, and link addresses other than http, https, mailto, tel and relative ones are refused. It joins forms like the other fields and renders on the server. New icons: `bold`, `italic`, `list`, `list-ordered`.

Server rendering now escapes quotes in props: `@stencil/react-output-target` moves to 1.9.0, since 1.7.0 let a value holding `"` break out of its attribute.
