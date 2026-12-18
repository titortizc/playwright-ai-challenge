import { actuarConAutoReparacion } from '../ia/AutoReparacion';
import { type Actor, Interaction, type Target } from '../screenplay';

/** Hace clic en un elemento. Si su selector cambió, intenta repararlo con IA (opción A). */
export class HacerClic extends Interaction {
  private constructor(private readonly elemento: Target) {
    super();
  }

  static en(elemento: Target): HacerClic {
    return new HacerClic(elemento);
  }

  async performAs(actor: Actor): Promise<void> {
    await actuarConAutoReparacion(actor, this.elemento, 'clic', (localizador) => localizador.click());
  }

  toString(): string {
    return `hace clic en ${this.elemento}`;
  }
}
