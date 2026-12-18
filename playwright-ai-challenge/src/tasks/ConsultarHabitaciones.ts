import { AbrirRuta } from '../interactions/AbrirRuta';
import { EsperarElemento } from '../interactions/EsperarElemento';
import { TIEMPO_DE_LA_API } from '../red/llamarApi';
import { type Actor, Task } from '../screenplay';
import { PaginaInicio } from '../userinterfaces/PaginaInicio';

export class ConsultarHabitaciones extends Task {
  static disponibles(): ConsultarHabitaciones {
    return new ConsultarHabitaciones();
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      AbrirRuta.en(PaginaInicio.RUTA),
      // Las habitaciones llegan de la API, que a veces tarda más que una acción normal.
      EsperarElemento.visible(PaginaInicio.TIPOS_DE_HABITACION).hasta(TIEMPO_DE_LA_API),
    );
  }

  toString(): string {
    return 'consulta las habitaciones disponibles';
  }
}
