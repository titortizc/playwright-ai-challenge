import { expect } from '@playwright/test';
import { type Actor, Interaction, NavegarEnLaWeb, type Target } from '../screenplay';

const INTENTOS = 3;

export class EscribirFecha extends Interaction {
  private constructor(
    private readonly fecha: string,
    private readonly campo: Target,
  ) {
    super();
  }

  static con(fecha: string): { en(campo: Target): EscribirFecha } {
    return { en: (campo) => new EscribirFecha(fecha, campo) };
  }

  async performAs(actor: Actor): Promise<void> {
    const campo = this.campo.resolveFor(NavegarEnLaWeb.como(actor).page);
    const texto = this.fecha.split('-').reverse().join('/');
    for (let intento = 1; ; intento++) {
      await campo.fill(texto);
      // El calendario abierto tapa el botón de consultar.
      await campo.press('Escape');
      try {
        await expect(campo).toHaveValue(texto, { timeout: 2_000 });
        return;
      } catch (error) {
        if (intento >= INTENTOS) {
          throw new Error(`${this.campo} no conservó la fecha ${texto} después de ${INTENTOS} intentos.`, {
            cause: error,
          });
        }
      }
    }
  }

  toString(): string {
    return `escribe ${this.fecha} en ${this.campo}`;
  }
}
