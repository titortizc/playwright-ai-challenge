import { createBdd, test as base } from 'playwright-bdd';
import { credencialesAdministrador } from '../config/ambientes';
import { RUTA_SESION } from '../config/sesion';
import type { ClienteIA } from '../ia/ClienteIA';
import { crearExpectAI, type ExpectAI } from '../ia/expectAI';
import { crearClienteIA } from '../ia/crearClienteIA';
import { RegistroDeRed } from '../red/RegistroDeRed';
import { asegurarSesion } from '../red/sesionDeAdministrador';
import { Actor, ConsultarIA, NavegarEnLaWeb } from '../screenplay';

type Fixtures = {
  ia: ClienteIA;
  expectAI: ExpectAI;
  registroDeRed: RegistroDeRed;
  huesped: Actor;
  administradora: Actor;
};

/** Objeto `test` extendido: cada escenario recibe actores nuevos, cada uno con su propia página. */
export const test = base.extend<Fixtures>({
  // Automático: adjunta a cada escenario las peticiones y respuestas de la API, aunque falle.
  registroDeRed: [
    async ({ context }, use, testInfo) => {
      const registro = new RegistroDeRed();
      registro.observar(context);
      await use(registro);
      await registro.adjuntar(testInfo);
    },
    { auto: true },
  ],

  // Cliente de IA encapsulado (Claude u Ollama, según AI_PROVIDER). Solo llama a la IA cuando un paso lo pide.
  ia: async ({}, use) => {
    await use(crearClienteIA());
  },

  // Helper de aserciones semánticas: expectAI(texto, intencion) y expectAI.not(texto, intencion).
  expectAI: async ({ ia }, use) => {
    await use(crearExpectAI(ConsultarIA.con(ia)));
  },

  huesped: async ({ page, ia }, use) => {
    await use(Actor.named('El huésped').whoCan(NavegarEnLaWeb.con(page), ConsultarIA.con(ia)));
  },

  // Reutiliza la sesión que guardó el setup. Si venció (el sitio reinicia su base de datos) o no existe, como en
  // el modo UI, inicia sesión de nuevo por API y lo adjunta al reporte.
  // Su contexto lo crea este fixture, así que su video se graba y se adjunta aquí, con el mismo criterio del resto.
  administradora: async ({ browser, baseURL, registroDeRed, video }, use, testInfo) => {
    if ((await asegurarSesion(baseURL!, RUTA_SESION, credencialesAdministrador)) === 'renovada') {
      await testInfo.attach('sesión renovada', {
        body: 'La sesión guardada no era válida o no existía; se inició sesión de nuevo por API.',
        contentType: 'text/plain',
      });
    }
    const modo = typeof video === 'string' ? video : video.mode;
    const contexto = await browser.newContext({
      baseURL,
      storageState: RUTA_SESION,
      timezoneId: 'UTC',
      recordVideo: modo === 'off' ? undefined : { dir: testInfo.outputPath('video-administradora') },
    });
    registroDeRed.observar(contexto);
    const pagina = await contexto.newPage();
    try {
      await use(Actor.named('La administradora').whoCan(NavegarEnLaWeb.con(pagina)));
    } finally {
      await contexto.close();
      const ruta = await pagina.video()?.path();
      const fallo = testInfo.status !== testInfo.expectedStatus;
      if (ruta && (modo === 'on' || fallo)) {
        await testInfo.attach('video de la administradora', { path: ruta, contentType: 'video/webm' });
      }
    }
  },
});

export const { Given: Dado, When: Cuando, Then: Entonces } = createBdd(test);
