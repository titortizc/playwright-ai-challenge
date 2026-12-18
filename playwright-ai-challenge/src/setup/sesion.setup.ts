import { test } from '@playwright/test';
import { credencialesAdministrador } from '../config/ambientes';
import { RUTA_SESION } from '../config/sesion';
import { asegurarSesion } from '../red/sesionDeAdministrador';

/**
 * Global setup: inicia sesión una sola vez y guarda la sesión.
 * El inicio de sesión es por API, para que la clave no quede en los pasos del reporte.
 */
test('iniciar sesión como administradora y guardar la sesión', async ({ baseURL }) => {
  await asegurarSesion(baseURL!, RUTA_SESION, credencialesAdministrador, { forzar: true });
});
