import { Config } from '@stencil/core';
import { reactOutputTarget } from '@stencil/react-output-target';
import { writeEditorData } from './scripts/editor-data';
import { inlineIcons } from './scripts/inline-icons';

export const config: Config = {
  namespace: 'cristal',
  // Les composants importent leurs icônes du jeu ; le build écrit le tracé à la place (spec 013).
  rollupPlugins: { before: [inlineIcons()] },
  outputTargets: [
    { type: 'dist', esmLoaderPath: '../loader' },
    { type: 'dist-custom-elements', externalRuntime: false, customElementsExportBehavior: 'single-export-module' },
    { type: 'dist-hydrate-script', dir: 'hydrate' },
    { type: 'docs-json', file: '../../docs/generated/components.json' },
    // Description standard des éléments, et autocomplétion des balises cr-* dans VS Code : publiées avec le paquet.
    { type: 'docs-custom-elements-manifest', file: 'custom-elements.json' },
    { type: 'docs-custom', generator: (docs) => writeEditorData(docs, __dirname) },
    reactOutputTarget({
      outDir: '../react/src/generated/',
      hydrateModule: '@cristal-ui/core/hydrate',
      clientModule: '@cristal-ui/react',
    }),
  ],
};
