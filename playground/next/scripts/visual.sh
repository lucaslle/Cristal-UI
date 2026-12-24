#!/bin/sh
# Captures : seul le conteneur de la CI produit et compare les références (polices, rendu du texte).
# Les arguments sont passés à Playwright, par exemple --update-snapshots.
exec sh "$(dirname "$0")/container.sh" --project=visual "$@"
