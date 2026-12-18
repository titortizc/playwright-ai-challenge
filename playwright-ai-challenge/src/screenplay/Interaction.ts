import type { Actor } from './Actor';
import type { Performable } from './Performable';

/** Acción básica sobre la aplicación. Es la capa que usa las habilidades del actor. */
export abstract class Interaction implements Performable {
  abstract performAs(actor: Actor): Promise<void>;
  abstract toString(): string;
}
