import fs from 'node:fs';
import { test } from '@playwright/test';
import { credencialesAdministrador } from '../config/ambientes';
import { RUTA_SESION } from '../config/sesion';
import { SinRespuestaDeLaApi } from '../red/SinRespuestaDeLaApi';
import { asegurarSesion } from '../red/sesionDeAdministrador';
import { Actor, ConsumirApi } from '../screenplay';
import { EliminarReservasDePrueba, type ResultadoDeLaLimpieza } from '../tasks/EliminarReservasDePrueba';
import { borrarRegistro, reservasRegistradas } from '../utils/RegistroDeReservas';

/** Global teardown: borra las reservas creadas por las pruebas y la sesión guardada.
 * Si el sitio no responde, no falla: conserva el registro para que la próxima ejecución las borre. */

test('borrar las reservas de prueba y la sesión', async ({ playwright, baseURL }) => {
  const reservas = reservasRegistradas();
  try {
    if (reservas.length === 0) {
      return;
    }
    // La sesión pudo vencer durante una ejecución larga: se valida y, si hace falta, se renueva.
    await asegurarSesion(baseURL!, RUTA_SESION, credencialesAdministrador);
    await borrarReservas(playwright.request, baseURL, reservas.length);
    borrarRegistro();
  } catch (error) {
    if (!(error instanceof SinRespuestaDeLaApi)) {
      throw error;
    }
    anotar(`${error.message} Las reservas quedan registradas para la próxima ejecución.`);
  } finally {
    fs.rmSync(RUTA_SESION, { force: true });
  }
});

async function borrarReservas(
  creador: typeof import('@playwright/test').request,
  baseURL: string | undefined,
  total: number,
): Promise<void> {
  // Una reserva solo se borra si coincide con la del sitio; las ajenas y las que ya no existen no se tocan.
  const request = await creador.newContext({ baseURL, storageState: RUTA_SESION });
  try {
    const administradora = Actor.named('La administradora').whoCan(ConsumirApi.con(request));
    await administradora.attemptsTo(EliminarReservasDePrueba.de(reservasRegistradas()));
    const { borradas, yaNoExistian, ajenas, sinNumero } = administradora.recall<ResultadoDeLaLimpieza>(
      EliminarReservasDePrueba.RESULTADO,
    );
    anotar(
      `${borradas} de ${total} reservas borradas; ${yaNoExistian} ya no existían, ` +
        `${ajenas} tenían el número ocupado por otra reserva y ${sinNumero} no tenían número.`,
    );
  } finally {
    await request.dispose();
  }
}

function anotar(descripcion: string): void {
  console.log(`[limpieza] ${descripcion}`);
  test.info().annotations.push({ type: 'limpieza', description: descripcion });
}
