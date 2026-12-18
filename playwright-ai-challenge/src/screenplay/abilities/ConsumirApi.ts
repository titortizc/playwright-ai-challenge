import type { APIRequestContext } from '@playwright/test';
import type { Ability } from '../Ability';
import type { Actor } from '../Actor';

/** Permite al actor llamar a la API de la aplicación. */
export class ConsumirApi implements Ability {
  private constructor(readonly request: APIRequestContext) {}

  static con(request: APIRequestContext): ConsumirApi {
    return new ConsumirApi(request);
  }

  static como(actor: Actor): ConsumirApi {
    return actor.abilityTo(ConsumirApi);
  }

  toString(): string {
    return 'consumir la API';
  }
}
