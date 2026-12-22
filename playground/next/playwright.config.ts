import { defineConfig } from '@playwright/test';

// La même suite dans trois moteurs ; webkit est celui de Safari. Les captures restent dans Chromium (projet visual).
// La trace n'enregistre pas la page à chaque geste : assez lent pour manquer une animation. Une image est prise à l'échec.
const e2e = (name: string, browserName: 'chromium' | 'firefox' | 'webkit') => ({
  name,
  testIgnore: 'visual/**',
  use: { browserName, screenshot: 'only-on-failure' as const, trace: { mode: 'retain-on-failure' as const, snapshots: false, screenshots: false } },
});

export default defineConfig({
  testDir: 'tests',
  // Une seule plateforme produit les références : le conteneur Playwright (scripts/visual.sh et la CI).
  // Seuil 0 : un token de couleur changé d'une nuance se voit ; l'anticrénelage reste ignoré par la comparaison.
  snapshotPathTemplate: '{testDir}/visual/__screenshots__/{arg}{ext}',
  use: { baseURL: 'http://localhost:3100' },
  expect: { toHaveScreenshot: { threshold: 0, maxDiffPixels: 0, animations: 'disabled', caret: 'hide' } },
  projects: [
    e2e('e2e', 'chromium'),
    e2e('firefox', 'firefox'),
    e2e('webkit', 'webkit'),
    { name: 'visual', testMatch: 'visual/**/*.spec.ts', use: { viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' } },
  ],
  webServer: {
    command: 'pnpm start --port 3100',
    url: 'http://localhost:3100',
    reuseExistingServer: !process.env.CI,
  },
});
