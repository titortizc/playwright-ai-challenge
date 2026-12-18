import { randomInt } from 'node:crypto';

/** Separador de variantes dentro de una celda del Excel. */
export const SEPARADOR_DE_VARIANTES = '||';

/** Elige una de las variantes de la celda, para que el texto cambie en cada ejecución. */
export function elegirAlAzar(celda: string): string {
  const variantes = celda
    .split(SEPARADOR_DE_VARIANTES)
    .map((variante) => variante.trim())
    .filter((variante) => variante !== '');
  if (variantes.length === 0) {
    throw new Error('La celda no tiene variantes de texto.');
  }
  return variantes[randomInt(variantes.length)] ?? '';
}
