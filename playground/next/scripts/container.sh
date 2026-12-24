#!/bin/sh
# Playwright dans le conteneur de la CI, qui contient Chromium, Firefox et WebKit : rien à installer sur le poste.
# Le dépôt est monté à son propre chemin, comme l'attend le build de Next. Les arguments sont passés à Playwright,
# par exemple --project=firefox tests/link.spec.ts.
# core=0 : un navigateur qui s'arrête ne laisse pas de fichier core dans le dépôt.
set -e
root=$(cd "$(dirname "$0")/../../.." && pwd)
exec docker run --rm --ipc=host --ulimit core=0 --user "$(id -u):$(id -g)" \
  -e HOME=/tmp -e CI=1 -e NODE_OPTIONS=--max-old-space-size=2048 \
  -v "$root:$root" -w "$root/playground/next" \
  mcr.microsoft.com/playwright:v1.65.0-noble \
  sh -c 'npm install --global --prefix /tmp/pnpm --silent pnpm@9.12.1 && PATH=/tmp/pnpm/bin:$PATH pnpm exec playwright test "$@"' playwright "$@"
