import { type Actor, NavegarEnLaWeb, Question } from '../screenplay';
import { PaginaReserva } from '../userinterfaces/PaginaReserva';

/** Indica si se ve la confirmación en este momento, sin esperar a que aparezca. */
export class ConfirmacionVisible extends Question<boolean> {
  static enLaPagina(): ConfirmacionVisible {
    return new ConfirmacionVisible();
  }

  async answeredBy(actor: Actor): Promise<boolean> {
    return PaginaReserva.TITULO_CONFIRMACION.resolveFor(NavegarEnLaWeb.como(actor).page).isVisible();
  }

  toString(): string {
    return 'si se ve la confirmación de la reserva';
  }
}
