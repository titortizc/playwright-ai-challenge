import { obtenerRespuestaReal } from '../red/obtenerRespuestaReal';
import { esListaDeHabitaciones } from '../red/rutas';
import { type Actor, Interaction, NavegarEnLaWeb } from '../screenplay';

type RespuestaDeHabitaciones = { rooms?: { type?: string; description?: string }[] };

/** Intercepta la lista de habitaciones y cambia la descripción de un tipo de habitación. */
export class ReemplazarDescripcion extends Interaction {
  private constructor(
    private readonly tipo: string,
    private readonly descripcion: string,
  ) {
    super();
  }

  static deLaHabitacion(tipo: string): { por(descripcion: string): ReemplazarDescripcion } {
    return { por: (descripcion) => new ReemplazarDescripcion(tipo, descripcion) };
  }

  async performAs(actor: Actor): Promise<void> {
    await NavegarEnLaWeb.como(actor).page.route(esListaDeHabitaciones, async (ruta) => {
      const real = await obtenerRespuestaReal(ruta);
      const cuerpo = (await real.json()) as RespuestaDeHabitaciones;
      const rooms = (cuerpo.rooms ?? []).map((habitacion) =>
        habitacion.type === this.tipo ? { ...habitacion, description: this.descripcion } : habitacion,
      );
      await ruta.fulfill({ response: real, json: { ...cuerpo, rooms } });
    });
  }

  toString(): string {
    return `hace que el servidor publique la habitación ${this.tipo} con la descripción "${this.descripcion}"`;
  }
}
