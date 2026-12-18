import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { nombreAmbiente, urlBase } from './src/config/ambientes';
import { RUTA_SETUP } from './src/config/sesion';
import { reiniciarCuenta } from './src/ia/PresupuestoDeLlamadas';

// Por defecto, como pide el enunciado, las evidencias se guardan solo cuando un escenario falla.
// Con EVIDENCIAS=siempre (npm run test:evidencias) se guardan en todos los escenarios.
const EVIDENCIAS_SIEMPRE = process.env.EVIDENCIAS === 'siempre';
// Pausa entre acciones, para seguir la prueba con el navegador visible (npm run test:visible).
const PAUSA_MS = Number(process.env.PAUSA_MS ?? 0);

// El tope de llamadas a la IA (AI_MAX_LLAMADAS) es por ejecución. Playwright lee esta configuración al empezar cada
// ejecución, también en el modo UI, donde el setup no se repite; los workers la leen de nuevo, pero no reinician.
if (!process.env.TEST_WORKER_INDEX) {
  reiniciarCuenta();
}

const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'src/steps/**/*.ts',
  language: 'es',
});

export default defineConfig({
  testDir,
  // Holgado: el sitio es público y a veces lento, y una intercepción puede reintentar su petición.
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,

  reporter: [
    ['line'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        environmentInfo: { Ambiente: nombreAmbiente(), URL: urlBase(), Node: process.version },
      },
    ],
  ],

  use: {
    baseURL: urlBase(),
    trace: EVIDENCIAS_SIEMPRE ? 'on' : 'retain-on-failure',
    screenshot: EVIDENCIAS_SIEMPRE ? 'on' : 'only-on-failure',
    video: EVIDENCIAS_SIEMPRE ? 'on' : 'retain-on-failure',
    launchOptions: { slowMo: PAUSA_MS },
    locale: 'en-GB',
    // La búsqueda por fechas convierte a UTC: con otra zona horaria puede correrse un día.
    timezoneId: 'UTC',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },

  // chromium va primero: el modo UI (npx playwright test --ui) muestra por defecto el primer proyecto.
  // Las dependencias se resuelven por nombre, así que el orden no cambia cuándo corren setup y limpieza.
  projects: [
    { name: 'chromium', dependencies: ['setup'], use: { ...devices['Desktop Chrome'] } },
    // Inicia sesión una vez por API y guarda la sesión; al final, "limpieza" borra las reservas de las pruebas.
    { name: 'setup', testDir: RUTA_SETUP, testMatch: /\.setup\.ts$/, teardown: 'limpieza', use: { trace: 'off' } },
    // Sin traza en la limpieza: guardaría la cookie de sesión de las llamadas a la API.
    { name: 'limpieza', testDir: RUTA_SETUP, testMatch: /\.teardown\.ts$/, use: { trace: 'off' } },
  ],
});
