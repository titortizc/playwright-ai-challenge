import fs from 'node:fs';
import path from 'node:path';
import { RUTA_RESERVAS_CREADAS } from '../config/sesion';
import type { ReservaCreada } from '../models/ReservaCreada';

/**
 * Lista de reservas creadas por las pruebas, para que la limpieza borre solo esas.
 * Cada worker agrega una línea; la limpieza la lee al final y borra el archivo.
 */
export function registrarReserva(reserva: ReservaCreada): void {
  fs.mkdirSync(path.dirname(RUTA_RESERVAS_CREADAS), { recursive: true });
  fs.appendFileSync(RUTA_RESERVAS_CREADAS, `${JSON.stringify(reserva)}\n`, 'utf-8');
}

export function reservasRegistradas(): ReservaCreada[] {
  if (!fs.existsSync(RUTA_RESERVAS_CREADAS)) {
    return [];
  }
  return fs
    .readFileSync(RUTA_RESERVAS_CREADAS, 'utf-8')
    .split('\n')
    .filter((linea) => linea.trim() !== '')
    .map((linea) => JSON.parse(linea) as ReservaCreada);
}

export function borrarRegistro(): void {
  fs.rmSync(RUTA_RESERVAS_CREADAS, { force: true });
}
