import { defineConfig } from '@playwright/test'

/**
 * Jedna sada scénářů (tests/*.spec.ts) se spouští proti třem frontendům:
 *  - react-plain: fe-react, cesta /plain
 *  - react-mui:   fe-react, cesta /mui
 *  - angular:     fe-angular
 * Všechny mluví s jedním backendem (profil "e2e" s krátkou platností JWT).
 * baseURL končí lomítkem, aby šlo psát relativní cesty (page.goto('movies')).
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 3,
  retries: 0,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'react-plain', use: { baseURL: 'http://localhost:5173/plain/' } },
    { name: 'react-mui', use: { baseURL: 'http://localhost:5173/mui/' } },
    { name: 'angular', use: { baseURL: 'http://localhost:4200/' } },
  ],
  // Servery se spustí automaticky; už běžící (stejný port) se znovu použijí.
  // POZOR: běžící backend musí mít profil "e2e", jinak neprojde test expirace.
  webServer: [
    {
      command: 'node scripts/run-backend.mjs',
      url: 'http://localhost:8080/api/movies', // 401 = backend běží
      reuseExistingServer: true,
      timeout: 180_000,
    },
    {
      command: 'npm run dev',
      cwd: '../fe-react',
      url: 'http://localhost:5173/',
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: 'npm start',
      cwd: '../fe-angular',
      url: 'http://localhost:4200/',
      reuseExistingServer: true,
      timeout: 180_000,
      env: { NG_CLI_ANALYTICS: 'false', CI: 'true' },
    },
  ],
})
