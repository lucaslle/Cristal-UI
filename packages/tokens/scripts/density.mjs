// Ajoute les classes de densité (src/density.css) à la fin de build/tokens.css : un seul import pour les utilisateurs.
import { appendFileSync, readFileSync } from 'node:fs';

appendFileSync(new URL('../build/tokens.css', import.meta.url), `\n${readFileSync(new URL('../src/density.css', import.meta.url), 'utf8')}`);
