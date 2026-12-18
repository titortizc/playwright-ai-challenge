import type { Actor } from './Actor';
import type { Performable } from './Performable';

export abstract class Task implements Performable {
  abstract performAs(actor: Actor): Promise<void>;
  abstract toString(): string;
}
