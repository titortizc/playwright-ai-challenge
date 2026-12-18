import { EsperarElemento } from '../interactions/EsperarElemento';
import { type Actor, NavegarEnLaWeb, Question } from '../screenplay';
import { PaginaReserva } from '../userinterfaces/PaginaReserva';

export class FechasConfirmadas extends Question<string> {
  static deLaReserva(): FechasConfirmadas {
    return new FechasConfirmadas();
  }

  async answeredBy(actor: Actor): Promise<string> {
    await actor.attemptsTo(EsperarElemento.visible(PaginaReserva.TITULO_CONFIRMACION));
    return PaginaReserva.FECHAS_CONFIRMADAS.resolveFor(NavegarEnLaWeb.como(actor).page).innerText();
  }

  toString(): string {
    return 'las fechas de la reserva confirmada';
  }
}
