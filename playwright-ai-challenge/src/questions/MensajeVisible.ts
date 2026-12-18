import { type Actor, NavegarEnLaWeb, Question } from '../screenplay';
import { PaginaReserva } from '../userinterfaces/PaginaReserva';

/** Indica si el formulario muestra el mensaje. Espera a que aparezca. */
export class MensajeVisible extends Question<boolean> {
  private constructor(private readonly texto: string) {
    super();
  }

  static conTexto(texto: string): MensajeVisible {
    return new MensajeVisible(texto);
  }

  async answeredBy(actor: Actor): Promise<boolean> {
    return PaginaReserva.mensaje(this.texto)
      .resolveFor(NavegarEnLaWeb.como(actor).page)
      .waitFor({ state: 'visible' })
      .then(() => true)
      .catch(() => false);
  }

  toString(): string {
    return `si se ve el mensaje "${this.texto}"`;
  }
}
