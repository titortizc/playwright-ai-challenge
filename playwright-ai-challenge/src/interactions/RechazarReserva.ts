import { esEnvioDeReserva } from '../red/rutas';
import { type Actor, Interaction, NavegarEnLaWeb } from '../screenplay';

/** Responde al envío de la reserva con un error 400 y el mensaje indicado, sin llegar al servidor. */
export class RechazarReserva extends Interaction {
  private constructor(private readonly mensaje: string) {
    super();
  }

  static conMensaje(mensaje: string): RechazarReserva {
    return new RechazarReserva(mensaje);
  }

  async performAs(actor: Actor): Promise<void> {
    await NavegarEnLaWeb.como(actor).page.route('**/ui-api/booking', (ruta) =>
      esEnvioDeReserva(ruta.request())
        ? ruta.fulfill({ status: 400, json: { errors: [this.mensaje] } })
        : ruta.fallback(),
    );
  }

  toString(): string {
    return `hace que el servidor rechace la reserva con "${this.mensaje}"`;
  }
}
