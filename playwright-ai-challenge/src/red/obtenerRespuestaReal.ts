import type { APIResponse, Route } from '@playwright/test';

const INTENTOS = 2;
const TIEMPO_POR_INTENTO = 25_000;

export async function obtenerRespuestaReal(ruta: Route): Promise<APIResponse> {
  for (let intento = 1; ; intento++) {
    try {
      return await ruta.fetch({ timeout: TIEMPO_POR_INTENTO });
    } catch (error) {
      if (intento >= INTENTOS) {
        // Solo la primera línea: el registro completo de Playwright incluye los encabezados de la petición.
        const causa = (error instanceof Error ? error.message : String(error)).split('\n')[0];
        throw new Error(`No se pudo obtener la respuesta real de ${ruta.request().url()} en ${INTENTOS} intentos: ${causa}`);
      }
    }
  }
}
