import type { APIResponse } from '@playwright/test';
import { SinRespuestaDeLaApi } from './SinRespuestaDeLaApi';

/** El sitio es público y a veces lento: se le da más tiempo que a las acciones en la página. */
export const TIEMPO_DE_LA_API = 30_000;

/** Ejecuta una llamada a la API y, si falla la conexión, lanza un error sin los encabezados de la petición. */
export async function llamarApi(descripcion: string, llamada: () => Promise<APIResponse>): Promise<APIResponse> {
  try {
    return await llamada();
  } catch {
    throw new SinRespuestaDeLaApi(descripcion, TIEMPO_DE_LA_API / 1000);
  }
}
