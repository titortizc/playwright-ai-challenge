import type { Actor } from './Actor';

/** Actividad que el actor puede ejecutar. Su descripción aparece como paso en los reportes. */
export interface Performable {
  performAs(actor: Actor): Promise<void>;
  toString(): string;
}
