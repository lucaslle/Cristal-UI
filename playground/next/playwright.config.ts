import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  // Une seule plateforme produit les références : le conteneur Playwright (scripts/visual.sh et la CI).
  // Seuil 0 : un token de couleur changé d'une nuance se voit ; l'anticrénelage reste ignoré par la comparaison.
  snapshotPathTemplate: '{testDir}/visual/__screenshots__/{arg}{ext}',
  use: { baseURL: 'http://localhost:3100' },
  expect: { toHaveScreenshot: { threshold: 0, maxDiffPixels: 0, animations: 'disabled', caret: 'hide' } },
  projects: [
    { name: 'e2e', testIgnore: 'visual/**' },
    { name: 'visual', testMatch: 'visual/**/*.spec.ts', use: { viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' } },
  ],
  webServer: {
    command: 'pnpm start --port 3100',
    url: 'http://localhost:3100',
    reuseExistingServer: !process.env.CI,
  },
});
