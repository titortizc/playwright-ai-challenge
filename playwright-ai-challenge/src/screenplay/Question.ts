import type { Actor } from './Actor';

/** Consulta sobre el estado de la aplicación. */
export abstract class Question<T> {
  abstract answeredBy(actor: Actor): Promise<T>;
  abstract toString(): string;
}
