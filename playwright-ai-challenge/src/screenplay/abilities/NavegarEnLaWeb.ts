import type { Page } from '@playwright/test';
import type { Ability } from '../Ability';
import type { Actor } from '../Actor';

/** Permite al actor usar una página de Playwright. */
export class NavegarEnLaWeb implements Ability {
  private constructor(readonly page: Page) {}

  static con(page: Page): NavegarEnLaWeb {
    return new NavegarEnLaWeb(page);
  }

  static como(actor: Actor): NavegarEnLaWeb {
    return actor.abilityTo(NavegarEnLaWeb);
  }

  toString(): string {
    return 'navegar en la web';
  }
}
