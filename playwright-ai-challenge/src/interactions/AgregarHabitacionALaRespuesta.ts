import { obtenerRespuestaReal } from '../red/obtenerRespuestaReal';
import { esListaDeHabitaciones } from '../red/rutas';
import { type Actor, Interaction, NavegarEnLaWeb } from '../screenplay';

type RespuestaDeHabitaciones = { rooms?: Record<string, unknown>[] };

export class AgregarHabitacionALaRespuesta extends Interaction {
  private constructor(
    private readonly tipo: string,
    private readonly precio: number,
  ) {
    super();
  }

  static deTipo(tipo: string): { conPrecio(precio: number): AgregarHabitacionALaRespuesta } {
    return { conPrecio: (precio) => new AgregarHabitacionALaRespuesta(tipo, precio) };
  }

  async performAs(actor: Actor): Promise<void> {
    await NavegarEnLaWeb.como(actor).page.route(esListaDeHabitaciones, async (ruta) => {
      const real = await obtenerRespuestaReal(ruta);
      const cuerpo = (await real.json()) as RespuestaDeHabitaciones;
      const simulada = {
        roomid: 900,
        roomName: '900',
        type: this.tipo,
        roomPrice: this.precio,
        accessible: true,
        image: '/images/room2.jpg',
        description: `Habitación ${this.tipo} agregada por la prueba.`,
        features: ['WiFi'],
      };
      await ruta.fulfill({ response: real, json: { ...cuerpo, rooms: [simulada, ...(cuerpo.rooms ?? [])] } });
    });
  }

  toString(): string {
    return `hace que el servidor publique además una habitación ${this.tipo} de £${this.precio}`;
  }
}
