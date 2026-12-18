import fs from 'node:fs';
import path from 'node:path';
import { RUTA_LLAMADAS_IA } from '../config/sesion';

export function registrarLlamada(maximo: number): void {
  fs.mkdirSync(path.dirname(RUTA_LLAMADAS_IA), { recursive: true });
  fs.appendFileSync(RUTA_LLAMADAS_IA, '.', 'utf-8');
  const usadas = fs.readFileSync(RUTA_LLAMADAS_IA, 'utf-8').length;
  if (usadas > maximo) {
    throw new Error(`Se alcanzó el tope de ${maximo} llamadas a la IA en esta ejecución (AI_MAX_LLAMADAS).`);
  }
}

export function reiniciarCuenta(): void {
  fs.rmSync(RUTA_LLAMADAS_IA, { force: true });
}
