import { actuarConAutoReparacion } from '../ia/AutoReparacion';
import { type Actor, Interaction, type Target } from '../screenplay';

/** Escribe en un campo. Si su selector cambió, intenta repararlo con IA (opción A). */
export class EscribirTexto extends Interaction {
  private constructor(
    private readonly texto: string,
    private readonly campo: Target,
  ) {
    super();
  }

  static con(texto: string): { en(campo: Target): EscribirTexto } {
    return { en: (campo) => new EscribirTexto(texto, campo) };
  }

  async performAs(actor: Actor): Promise<void> {
    await actuarConAutoReparacion(actor, this.campo, 'escritura', (localizador) => localizador.fill(this.texto));
  }

  toString(): string {
    return `escribe "${this.texto}" en ${this.campo}`;
  }
}
