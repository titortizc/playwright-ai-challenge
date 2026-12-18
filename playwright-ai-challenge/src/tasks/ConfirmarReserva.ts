import { EnviarReserva } from '../interactions/EnviarReserva';
import { EscribirTexto } from '../interactions/EscribirTexto';
import { HacerClic } from '../interactions/HacerClic';
import type { Estancia } from '../models/Estancia';
import type { Huesped } from '../models/Huesped';
import { type Actor, Task } from '../screenplay';
import { PaginaReserva } from '../userinterfaces/PaginaReserva';
import { registrarReserva } from '../utils/RegistroDeReservas';
import { ElegirHabitacion } from './ElegirHabitacion';

export class ConfirmarReserva extends Task {
  private constructor(private readonly huesped: Huesped) {
    super();
  }

  static aNombreDe(huesped: Huesped): ConfirmarReserva {
    return new ConfirmarReserva(huesped);
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      HacerClic.en(PaginaReserva.ABRIR_FORMULARIO),
      EscribirTexto.con(this.huesped.nombre).en(PaginaReserva.NOMBRE),
      EscribirTexto.con(this.huesped.apellido).en(PaginaReserva.APELLIDO),
      EscribirTexto.con(this.huesped.correo).en(PaginaReserva.CORREO),
      EscribirTexto.con(this.huesped.telefono).en(PaginaReserva.TELEFONO),
      EnviarReserva.con(PaginaReserva.ENVIAR_RESERVA),
    );

    if (actor.recall<boolean>(EnviarReserva.ACEPTADA)) {
      const { entrada, salida } = actor.recall<Estancia>(ElegirHabitacion.ESTANCIA);
      registrarReserva({
        numero: actor.recall<number | undefined>(EnviarReserva.NUMERO),
        habitacion: actor.recall<number>(ElegirHabitacion.HABITACION),
        nombre: this.huesped.nombre,
        apellido: this.huesped.apellido,
        entrada,
        salida,
      });
    }
  }

  toString(): string {
    return `confirma la reserva a nombre de ${this.huesped.nombre} ${this.huesped.apellido}`;
  }
}
