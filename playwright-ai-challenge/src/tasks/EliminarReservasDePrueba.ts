import { EliminarReserva } from '../interactions/EliminarReserva';
import type { ReservaCreada } from '../models/ReservaCreada';
import { type ReservaDelPanel, ReservaPorNumero } from '../questions/ReservaPorNumero';
import { type Actor, Task } from '../screenplay';

export type ResultadoDeLaLimpieza = {
  borradas: number;
  yaNoExistian: number;
  /** El número ya pertenece a otra reserva (el sitio reinicia sus datos y reutiliza los números). */
  ajenas: number;
  sinNumero: number;
};

export class EliminarReservasDePrueba extends Task {
  static readonly RESULTADO = 'resultado de la limpieza';

  private constructor(private readonly reservas: ReservaCreada[]) {
    super();
  }

  static de(reservas: ReservaCreada[]): EliminarReservasDePrueba {
    return new EliminarReservasDePrueba(reservas);
  }

  async performAs(actor: Actor): Promise<void> {
    const resultado: ResultadoDeLaLimpieza = { borradas: 0, yaNoExistian: 0, ajenas: 0, sinNumero: 0 };
    for (const reserva of this.reservas) {
      if (reserva.numero === undefined) {
        resultado.sinNumero++;
        continue;
      }
      const enElSitio = await actor.asksFor(ReservaPorNumero.numero(reserva.numero));
      if (!enElSitio) {
        resultado.yaNoExistian++;
      } else if (!esLaMisma(reserva, enElSitio)) {
        resultado.ajenas++;
      } else {
        await actor.attemptsTo(EliminarReserva.numero(reserva.numero));
        resultado.borradas++;
      }
    }
    actor.remember(EliminarReservasDePrueba.RESULTADO, resultado);
  }

  toString(): string {
    return `borra las ${this.reservas.length} reservas registradas por las pruebas`;
  }
}

function esLaMisma(propia: ReservaCreada, { roomid, firstname, lastname, bookingdates }: ReservaDelPanel): boolean {
  return (
    propia.habitacion === roomid &&
    propia.nombre === firstname &&
    propia.apellido === lastname &&
    propia.entrada === bookingdates.checkin &&
    propia.salida === bookingdates.checkout
  );
}
