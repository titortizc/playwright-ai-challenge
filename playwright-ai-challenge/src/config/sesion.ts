import path from 'node:path';

const RAIZ = path.resolve(__dirname, '../..');

/** Carpeta de las pruebas de setup y teardown. */
export const RUTA_SETUP = path.join(RAIZ, 'src/setup');

/** Archivos temporales de la ejecución. La carpeta `.auth` no se sube al repositorio. */
export const RUTA_SESION = path.join(RAIZ, '.auth/storageState.json');
export const RUTA_RESERVAS_CREADAS = path.join(RAIZ, '.auth/reservas-creadas.jsonl');
export const RUTA_LLAMADAS_IA = path.join(RAIZ, '.auth/llamadas-ia.log');
