#!/bin/sh
# Captures dans le conteneur Playwright de la CI : seul cet environnement produit et compare les références
# (polices, rendu du texte). Le dépôt est monté à son propre chemin, comme l'attend le build de Next.
# Les arguments sont passés à Playwright, par exemple --update-snapshots.
set -e
root=$(cd "$(dirname "$0")/../../.." && pwd)
exec docker run --rm --ipc=host --user "$(id -u):$(id -g)" \
  -e HOME=/tmp -e CI=1 \
  -v "$root:$root" -w "$root/playground/next" \
  mcr.microsoft.com/playwright:v1.65.0-noble \
  sh -c 'npm install --global --prefix /tmp/pnpm --silent pnpm@9.12.1 && PATH=/tmp/pnpm/bin:$PATH pnpm exec playwright test --project=visual "$@"' visual "$@"
