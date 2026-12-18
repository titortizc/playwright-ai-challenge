import { esEnvioDeReserva } from '../red/rutas';
import { type Actor, Interaction, NavegarEnLaWeb } from '../screenplay';

/** Simula que se pierde la conexión al enviar la reserva: la petición nunca llega al servidor. */
export class CortarConexion extends Interaction {
  static alEnviarLaReserva(): CortarConexion {
    return new CortarConexion();
  }

  async performAs(actor: Actor): Promise<void> {
    await NavegarEnLaWeb.como(actor).page.route('**/ui-api/booking', (ruta) =>
      esEnvioDeReserva(ruta.request()) ? ruta.abort('internetdisconnected') : ruta.fallback(),
    );
  }

  toString(): string {
    return 'corta la conexión al enviar la reserva';
  }
}
