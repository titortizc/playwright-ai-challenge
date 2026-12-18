import type { ReservaCreada } from '../models/ReservaCreada';
import { type Actor, NavegarEnLaWeb, Question } from '../screenplay';
import { PaginaHabitacionAdmin } from '../userinterfaces/PaginaHabitacionAdmin';

/** Indica si la reserva aparece en el panel. Espera a que la lista termine de cargar. */
export class ReservaListada extends Question<boolean> {
  private constructor(private readonly reserva: ReservaCreada) {
    super();
  }

  static enElPanel(reserva: ReservaCreada): ReservaListada {
    return new ReservaListada(reserva);
  }

  async answeredBy(actor: Actor): Promise<boolean> {
    const fila = PaginaHabitacionAdmin.fila(this.reserva).resolveFor(NavegarEnLaWeb.como(actor).page);
    return fila
      .waitFor({ state: 'visible' })
      .then(() => true)
      .catch(() => false);
  }

  toString(): string {
    return `si la reserva de ${this.reserva.nombre} ${this.reserva.apellido} aparece en el panel`;
  }
}
