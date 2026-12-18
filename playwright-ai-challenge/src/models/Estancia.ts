import { randomInt } from 'node:crypto';

const UN_DIA = 24 * 60 * 60 * 1000;
const DIAS_DE_ANTICIPACION = { minimo: 30, maximo: 330 };

/** Fechas de una reserva, en formato AAAA-MM-DD y calculadas en UTC. */
export class Estancia {
  private constructor(
    readonly entrada: string,
    readonly salida: string,
  ) {}

  /** El sitio es compartido: se usan fechas al azar para no chocar con otras reservas. */
  static futura(noches: number): Estancia {
    const dias = randomInt(DIAS_DE_ANTICIPACION.minimo, DIAS_DE_ANTICIPACION.maximo);
    const entrada = Date.now() + dias * UN_DIA;
    return new Estancia(formatear(entrada), formatear(entrada + noches * UN_DIA));
  }

  toString(): string {
    return `${this.entrada} - ${this.salida}`;
  }
}

function formatear(fecha: number): string {
  return new Date(fecha).toISOString().slice(0, 10);
}
